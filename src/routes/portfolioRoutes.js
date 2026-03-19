const express = require("express");
const { getPortfolioController } = require("../controllers/portfolioController.js");
const authMiddleware = require("../middleware/authMiddleware.js");

const router = express.Router();

router.get("/", authMiddleware, getPortfolioController);

module.exports = router;
