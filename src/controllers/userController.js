const {
    deleteUser,
    getAllUsers,
    updateUser,
    findUserById,
} = require("../models/userModel.js");
const { buildSuccessResponse, buildError } = require("../utils/helpers.js");


const createUserController = async (req, res, next) => {
    try {
        throw buildError("Use POST /api/auth/register to create a banking user", 400);
    } catch (error) {
        next(error);
    }
};
const getAllUsersController = async (req, res, next) => {
    try {
        const users = await getAllUsers();
        return buildSuccessResponse(res, "Users fetched successfully", { users });
    } catch (error) {
        next(error);
    }
};

const updateUserController = async (req, res, next) => {
    try {
        const { id } = req.params;
        const existingUser = await findUserById(id);

        if (!existingUser) {
            throw buildError("User not found", 404);
        }

        const updatedUser = await updateUser(id, req.body);
        return buildSuccessResponse(res, "User updated successfully", { user: updatedUser }, 200);
    } catch (error) {
        next(error);
    }
};

const deleteUserController = async (req, res, next) => {
    try {
        const { id } = req.params;
        const deletedUser = await deleteUser(id);

        if (!deletedUser) {
            throw buildError("User not found", 404);
        }

        return buildSuccessResponse(res, "User deleted successfully", { user_id: Number(id) }, 200);
    } catch (error) {
        next(error);
    }
};
module.exports = {
    createUserController,
    deleteUserController,
    getAllUsersController,
    updateUserController,
};
