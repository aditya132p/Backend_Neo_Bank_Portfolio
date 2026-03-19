const pool = require("../db/db.js");
const { findUserById } = require("../models/userModel.js");
const { createStock, findStockBySymbol } = require("../models/stockModel.js");
const {
    deletePortfolioHolding,
    getHoldingByUserAndStockId,
    upsertPortfolioHolding,
} = require("../models/portfolioModel.js");
const {
    createTransaction,
    getTransactionsByUserId,
} = require("../models/transactionModel.js");
const { getStockPrice } = require("../services/priceService.js");
const {
    buildError,
    buildSuccessResponse,
    calculateBuyPosition,
    calculateSellPosition,
    requirePositiveNumber,
} = require("../utils/helpers.js");

const ensureUserExists = async (userId) => {
    const user = await findUserById(userId);
    if (!user) {
        throw buildError("User not found", 404);
    }
    return user;
};

const ensureStockExists = async (symbol) => {
    const normalizedSymbol = symbol.trim().toUpperCase();
    return (await findStockBySymbol(normalizedSymbol))
        || createStock({ symbol: normalizedSymbol, name: normalizedSymbol });
};

const buyStockController = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const symbol = req.body.symbol;
        const quantity = requirePositiveNumber(req.body.quantity, "quantity");

        if (!symbol) {
            throw buildError("symbol is required", 400);
        }

        await ensureUserExists(userId);
        const stock = await ensureStockExists(symbol);
        const livePrice = await getStockPrice(stock.symbol);
        const price = req.body.price !== undefined
            ? requirePositiveNumber(req.body.price, "price")
            : Number(livePrice.price);

        const existingHolding = await getHoldingByUserAndStockId(userId, stock.id);
        const position = calculateBuyPosition({
            oldQuantity: Number(existingHolding?.total_quantity || 0),
            oldAveragePrice: Number(existingHolding?.avg_price || 0),
            buyQuantity: quantity,
            buyPrice: price,
        });

        const total = Number((quantity * price).toFixed(4));
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            const transaction = await createTransaction({
                userId,
                stockId: stock.id,
                type: "BUY",
                quantity,
                price,
                total,
            }, client);

            const holding = await upsertPortfolioHolding({
                userId,
                stockId: stock.id,
                totalQuantity: position.totalQuantity,
                avgPrice: position.avgPrice,
                totalInvested: position.totalInvested,
            }, client);

            await client.query("COMMIT");

            return buildSuccessResponse(res, "Stock bought successfully", {
                transaction,
                holding,
            }, 201);
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        next(error);
    }
};

const sellStockController = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const symbol = req.body.symbol;
        const quantity = requirePositiveNumber(req.body.quantity, "quantity");

        if (!symbol) {
            throw buildError("symbol is required", 400);
        }

        await ensureUserExists(userId);
        const stock = await ensureStockExists(symbol);
        const existingHolding = await getHoldingByUserAndStockId(userId, stock.id);

        if (!existingHolding || Number(existingHolding.total_quantity) <= 0) {
            throw buildError("No holding found for this stock", 400);
        }

        if (Number(existingHolding.total_quantity) < quantity) {
            throw buildError("Insufficient quantity to sell", 400);
        }

        const livePrice = await getStockPrice(stock.symbol);
        const price = req.body.price !== undefined
            ? requirePositiveNumber(req.body.price, "price")
            : Number(livePrice.price);

        const position = calculateSellPosition({
            oldQuantity: Number(existingHolding.total_quantity),
            oldAveragePrice: Number(existingHolding.avg_price),
            sellQuantity: quantity,
        });

        const total = Number((quantity * price).toFixed(4));
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            const transaction = await createTransaction({
                userId,
                stockId: stock.id,
                type: "SELL",
                quantity,
                price,
                total,
            }, client);

            if (position.totalQuantity === 0) {
                await deletePortfolioHolding(userId, stock.id, client);
            } else {
                await upsertPortfolioHolding({
                    userId,
                    stockId: stock.id,
                    totalQuantity: position.totalQuantity,
                    avgPrice: position.avgPrice,
                    totalInvested: position.totalInvested,
                }, client);
            }

            await client.query("COMMIT");

            return buildSuccessResponse(res, "Stock sold successfully", {
                transaction,
                holding: position.totalQuantity === 0 ? null : position,
            });
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        next(error);
    }
};

const getTransactionsController = async (req, res, next) => {
    try {
        const userId = req.user.id;
        await ensureUserExists(userId);
        const transactions = await getTransactionsByUserId(userId);

        return buildSuccessResponse(res, "Transactions fetched successfully", {
            userId,
            transactions,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    buyStockController,
    getTransactionsController,
    sellStockController,
};
