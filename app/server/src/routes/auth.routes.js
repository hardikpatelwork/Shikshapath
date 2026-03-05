const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { db } = require('../db');
const { students, otpTokens, refreshTokens } = require('../db/schema');
const { eq, and } = require('drizzle-orm');
const { authenticate, generateToken, generateRefreshToken, EFFECTIVE_JWT_SECRET } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/error.middleware');
const emailService = require('../services/email.service');

const router = express.Router();

// Validation schemas
const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  mobile: z.string().optional(),
  schoolName: z.string().optional(),
  district: z.string().optional(),
  medium: z.enum(['gu', 'en'], 'Medium must be gu or en'),
  stream: z.enum(['science_a', 'science_b', 'science_ab', 'commerce', 'arts'], 'Invalid stream'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'OTP must be 6 digits'),
  purpose: z.enum(['verify_email', 'reset_password']),
});

/**
 * @route POST /api/auth/register
 * @desc Register a new student and send OTP
 */
router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);

    // Check if email already exists
    const existingUser = await db.query.students.findFirst({
      where: eq(students.email, data.email),
    });

    if (existingUser) {
      throw new AppError('Email already registered', 409);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 12);

    // Create user
    const userId = require('crypto').randomUUID();
    await db.insert(students).values({
      id: userId,
      fullName: data.fullName,
      email: data.email,
      mobile: data.mobile,
      schoolName: data.schoolName,
      district: data.district,
      medium: data.medium,
      stream: data.stream,
      passwordHash,
      isVerified: false,
    });

    // Generate and send OTP (skip if email disabled)
    if (process.env.EMAIL_ENABLED === 'true') {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpHash = await bcrypt.hash(otp, 10);

      await db.insert(otpTokens).values({
        id: require('crypto').randomUUID(),
        email: data.email,
        otpHash,
        purpose: 'verify_email',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 minutes
      });

      // Send email via Resend
      await emailService.sendVerificationOtp(data.email, otp);
      console.log(`OTP for ${data.email}: ${otp}`);
    }

    res.status(201).json({
      message: 'Registration successful. Please verify your email.',
      userId,
      ...(process.env.NODE_ENV === 'development' && {
        devOtp: process.env.EMAIL_ENABLED !== 'true' ? '123456' : undefined
      }),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/auth/verify-email
 * @desc Verify OTP and activate account
 */
router.post('/verify-email', async (req, res, next) => {
  try {
    const { email, otp, purpose } = verifyOtpSchema.parse(req.body);

    // For dev mode without email
    if (process.env.EMAIL_ENABLED !== 'true' && otp === '123456') {
      const user = await db.query.students.findFirst({
        where: eq(students.email, email),
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      await db.update(students)
        .set({ isVerified: true })
        .where(eq(students.id, user.id));

      // Generate tokens
      const token = generateToken({
        sub: user.id,
        role: user.role,
        medium: user.medium,
        stream: user.stream,
      });

      const refreshToken = generateRefreshToken();
      await db.insert(refreshTokens).values({
        id: require('crypto').randomUUID(),
        studentId: user.id,
        tokenHash: await bcrypt.hash(refreshToken, 10),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      });

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      return res.json({
        message: 'Email verified successfully',
        token,
        refreshToken,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          medium: user.medium,
          stream: user.stream,
          role: user.role,
        },
      });
    }

    // Normal OTP verification
    const otpRecord = await db.query.otpTokens.findFirst({
      where: and(
        eq(otpTokens.email, email),
        eq(otpTokens.purpose, purpose)
      ),
      orderBy: (otpTokens, { desc }) => [desc(otpTokens.createdAt)],
    });

    if (!otpRecord) {
      throw new AppError('OTP not found', 404);
    }

    if (new Date(otpRecord.expiresAt) < new Date()) {
      throw new AppError('OTP has expired', 400);
    }

    if (otpRecord.attempts >= 5) {
      throw new AppError('Too many failed attempts', 429);
    }

    const isValidOtp = await bcrypt.compare(otp, otpRecord.otpHash);

    if (!isValidOtp) {
      await db.update(otpTokens)
        .set({ attempts: otpRecord.attempts + 1 })
        .where(eq(otpTokens.id, otpRecord.id));
      throw new AppError('Invalid OTP', 400);
    }

    // Mark user as verified
    const user = await db.query.students.findFirst({
      where: eq(students.email, email),
    });

    if (purpose === 'verify_email') {
      await db.update(students)
        .set({ isVerified: true })
        .where(eq(students.id, user.id));
    }

    // Delete used OTP
    await db.delete(otpTokens).where(eq(otpTokens.id, otpRecord.id));

    // Generate tokens
    const token = generateToken({
      sub: user.id,
      role: user.role,
      medium: user.medium,
      stream: user.stream,
    });

    const refreshToken = generateRefreshToken();
    await db.insert(refreshTokens).values({
      id: require('crypto').randomUUID(),
      studentId: user.id,
      tokenHash: await bcrypt.hash(refreshToken, 10),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      message: 'Email verified successfully',
      token,
      refreshToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        medium: user.medium,
        stream: user.stream,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/auth/login
 * @desc Login user
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await db.query.students.findFirst({
      where: eq(students.email, email),
    });

    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.isVerified) {
      throw new AppError('Please verify your email first', 403);
    }

    if (user.isBanned) {
      throw new AppError('Account has been banned', 403);
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      throw new AppError('Invalid email or password', 401);
    }

    // Update last active
    await db.update(students)
      .set({ lastActiveDate: new Date().toISOString() })
      .where(eq(students.id, user.id));

    // Generate tokens
    const token = generateToken({
      sub: user.id,
      role: user.role,
      medium: user.medium,
      stream: user.stream,
    });

    const refreshToken = generateRefreshToken();
    await db.insert(refreshTokens).values({
      id: require('crypto').randomUUID(),
      studentId: user.id,
      tokenHash: await bcrypt.hash(refreshToken, 10),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      message: 'Login successful',
      token,
      refreshToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        medium: user.medium,
        stream: user.stream,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/auth/me
 * @desc Get current authenticated user
 */
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await db.query.students.findFirst({
      where: eq(students.id, req.user.id),
    });

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        medium: user.medium,
        stream: user.stream,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/auth/forgot-password
 * @desc Send password reset OTP
 */
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);

    const user = await db.query.students.findFirst({
      where: eq(students.email, email),
    });

    if (!user) {
      // Don't reveal if email exists
      return res.json({ message: 'If the email exists, a reset link has been sent.' });
    }

    if (process.env.EMAIL_ENABLED === 'true') {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpHash = await bcrypt.hash(otp, 10);

      await db.insert(otpTokens).values({
        id: require('crypto').randomUUID(),
        email,
        otpHash,
        purpose: 'reset_password',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      });

      await emailService.sendPasswordResetOtp(email, otp);
      console.log(`Reset OTP for ${email}: ${otp}`);
    }

    res.json({ message: 'If the email exists, a reset link has been sent.' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/auth/reset-password
 * @desc Reset password with OTP
 */
router.post('/reset-password', async (req, res, next) => {
  try {
    const { email, otp, newPassword } = z.object({
      email: z.string().email(),
      otp: z.string().length(6),
      newPassword: z.string().min(6),
    }).parse(req.body);

    // Verify OTP
    const otpRecord = await db.query.otpTokens.findFirst({
      where: and(
        eq(otpTokens.email, email),
        eq(otpTokens.purpose, 'reset_password')
      ),
      orderBy: (otpTokens, { desc }) => [desc(otpTokens.createdAt)],
    });

    if (!otpRecord || new Date(otpRecord.expiresAt) < new Date()) {
      throw new AppError('Invalid or expired OTP', 400);
    }

    const isValidOtp = await bcrypt.compare(otp, otpRecord.otpHash);
    if (!isValidOtp) {
      throw new AppError('Invalid OTP', 400);
    }

    // Update password
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await db.update(students)
      .set({ passwordHash })
      .where(eq(students.email, email));

    // Delete used OTP
    await db.delete(otpTokens).where(eq(otpTokens.id, otpRecord.id));

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/auth/logout
 * @desc Logout user
 */
router.post('/logout', async (req, res, next) => {
  try {
    // Try to get user from token if available
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : req.cookies?.token;

    if (token) {
      try {
        const decoded = jwt.verify(token, EFFECTIVE_JWT_SECRET);
        // Delete all refresh tokens for this user
        await db.delete(refreshTokens)
          .where(eq(refreshTokens.studentId, decoded.sub));
      } catch (e) {
        // Token might be expired, that's ok for logout
      }
    }

    res.clearCookie('token');
    res.json({ message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/auth/refresh
 * @desc Refresh access token using refresh token
 */
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken: incomingToken } = req.body;

    if (!incomingToken) {
      throw new AppError('Refresh token is required', 400);
    }

    // Get all refresh tokens and find a match by comparing hashes
    const allTokens = await db.query.refreshTokens.findMany();

    let matchedRecord = null;
    for (const record of allTokens) {
      const isMatch = await bcrypt.compare(incomingToken, record.tokenHash);
      if (isMatch) {
        matchedRecord = record;
        break;
      }
    }

    if (!matchedRecord) {
      throw new AppError('Invalid refresh token', 401);
    }

    // Check if token is expired
    if (new Date(matchedRecord.expiresAt) < new Date()) {
      // Delete expired token
      await db.delete(refreshTokens).where(eq(refreshTokens.id, matchedRecord.id));
      throw new AppError('Refresh token has expired', 401);
    }

    // Get the user
    const user = await db.query.students.findFirst({
      where: eq(students.id, matchedRecord.studentId),
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (user.isBanned) {
      throw new AppError('Account has been banned', 403);
    }

    // Delete the old refresh token
    await db.delete(refreshTokens).where(eq(refreshTokens.id, matchedRecord.id));

    // Generate new access token
    const newToken = generateToken({
      sub: user.id,
      role: user.role,
      medium: user.medium,
      stream: user.stream,
    });

    // Generate new refresh token
    const newRefreshToken = generateRefreshToken();
    await db.insert(refreshTokens).values({
      id: require('crypto').randomUUID(),
      studentId: user.id,
      tokenHash: await bcrypt.hash(newRefreshToken, 10),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });

    res.cookie('token', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      token: newToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        medium: user.medium,
        stream: user.stream,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/auth/me
 * @desc Get current user profile (validate token on app mount)
 */
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await db.query.students.findFirst({
      where: eq(students.id, req.user.id),
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        medium: user.medium,
        stream: user.stream,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
