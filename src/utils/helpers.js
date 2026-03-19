const toNumber = (value, fieldName) => {
    const parsedValue = Number(value);
    if (!Number.isFinite(parsedValue)) {
        const error = new Error(`${fieldName} must be a valid number`);
        error.statusCode = 400;
        throw error;
    }
    return parsedValue;
};

const requirePositiveNumber = (value, fieldName) => {
    const parsedValue = toNumber(value, fieldName);
    if (parsedValue <= 0) {
        const error = new Error(`${fieldName} must be greater than 0`);
        error.statusCode = 400;
        throw error;
    }
    return parsedValue;
};

const buildSuccessResponse = (res, message, data, statusCode = 200) =>
    res.status(statusCode).json({
        status_code: statusCode,
        message,
        data,
    });

const buildError = (message, statusCode = 500) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const calculateBuyPosition = ({ oldQuantity, oldAveragePrice, buyQuantity, buyPrice }) => {
    const newQuantity = oldQuantity + buyQuantity;
    const newAveragePrice =
        ((oldQuantity * oldAveragePrice) + (buyQuantity * buyPrice)) / newQuantity;

    return {
        totalQuantity: Number(newQuantity.toFixed(4)),
        avgPrice: Number(newAveragePrice.toFixed(4)),
        totalInvested: Number((newQuantity * newAveragePrice).toFixed(4)),
    };
};

const calculateSellPosition = ({ oldQuantity, oldAveragePrice, sellQuantity }) => {
    const remainingQuantity = oldQuantity - sellQuantity;

    if (remainingQuantity < 0) {
        throw buildError("Insufficient quantity to sell", 400);
    }

    if (remainingQuantity === 0) {
        return {
            totalQuantity: 0,
            avgPrice: 0,
            totalInvested: 0,
        };
    }

    return {
        totalQuantity: Number(remainingQuantity.toFixed(4)),
        avgPrice: Number(oldAveragePrice.toFixed(4)),
        totalInvested: Number((remainingQuantity * oldAveragePrice).toFixed(4)),
    };
};

module.exports = {
    buildError,
    buildSuccessResponse,
    calculateBuyPosition,
    calculateSellPosition,
    requirePositiveNumber,
    toNumber,
};
