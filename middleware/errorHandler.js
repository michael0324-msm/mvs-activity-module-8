function errorHandler(error, req, res, next) {
    if (res.headersSent) return next(error);

    if (error.name === "CastError") {
        return res.status(400).json({ message: "Invalid student record ID." });
    }

    if (error.name === "ValidationError") {
        const message = Object.values(error.errors).map(item => item.message).join(" ");
        return res.status(400).json({ message });
    }

    if (error.code === 11000) {
        const field = Object.keys(error.keyPattern || {})[0] || "field";
        return res.status(409).json({ message: `${field} must be unique.` });
    }

    console.error(error);
    return res.status(500).json({ message: "Internal server error." });
}

module.exports = errorHandler;
