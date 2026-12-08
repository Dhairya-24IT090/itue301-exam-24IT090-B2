// Validates the POST /api/v1/parcels body before any database call.
// Returns 400 with a list of messages when the body is unusable.
const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

module.exports = function validateParcel(req, res, next) {
  // Express 5 leaves req.body undefined when the request has no body, so default to an empty object.
  const { destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    errors.push('destinationCity is required');
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg)) {
    errors.push('weightKg must be a number');
  }

  if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    errors.push('serviceType must be either standard or express');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Invalid parcel data', errors });
  }

  return next();
};
