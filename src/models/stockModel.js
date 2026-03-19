const pool = require("../db/db.js");

const stockColumns = `
    id,
    symbol,
    name,
    exchange,
    created_at
`;

const findStockBySymbol = async (symbol) => {
    const normalizedSymbol = symbol.trim().toUpperCase();
    const result = await pool.query(
        `SELECT ${stockColumns} FROM stocks WHERE symbol = $1 LIMIT 1`,
        [normalizedSymbol]
    );
    return result.rows[0] || null;
};

const findStockById = async (id) => {
    const result = await pool.query(`SELECT ${stockColumns} FROM stocks WHERE id = $1 LIMIT 1`, [id]);
    return result.rows[0] || null;
};

const createStock = async ({ symbol, name, exchange = "NSE" }) => {
    const normalizedSymbol = symbol.trim().toUpperCase();
    const result = await pool.query(
        `INSERT INTO stocks (symbol, name, exchange)
         VALUES ($1, $2, $3)
         ON CONFLICT (symbol)
         DO UPDATE SET
            name = COALESCE(EXCLUDED.name, stocks.name),
            exchange = COALESCE(EXCLUDED.exchange, stocks.exchange)
         RETURNING ${stockColumns}`,
        [normalizedSymbol, name || normalizedSymbol, exchange]
    );
    return result.rows[0];
};

module.exports = {
    createStock,
    findStockById,
    findStockBySymbol,
};
