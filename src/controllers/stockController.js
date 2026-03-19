const { createStock, findStockBySymbol } = require("../models/stockModel.js");
const { getStockPrice } = require("../services/priceService.js");
const { buildSuccessResponse } = require("../utils/helpers.js");

const getStockBySymbolController = async (req, res, next) => {
    try {
        const symbol = req.params.symbol.trim().toUpperCase();
        const stock = (await findStockBySymbol(symbol)) || (await createStock({ symbol, name: symbol }));
        const livePrice = await getStockPrice(symbol);

        return buildSuccessResponse(res, "Stock fetched successfully", {
            stock: {
                id: stock.id,
                symbol: stock.symbol,
                name: stock.name,
                exchange: stock.exchange,
                currentPrice: livePrice.price,
                previousClose: livePrice.previousClose,
                dayHigh: livePrice.high,
                dayLow: livePrice.low,
                changePercent: livePrice.changePercent,
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getStockBySymbolController,
};
