const bcrypt = require("bcrypt");
const {
    findUserByIdentity,
    registerUser,
} = require("../models/userModel.js");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9]{10,15}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,64}$/;

const buildError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const normalizeRegisterPayload = (body) => ({
    fullName: body.full_name?.trim(),
    mobileNumber: body.mobile_number?.trim(),
    email: body.email?.trim().toLowerCase(),
    username: body.username?.trim().toLowerCase(),
    password: body.password,
});

const registerController = async (req, res, next) => {
    try {
        const {
            fullName,
            mobileNumber,
            email,
            username,
            password,
        } = normalizeRegisterPayload(req.body);

        if (!fullName || !mobileNumber || !email || !username || !password) {
            throw buildError("full_name, mobile_number, email, username and password are required", 400);
        }

        if (fullName.length < 3) {
            throw buildError("full_name must be at least 3 characters long", 400);
        }

        if (!EMAIL_REGEX.test(email)) {
            throw buildError("email format is invalid", 400);
        }

        if (!MOBILE_REGEX.test(mobileNumber)) {
            throw buildError("mobile_number must contain 10 to 15 digits", 400);
        }

        if (username.length < 4) {
            throw buildError("username must be at least 4 characters long", 400);
        }

        if (!PASSWORD_REGEX.test(password)) {
            throw buildError(
                "password must be 8-64 characters and include uppercase, lowercase, number and special character",
                400
            );
        }

        const existingUser = await findUserByIdentity({
            email,
            username,
            mobileNumber,
        });

        if (existingUser) {
            if (existingUser.email === email) {
                throw buildError("email is already registered", 409);
            }

            if (existingUser.username === username) {
                throw buildError("username is already taken", 409);
            }

            if (existingUser.mobile_number === mobileNumber) {
                throw buildError("mobile_number is already registered", 409);
            }
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await registerUser({
            fullName,
            mobileNumber,
            email,
            username,
            passwordHash,
        });

        return res.status(201).json({
            status_code: 201,
            message: "Registration successful",
            data: {
                user,
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    registerController,
};
