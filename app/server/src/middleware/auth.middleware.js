const jwt = require('jsonwebtoken');
const { db } = require('../db');
const { students } = require('../db/schema');
const { eq } = require('drizzle-orm');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.warn('WARNING: JWT_SECRET not set in environment. Using insecure default for development only.');
  // Only allow fallback in development
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production environment');
  }
}
const EFFECTIVE_JWT_SECRET = JWT_SECRET || 'dev-only-insecure-secret-do-not-use-in-production';

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from header or cookie
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7)
      : req.cookies?.token;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Verify token
    const decoded = jwt.verify(token, EFFECTIVE_JWT_SECRET);

    // Check if user still exists and is not banned
    const user = await db.query.students.findFirst({
      where: eq(students.id, decoded.sub),
    });

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    if (user.isBanned) {
      return res.status(403).json({ error: 'Account has been banned' });
    }

    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      medium: user.medium,
      stream: user.stream,
      fullName: user.fullName,
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    console.error('Auth middleware error:', error);
    return res.status(500).json({ error: 'Authentication error' });
  }
};

/**
 * Generate JWT token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, EFFECTIVE_JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Generate refresh token
 */
const generateRefreshToken = () => {
  return require('crypto').randomBytes(40).toString('hex');
};

/**
 * Generate JWT token with custom expiry
 */
const generateTokenWithExpiry = (payload, expiresIn) => {
  return jwt.sign(payload, EFFECTIVE_JWT_SECRET, { expiresIn });
};

module.exports = {
  authenticate,
  generateToken,
  generateRefreshToken,
  generateTokenWithExpiry,
  EFFECTIVE_JWT_SECRET,
};
