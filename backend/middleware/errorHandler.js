// Global error handler, registered last.
// It translates known database errors into meaningful JSON and never exposes a stack trace.
module.exports = function errorHandler(error, req, res, next) {
  console.error('Unhandled error:', error.message);

  // If the response already started, Express must close the connection itself.
  if (res.headersSent) {
    return next(error);
  }

  // Mongoose validation failed (required, min/max, match, enum): 400 with one message per field.
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((fieldError) => fieldError.message);
    return res.status(400).json({ success: false, message: 'Validation failed', errors: messages });
  }

  // Unique index violation (duplicate email or trackingId): 409 conflict.
  if (error.code === 11000) {
    const duplicatedField = Object.keys(error.keyValue || {})[0];
    const message =
      duplicatedField === 'email' ? 'Email already registered' : `Duplicate value for ${duplicatedField}`;
    return res.status(409).json({ success: false, message });
  }

  // A malformed ObjectId in a URL parameter would otherwise become a 500.
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid value for ${error.path}` });
  }

  return res.status(500).json({ success: false, message: 'Internal server error' });
};
