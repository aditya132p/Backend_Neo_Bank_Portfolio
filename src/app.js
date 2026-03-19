require("dotenv").config();

const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes.js");
const userRoutes = require("./routes/userRoutes.js");
const stockRoutes = require("./routes/stockRoutes.js");
const portfolioRoutes = require("./routes/portfolioRoutes.js");
const transactionRoutes = require("./routes/transactionRoutes.js");
const errorHandler = require("./middleware/errorHandler.js");
require("./db/db.js");

const app = express();
const port = process.env.BACKEND_PORT || process.env.backend_port || 5000;

app.use(cors());
app.use(express.json());

console.log("Database configuration:", {
  DATABASE_URL: process.env.DATABASE_URL ? process.env.DATABASE_URL.substring(0, 50) + "..." : "not set",
});

app.get("/", (req, res) => {
  res.send("API is running");
});

app.use("/api/auth", authRoutes);
app.use("/api", userRoutes);
app.use("/api/stocks", stockRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/transactions", transactionRoutes);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
