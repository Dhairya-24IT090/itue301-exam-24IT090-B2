// Role-based authorization. Used after authGuard, so req.user already exists.
// authorize('agent') allows only agents; any other role gets 403.
module.exports = function authorize(...roles) {
  return function authorizeRole(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
      });
    }

    return next();
  };
};
