const { db } = require('../db');
const { students } = require('../db/schema');
const { eq } = require('drizzle-orm');

/**
 * Update student streak based on activity
 * @param {string} studentId - Student ID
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
 * Get student streak info
 * @param {string} studentId - Student ID
 * @returns {Object} Streak info
 */
async function getStreak(studentId) {
    const student = await db.query.students.findFirst({
        where: eq(students.id, studentId),
    });

    if (!student) {
        return { streakDays: 0, lastActiveDate: null };
    }

    return {
        streakDays: student.streakDays || 0,
        lastActiveDate: student.lastActiveDate,
    };
}

/**
 * Get student progress stats
 * @param {string} studentId - Student ID
 * @returns {Object} Progress stats
 */
async function getStudentProgress(studentId) {
    const { examAttempts } = require('../db/schema');
    const { eq } = require('drizzle-orm');

    const attempts = await db.query.examAttempts.findMany({
        where: eq(examAttempts.studentId, studentId),
    });

    const completedAttempts = attempts.filter(a => a.status === 'completed');
    const totalExams = completedAttempts.length;
    const totalMockTests = completedAttempts.filter(a => a.examType === 'mock_test').length;
    const totalPracticeSessions = totalExams - totalMockTests;

    // Average score
    const avgScore = completedAttempts.length > 0
        ? completedAttempts.reduce((sum, a) => sum + (a.scoredMarks / a.totalMarks) * 100, 0) / completedAttempts.length
        : 0;

    // MCQ accuracy
    const mcqAttempts = completedAttempts.filter(a => a.mcqTotal > 0);
    const totalMcqCorrect = mcqAttempts.reduce((sum, a) => sum + a.mcqCorrect, 0);
    const totalMcq = mcqAttempts.reduce((sum, a) => sum + a.mcqTotal, 0);
    const mcqAccuracy = totalMcq > 0 ? ((totalMcqCorrect / totalMcq) * 100).toFixed(2) : 0;

    return {
        totalExams,
        totalMockTests,
        totalPracticeSessions,
        averageScore: avgScore.toFixed(2),
        mcqAccuracy,
    };
}

module.exports = {
    updateStreak,
    getStreak,
    getStudentProgress,
};
