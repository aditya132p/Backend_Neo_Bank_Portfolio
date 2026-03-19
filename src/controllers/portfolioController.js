const { getPortfolioByUserId } = require("../models/portfolioModel.js");
const { getStockPrice } = require("../services/priceService.js");
const { buildSuccessResponse } = require("../utils/helpers.js");

const getPortfolioController = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const holdings = await getPortfolioByUserId(userId);

        const stocks = await Promise.all(
            holdings.map(async (holding) => {
                const livePrice = await getStockPrice(holding.symbol);
                const quantity = Number(holding.total_quantity);
                const avgPrice = Number(holding.avg_price);
                const totalInvested = Number(holding.total_invested);
                const currentPrice = Number(livePrice.price);
                const currentValue = Number((quantity * currentPrice).toFixed(4));
                const profit = Number((currentValue - totalInvested).toFixed(4));

                return {
                    stockId: holding.stock_id,
                    symbol: holding.symbol,
                    name: holding.name,
                    exchange: holding.exchange,
                    qty: quantity,
                    avgPrice,
                    totalInvested,
                    currentPrice,
                    currentValue,
                    profit,
                };
            })
        );

        const totalInvested = Number(
            stocks.reduce((sum, stock) => sum + Number(stock.totalInvested), 0).toFixed(4)
        );
        const currentValue = Number(
            stocks.reduce((sum, stock) => sum + Number(stock.currentValue), 0).toFixed(4)
        );
        const profit = Number((currentValue - totalInvested).toFixed(4));

        return buildSuccessResponse(res, "Portfolio fetched successfully", {
            userId,
            totalInvested,
            currentValue,
            profit,
            stocks,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPortfolioController,
};
