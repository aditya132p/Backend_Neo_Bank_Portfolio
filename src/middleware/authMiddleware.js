const authMiddleware = (req, res, next) => {
    const candidateUserId =
        req.headers["x-user-id"] || req.query.user_id || (req.body && req.body.user_id);

    if (!candidateUserId) {
        return res.status(401).json({
            status_code: 401,
            message: "user_id is required until JWT authentication is added",
            error: "Unauthorized",
        });
    }

    const userId = Number(candidateUserId);

    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            status_code: 400,
            message: "user_id must be a valid positive integer",
            error: "Bad Request",
        });
    }

    req.user = {
        id: userId,
    };

    return next();
};

module.exports = authMiddleware;
