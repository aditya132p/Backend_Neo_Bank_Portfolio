const https = require("https");

const PRICE_CACHE_TTL_MS = 60 * 1000;
const priceCache = new Map();

const buildPriceError = (message, statusCode = 503) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const getCachedPrice = (cacheKey) => {
    const cachedEntry = priceCache.get(cacheKey);

    if (!cachedEntry) {
        return null;
    }

    if (Date.now() > cachedEntry.expiresAt) {
        priceCache.delete(cacheKey);
        return null;
    }

    return cachedEntry.data;
};

const setCachedPrice = (cacheKey, data) => {
    priceCache.set(cacheKey, {
        data,
        expiresAt: Date.now() + PRICE_CACHE_TTL_MS,
    });
};

const fetchJson = (url) =>
    new Promise((resolve, reject) => {
        const request = https.get(
            url,
            {
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
                    "Accept": "application/json,text/plain,*/*",
                    "Accept-Language": "en-US,en;q=0.9",
                    "Cache-Control": "no-cache",
                    "Pragma": "no-cache",
                    "Connection": "keep-alive",
                },
            },
            (response) => {
                let body = "";

                response.on("data", (chunk) => {
                    body += chunk;
                });

                response.on("end", () => {
                    if (response.statusCode && response.statusCode >= 400) {
                        if (response.statusCode === 429) {
                            reject(buildPriceError("Stock price provider is rate-limited right now. Please retry in a minute.", 503));
                            return;
                        }

                        reject(buildPriceError(`Price API responded with status ${response.statusCode}`, 503));
                        return;
                    }

                    try {
                        resolve(JSON.parse(body));
                    } catch (error) {
                        reject(buildPriceError("Invalid response from price API", 503));
                    }
                });
            }
        );

        request.on("error", () => {
            reject(buildPriceError("Failed to fetch stock price", 503));
        });
    });

const calculateChangePercent = (price, previousClose) => {
    const previous = Number(previousClose);
    const current = Number(price);

    if (!previous) {
        return 0;
    }

    return Number((((current - previous) / previous) * 100).toFixed(2));
};

const getStockPrice = async (symbol) => {
    const normalizedSymbol = symbol.trim().toUpperCase();
    const cacheKey = `${normalizedSymbol}.NS`;
    const cachedPrice = getCachedPrice(cacheKey);

    if (cachedPrice) {
        return cachedPrice;
    }

    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${normalizedSymbol}.NS`;
    try {
        const data = await fetchJson(url);
        const meta = data?.chart?.result?.[0]?.meta;

        if (!meta) {
            throw buildPriceError("Failed to fetch stock price", 503);
        }

        const price = Number(meta.regularMarketPrice || 0);
        const previousClose = Number(meta.previousClose || 0);
        const high = Number(meta.regularMarketDayHigh || price);
        const low = Number(meta.regularMarketDayLow || price);

        const priceData = {
            symbol: normalizedSymbol,
            exchangeSymbol: `${normalizedSymbol}.NS`,
            price,
            previousClose,
            high,
            low,
            changePercent: calculateChangePercent(price, previousClose),
        };

        setCachedPrice(cacheKey, priceData);
        return priceData;
    } catch (error) {
        if (cachedPrice) {
            return cachedPrice;
        }

        throw error.statusCode
            ? error
            : buildPriceError("Failed to fetch stock price", 503);
    }
};

module.exports = {
    getStockPrice,
};
