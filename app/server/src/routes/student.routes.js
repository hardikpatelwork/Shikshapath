const express = require('express');
const { z } = require('zod');
const bcrypt = require('bcryptjs');
const { db } = require('../db');
const { students, examAttempts, notifications } = require('../db/schema');
const { eq, and, sql, desc } = require('drizzle-orm');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/error.middleware');

const router = express.Router();

// Validation schemas
const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  mobile: z.string().optional(),
  schoolName: z.string().optional(),
  district: z.string().optional(),
  stream: z.enum(['science_a', 'science_b', 'science_ab', 'commerce', 'arts']).optional(),
  medium: z.enum(['en', 'gu']).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

/**
 * Update student streak based on activity
 */
async function updateStreak(studentId) {
  const student = await db.query.students.findFirst({
    where: eq(students.id, studentId),
  });

  if (!student) return;

  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const lastActive = student.lastActiveDate ? student.lastActiveDate.split('T')[0] : null;

  if (lastActive === today) {
    return; // Already counted today
  }

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  let newStreak;
  if (lastActive === yesterday) {
    newStreak = (student.streakDays || 0) + 1;
  } else {
    newStreak = 1; // Reset streak
  }

  await db.update(students)
    .set({
      streakDays: newStreak,
      lastActiveDate: new Date().toISOString()
    })
    .where(eq(students.id, studentId));
}

/**
 * @route GET /api/student/profile
 * @desc Get student profile
 */
router.get('/profile', authenticate, async (req, res, next) => {
  try {
    const student = await db.query.students.findFirst({
      where: eq(students.id, req.user.id),
    });

    if (!student) {
      throw new AppError('Student not found', 404);
    }

    res.json({
      id: student.id,
      fullName: student.fullName,
      email: student.email,
      mobile: student.mobile,
      schoolName: student.schoolName,
      district: student.district,
      medium: student.medium,
      stream: student.stream,
      streakDays: student.streakDays,
      lastActiveDate: student.lastActiveDate,
      darkMode: student.darkMode,
      role: student.role,
      createdAt: student.createdAt,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PATCH /api/student/profile
 * @desc Update student profile
 */
router.patch('/profile', authenticate, async (req, res, next) => {
  try {
    const data = updateProfileSchema.parse(req.body);

    await db.update(students)
      .set(data)
      .where(eq(students.id, req.user.id));

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/student/change-password
 * @desc Change password
 */
router.post('/change-password', authenticate, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

    const student = await db.query.students.findFirst({
      where: eq(students.id, req.user.id),
    });

    const isValid = await bcrypt.compare(currentPassword, student.passwordHash);
    if (!isValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await db.update(students)
      .set({ passwordHash: newHash })
      .where(eq(students.id, req.user.id));

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/student/dashboard
 * @desc Get dashboard stats
 */
router.get('/dashboard', authenticate, async (req, res, next) => {
  try {
    const studentId = req.user.id;

    // Update streak (fire and forget, non-blocking)
    updateStreak(studentId).catch(console.error);

    // Get total attempts
    const attempts = await db.query.examAttempts.findMany({
      where: eq(examAttempts.studentId, studentId),
    });

    const completedAttempts = attempts.filter(a => a.status === 'completed');

    // Calculate stats
    const totalExams = completedAttempts.length;
    const totalMockTests = completedAttempts.filter(a => a.examType === 'mock_test').length;
    const totalPracticeSessions = totalExams - totalMockTests;

    // Average score
    const avgScore = completedAttempts.length > 0
      ? completedAttempts.reduce((sum, a) => sum + (a.scoredMarks / a.totalMarks) * 100, 0) / completedAttempts.length
      : 0;

    // Recent activity
    const recentAttempts = await db.query.examAttempts.findMany({
      where: eq(examAttempts.studentId, studentId),
      orderBy: [desc(examAttempts.startedAt)],
      limit: 5,
      with: { subject: true },
    });

    // Get student info
    const student = await db.query.students.findFirst({
      where: eq(students.id, studentId),
    });

    // Unread notifications
    const unreadNotifications = await db.query.notifications.findMany({
      where: and(
        eq(notifications.studentId, studentId),
        eq(notifications.isRead, false)
      ),
      limit: 5,
    });

    res.json({
      stats: {
        totalExams,
        totalMockTests,
        totalPracticeSessions,
        averageScore: avgScore.toFixed(2),
        streakDays: student.streakDays,
      },
      recentActivity: recentAttempts,
      notifications: unreadNotifications,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/student/analytics
 * @desc Get detailed analytics
 */
router.get('/analytics', authenticate, async (req, res, next) => {
  try {
    const studentId = req.user.id;

    // Get all completed attempts
    const attempts = await db.query.examAttempts.findMany({
      where: and(
        eq(examAttempts.studentId, studentId),
        eq(examAttempts.status, 'completed')
      ),
      with: { subject: true },
    });

    // Subject-wise performance
    const subjectPerformance = {};
    attempts.forEach(attempt => {
      const subjectName = attempt.subject?.nameEn || 'Unknown';
      if (!subjectPerformance[subjectName]) {
        subjectPerformance[subjectName] = { total: 0, scored: 0, count: 0 };
      }
      subjectPerformance[subjectName].total += attempt.totalMarks;
      subjectPerformance[subjectName].scored += attempt.scoredMarks;
      subjectPerformance[subjectName].count += 1;
    });

    // Calculate percentages
    const subjectStats = Object.entries(subjectPerformance).map(([name, data]) => ({
      name,
      averagePercentage: ((data.scored / data.total) * 100).toFixed(2),
      attempts: data.count,
    }));

    // MCQ accuracy
    const mcqAttempts = attempts.filter(a => a.mcqTotal > 0);
    const totalMcqCorrect = mcqAttempts.reduce((sum, a) => sum + a.mcqCorrect, 0);
    const totalMcq = mcqAttempts.reduce((sum, a) => sum + a.mcqTotal, 0);
    const mcqAccuracy = totalMcq > 0 ? ((totalMcqCorrect / totalMcq) * 100).toFixed(2) : 0;

    // Weekly activity (last 7 days)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      last7Days.push(date.toISOString().split('T')[0]);
    }

    const dailyActivity = last7Days.map(date => {
      const dayAttempts = attempts.filter(a => a.startedAt?.startsWith(date));
      return {
        date,
        attempts: dayAttempts.length,
        avgScore: dayAttempts.length > 0
          ? dayAttempts.reduce((sum, a) => sum + (a.scoredMarks / a.totalMarks) * 100, 0) / dayAttempts.length
          : 0,
      };
    });

    // Exam type distribution
    const examTypeStats = {
      chapter: attempts.filter(a => a.examType === 'chapter').length,
      unit: attempts.filter(a => a.examType === 'unit').length,
      subject: attempts.filter(a => a.examType === 'subject').length,
      mock_test: attempts.filter(a => a.examType === 'mock_test').length,
    };

    res.json({
      overall: {
        totalAttempts: attempts.length,
        averageScore: attempts.length > 0
          ? (attempts.reduce((sum, a) => sum + (a.scoredMarks / a.totalMarks) * 100, 0) / attempts.length).toFixed(2)
          : 0,
        mcqAccuracy,
      },
      subjectStats,
      dailyActivity,
      examTypeStats,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/student/leaderboard
 * @desc Get leaderboard
 */
router.get('/leaderboard', authenticate, async (req, res, next) => {
  try {
    // Get top students by total scored marks
    const leaderboard = await db
      .select({
        studentId: students.id,
        fullName: students.fullName,
        streakDays: students.streakDays,
        totalScore: sql`SUM(${examAttempts.scoredMarks})`.as('totalScore'),
        totalAttempts: sql`COUNT(${examAttempts.id})`.as('totalAttempts'),
      })
      .from(students)
      .leftJoin(examAttempts, eq(students.id, examAttempts.studentId))
      .where(eq(examAttempts.status, 'completed'))
      .groupBy(students.id)
      .orderBy(desc(sql`totalScore`))
      .limit(50);

    // Find current user's rank
    const currentUserRank = leaderboard.findIndex(l => l.studentId === req.user.id) + 1;

    res.json({
      leaderboard: leaderboard.map((l, index) => ({
        rank: index + 1,
        ...l,
      })),
      userRank: currentUserRank || null,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/student/notifications
 * @desc Get notifications
 */
router.get('/notifications', authenticate, async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;

    const notifs = await db.query.notifications.findMany({
      where: sql`${notifications.studentId} = ${studentId} OR ${notifications.studentId} IS NULL`,
      orderBy: [desc(notifications.createdAt)],
      limit,
    });

    res.json({ notifications: notifs });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PATCH /api/student/notifications/:id/read
 * @desc Mark notification as read
 */
router.patch('/notifications/:id/read', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;

    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
});


/**
 * @route GET /api/student/past-papers
 * @desc Get all published past papers
 */
router.get('/past-papers', authenticate, async (req, res, next) => {
  try {
    const { pastPapers } = require('../db/schema');
    const { desc, eq } = require('drizzle-orm');

    const papers = await db.query.pastPapers.findMany({
      where: eq(pastPapers.isPublished, true),
      orderBy: [desc(pastPapers.year)],
      with: { subject: true }
    });

    res.json({ pastPapers: papers });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
