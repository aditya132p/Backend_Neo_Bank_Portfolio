const express = require("express");
const {
    buyStockController,
    getTransactionsController,
    sellStockController,
} = require("../controllers/transactionController.js");
const authMiddleware = require("../middleware/authMiddleware.js");

const router = express.Router();

router.get("/", authMiddleware, getTransactionsController);
router.post("/buy", authMiddleware, buyStockController);
router.post("/sell", authMiddleware, sellStockController);

module.exports = router;
