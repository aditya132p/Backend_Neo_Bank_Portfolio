const pool = require("../db/db.js");

const generateCustomerId = () => {
    const suffix = Date.now().toString().slice(-6);
    const random = Math.floor(1000 + Math.random() * 9000);
    return `CUS${suffix}${random}`;
};

const generateAccountNumber = () => {
    const timestampPart = Date.now().toString().slice(-8);
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `${timestampPart}${randomPart}`;
};

const publicUserColumns = `
    id,
    full_name,
    mobile_number,
    email,
    username,
    is_verified,
    account_status,
    customer_id,
    account_number,
    created_at,
    updated_at
`;

const getAllUsers = async () => {
    const result = await pool.query(`SELECT ${publicUserColumns} FROM users ORDER BY id ASC`);
    return result.rows;
};

const findUserById = async (id) => {
    const result = await pool.query(`SELECT ${publicUserColumns} FROM users WHERE id = $1`, [id]);
    return result.rows[0] || null;
};

const deleteUser = async (id) => {
    const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING id", [id]);
    return result.rows[0] || null;
};

const findUserByIdentity = async ({ email, username, mobileNumber }) => {
    const result = await pool.query(
        `SELECT id, email, username, mobile_number
         FROM users
         WHERE email = $1 OR username = $2 OR mobile_number = $3
         LIMIT 1`,
        [email, username, mobileNumber]
    );
    return result.rows[0] || null;
};

const registerUser = async ({
    fullName,
    mobileNumber,
    email,
    username,
    passwordHash,
}) => {
    const customerId = generateCustomerId();
    const accountNumber = generateAccountNumber();

    const result = await pool.query(
        `INSERT INTO users (
            full_name,
            mobile_number,
            email,
            username,
            password_hash,
            is_verified,
            account_status,
            customer_id,
            account_number
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING ${publicUserColumns}`,
        [
            fullName,
            mobileNumber,
            email,
            username,
            passwordHash,
            false,
            "pending_verification",
            customerId,
            accountNumber,
        ]
    );

    return result.rows[0];
};

const updateUser = async (id, updates) => {
    const allowedFields = {
        full_name: updates.full_name,
        mobile_number: updates.mobile_number,
        email: updates.email,
        username: updates.username,
        account_status: updates.account_status,
        is_verified: updates.is_verified,
    };

    const entries = Object.entries(allowedFields).filter(([, value]) => value !== undefined);
    if (!entries.length) {
        return findUserById(id);
    }

    const setClauses = entries.map(([field], index) => `${field} = $${index + 1}`);
    const values = entries.map(([, value]) => value);
    values.push(id);

    const result = await pool.query(
        `UPDATE users
         SET ${setClauses.join(", ")}, updated_at = NOW()
         WHERE id = $${values.length}
         RETURNING ${publicUserColumns}`,
        values
    );

    return result.rows[0] || null;
};

module.exports = {
    deleteUser,
    findUserById,
    findUserByIdentity,
    getAllUsers,
    registerUser,
    updateUser,
};
