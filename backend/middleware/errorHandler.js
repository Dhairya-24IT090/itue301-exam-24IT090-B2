// Global error handler, registered last.
// It logs the real error on the server but returns only structured JSON, never a stack trace.
module.exports = function errorHandler(error, req, res, next) {
  console.error('Unhandled error:', error.message);

  // If the response already started, Express must close the connection itself.
  if (res.headersSent) {
    return next(error);
  }

  return res.status(500).json({ success: false, message: 'Internal server error' });
};
