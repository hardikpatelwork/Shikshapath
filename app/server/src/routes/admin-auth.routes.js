const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { db } = require('../db');
const { students } = require('../db/schema');
const { eq } = require('drizzle-orm');
const jwt = require('jsonwebtoken');
const { EFFECTIVE_JWT_SECRET } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/error.middleware');

const router = express.Router();

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

const ADMIN_JWT_EXPIRES_IN = '8h'; // 8 hours for admin

/**
 * @route POST /api/admin-auth/login
 * @desc Admin/Teacher login - separate from student login with 8hr expiry
 */
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = loginSchema.parse(req.body);

        const user = await db.query.students.findFirst({
            where: eq(students.email, email),
        });

        if (!user) {
            throw new AppError('Invalid credentials', 401);
        }

        // Only allow admin or teacher roles
        if (user.role !== 'admin' && user.role !== 'teacher') {
            throw new AppError('Access denied. Admin/Teacher account required.', 403);
        }

        if (!user.isVerified) {
            throw new AppError('Account not verified', 403);
        }

        if (user.isBanned) {
            throw new AppError('Account has been banned', 403);
        }

        const isValidPassword = await bcrypt.compare(password, user.passwordHash);
        if (!isValidPassword) {
            throw new AppError('Invalid credentials', 401);
        }

        // Generate token with 8-hour expiry for admin
        const token = jwt.sign(
            {
                sub: user.id,
                role: user.role,
                medium: user.medium,
                stream: user.stream
            },
            EFFECTIVE_JWT_SECRET,
            { expiresIn: ADMIN_JWT_EXPIRES_IN }
        );

        // Set cookie
        res.cookie('adminToken', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 8 * 60 * 60 * 1000, // 8 hours
        });

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                medium: user.medium,
                stream: user.stream,
            },
            expiresIn: ADMIN_JWT_EXPIRES_IN,
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route POST /api/admin-auth/logout
 * @desc Admin logout
 */
router.post('/logout', (req, res) => {
    res.clearCookie('adminToken');
    res.json({ message: 'Admin logout successful' });
});

module.exports = router;
