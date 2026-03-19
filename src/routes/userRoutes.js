const express = require("express");
const {
  createUserController,
  deleteUserController,
  getAllUsersController,
  updateUserController,
} = require("../controllers/userController.js");

const router = express.Router();

router.get('/users', getAllUsersController);
router.post('/users', createUserController);
router.patch('/users/:id', updateUserController);
router.delete('/users/:id', deleteUserController);

module.exports = router;

