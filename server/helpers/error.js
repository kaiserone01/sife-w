


class ErrorHandler extends Error {
    constructor(statusCode, message) {
        super();
        this.statusCode = statusCode;
        this.message = message;
    }
}

const handleError = (err, res) => {
    const { statusCode, message } = err;
    return res.status(statusCode).json({
        status: "error",
        statusCode,
        message: message.match(/ (.*?),/g)[0],
    });
};
module.exports = {
    ErrorHandler,
    handleError
}
