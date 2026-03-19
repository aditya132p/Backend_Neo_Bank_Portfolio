const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  let statusCode = err.statusCode || 500;
  let errorMessage = err.message || 'Internal Server Error';

  if (err.code === '23505') {
    statusCode = 409;
    errorMessage = 'A record with the same unique value already exists';
  }

  res.status(statusCode).json(
    {
        status_code: statusCode,
        message: errorMessage,
        error: errorMessage
        });
};

module.exports = errorHandler;
