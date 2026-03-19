const pool = require("../db/db.js");

const transactionColumns = `
    t.id,
    t.user_id,
    t.stock_id,
    t.type,
    t.quantity,
    t.price,
    t.total,
    t.created_at,
    s.symbol,
    s.name,
    s.exchange
`;

const createTransaction = async ({ userId, stockId, type, quantity, price, total }, dbClient = pool) => {
    const result = await dbClient.query(
        `INSERT INTO transactions (user_id, stock_id, type, quantity, price, total)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, user_id, stock_id, type, quantity, price, total, created_at`,
        [userId, stockId, type, quantity, price, total]
    );
    return result.rows[0];
};

const getTransactionsByUserId = async (userId) => {
    const result = await pool.query(
        `SELECT ${transactionColumns}
         FROM transactions t
         INNER JOIN stocks s ON s.id = t.stock_id
         WHERE t.user_id = $1
         ORDER BY t.created_at DESC, t.id DESC`,
        [userId]
    );
    return result.rows;
};

module.exports = {
    createTransaction,
    getTransactionsByUserId,
};
