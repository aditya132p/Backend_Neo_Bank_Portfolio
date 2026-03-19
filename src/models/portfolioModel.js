const pool = require("../db/db.js");

const portfolioColumns = `
    p.id,
    p.user_id,
    p.stock_id,
    p.total_quantity,
    p.avg_price,
    p.total_invested,
    p.updated_at,
    s.symbol,
    s.name,
    s.exchange
`;

const getHoldingByUserAndStockId = async (userId, stockId) => {
    const result = await pool.query(
        `SELECT ${portfolioColumns}
         FROM portfolio p
         INNER JOIN stocks s ON s.id = p.stock_id
         WHERE p.user_id = $1 AND p.stock_id = $2
         LIMIT 1`,
        [userId, stockId]
    );
    return result.rows[0] || null;
};

const upsertPortfolioHolding = async ({
    userId,
    stockId,
    totalQuantity,
    avgPrice,
    totalInvested,
}, dbClient = pool) => {
    const result = await dbClient.query(
        `INSERT INTO portfolio (
            user_id,
            stock_id,
            total_quantity,
            avg_price,
            total_invested,
            updated_at
        )
        VALUES ($1, $2, $3, $4, $5, NOW())
        ON CONFLICT (user_id, stock_id)
        DO UPDATE SET
            total_quantity = EXCLUDED.total_quantity,
            avg_price = EXCLUDED.avg_price,
            total_invested = EXCLUDED.total_invested,
            updated_at = NOW()
        RETURNING id, user_id, stock_id, total_quantity, avg_price, total_invested, updated_at`,
        [userId, stockId, totalQuantity, avgPrice, totalInvested]
    );

    return result.rows[0];
};

const deletePortfolioHolding = async (userId, stockId, dbClient = pool) => {
    await dbClient.query("DELETE FROM portfolio WHERE user_id = $1 AND stock_id = $2", [userId, stockId]);
};

const getPortfolioByUserId = async (userId) => {
    const result = await pool.query(
        `SELECT ${portfolioColumns}
         FROM portfolio p
         INNER JOIN stocks s ON s.id = p.stock_id
         WHERE p.user_id = $1
         ORDER BY s.symbol ASC`,
        [userId]
    );
    return result.rows;
};

module.exports = {
    deletePortfolioHolding,
    getHoldingByUserAndStockId,
    getPortfolioByUserId,
    upsertPortfolioHolding,
};
