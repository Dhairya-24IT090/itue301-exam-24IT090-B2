// Authentication guard: verifies the "Authorization: Bearer <token>" header.
// On success it attaches req.user = { id, role } so later middleware and controllers can use it.
const jwt = require('jsonwebtoken');

module.exports = function authGuard(req, res, next) {
  const authHeader = req.headers.authorization || '';

  // No Bearer token at all: the request is unauthenticated.
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication token is missing' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // jwt.verify throws when the token is invalid, tampered with or expired.
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
