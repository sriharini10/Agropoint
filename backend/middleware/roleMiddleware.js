/**
 * AgroPoint – Role-Based Access Middleware
 */

/**
 * Restrict access to specific roles
 * @param {...string} roles - allowed roles e.g. 'farmer', 'consumer'
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
    if (!roles.includes(req.user.activeRole)) {
      return res.status(403).json({
        message: `Access denied. This route is for: ${roles.join(', ')} only.`,
      });
    }
    next();
  };
};

const farmerOnly   = restrictTo('farmer');
const consumerOnly = restrictTo('consumer');

module.exports = { restrictTo, farmerOnly, consumerOnly };
