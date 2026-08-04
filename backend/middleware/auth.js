const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_key_change_in_production';

/**
 * Authentication middleware.
 * Verifies JWT token and extracts user_id, tenant_id, and role.
 * GUARANTEE: tenant_id comes strictly from the verified token claims.
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    if (!decoded.tenant_id) {
      return res.status(403).json({ error: 'Token missing tenant context' });
    }

    // Explicitly attach verified token claims to request
    req.user = {
      user_id: decoded.user_id,
      tenant_id: decoded.tenant_id,
      role: decoded.role,
      email: decoded.email,
    };

    next();
  });
}

/**
 * Role enforcement middleware factory.
 * @param {Array<string>} allowedRoles - List of roles permitted to perform action
 */
function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient role permissions' });
    }
    next();
  };
}

module.exports = {
  authenticateToken,
  requireRole,
  JWT_SECRET,
};
