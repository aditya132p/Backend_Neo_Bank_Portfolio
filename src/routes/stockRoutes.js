const express = require("express");
const { getStockBySymbolController } = require("../controllers/stockController.js");

const router = express.Router();

router.get("/:symbol", getStockBySymbolController);

module.exports = router;
