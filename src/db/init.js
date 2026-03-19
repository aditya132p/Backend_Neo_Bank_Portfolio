require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

const initializeDatabase = async () => {
  try {
    const schemaPath = path.join(__dirname, "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf-8");

    console.log("📋 Initializing database schema...");
    await pool.query(schema);
    console.log("✅ Database schema created successfully!");

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error initializing database:", error.message);
    await pool.end();
    process.exit(1);
  }
};

initializeDatabase();
