const { db } = require('../db');
const { examAttempts, attemptAnswers, questions, students } = require('../db/schema');
const { eq, and } = require('drizzle-orm');

/**
 * Calculate exam result
 * @param {string} attemptId - Exam attempt ID
 * @returns {Object} Calculated result
 */
async function calculateResult(attemptId) {
    const attempt = await db.query.examAttempts.findFirst({
        where: eq(examAttempts.id, attemptId),
    });

    if (!attempt) {
        throw new Error('Exam attempt not found');
    }

    const answers = await db.query.attemptAnswers.findMany({
        where: eq(attemptAnswers.attemptId, attemptId),
    });

    let scoredMarks = 0;
    let mcqCorrect = 0;
    let mcqTotal = 0;
    let correctAnswers = 0;
    let incorrectAnswers = 0;

    answers.forEach(a => {
        if (a.isCorrect !== null) {
            // MCQ
            scoredMarks += a.selfMarks || 0;
            mcqTotal++;
            if (a.isCorrect) {
                mcqCorrect++;
                correctAnswers++;
            } else {
                incorrectAnswers++;
            }
        } else {
            // Subjective - use self-assessed marks
            scoredMarks += a.selfMarks || 0;
        }
    });

    const percentage = attempt.totalMarks > 0
        ? (scoredMarks / attempt.totalMarks) * 100
        : 0;

    return {
        scoredMarks,
        totalMarks: attempt.totalMarks,
        percentage: percentage.toFixed(2),
        correctAnswers,
        incorrectAnswers,
        mcqCorrect,
        mcqTotal,
        timeTaken: attempt.timeTakenSec || 0,
        status: attempt.status,
    };
}

/**
 * Get grade based on percentage
 * @param {number} percentage - Score percentage
 * @returns {string} Grade
 */
function getGrade(percentage) {
    if (percentage >= 91) return 'A1';
    if (percentage >= 81) return 'A2';
    if (percentage >= 71) return 'B1';
    if (percentage >= 61) return 'B2';
    if (percentage >= 51) return 'C1';
    if (percentage >= 41) return 'C2';
    if (percentage >= 33) return 'D';
    return 'E';
}

/**
 * Get detailed result with answers
 * @param {string} attemptId - Exam attempt ID
 * @param {string} studentId - Student ID for verification
 * @returns {Object} Detailed result
 */
async function getDetailedResult(attemptId, studentId) {
    const attempt = await db.query.examAttempts.findFirst({
        where: and(
            eq(examAttempts.id, attemptId),
            eq(examAttempts.studentId, studentId)
        ),
    });

    if (!attempt) {
        throw new Error('Exam attempt not found');
    }

    const answers = await db.query.attemptAnswers.findMany({
        where: eq(attemptAnswers.attemptId, attemptId),
        with: {
            question: true,
        },
    });

    const formattedAnswers = answers.map(a => ({
        ...a,
        question: {
            id: a.question.id,
            type: a.question.type,
            questionEn: a.question.questionEn,
            questionGu: a.question.questionGu,
            marks: a.question.marks,
            correctOption: a.question.correctOption,
            options: a.question.optionsJson ? JSON.parse(a.question.optionsJson) : null,
            modelAnswerEn: a.question.modelAnswerEn,
            modelAnswerGu: a.question.modelAnswerGu,
            explanationEn: a.question.explanationEn,
            explanationGu: a.question.explanationGu,
        },
    }));

    // Calculate section-wise scores for mock tests
    let sectionScores = null;
    if (attempt.examType === 'mock_test') {
        sectionScores = {
            A: { correct: 0, total: 0, marks: 0 },
            B1: { correct: 0, total: 0, marks: 0 },
            B2: { correct: 0, total: 0, marks: 0 },
            C: { correct: 0, total: 0, marks: 0 },
        };

        answers.forEach(a => {
            const section = a.gsebSection || 'A';
            if (!sectionScores[section]) sectionScores[section] = { correct: 0, total: 0, marks: 0 };

            sectionScores[section].total++;
            sectionScores[section].marks += a.selfMarks || 0;

            if (a.isCorrect !== null && a.isCorrect) {
                sectionScores[section].correct++;
            }
        });
    }

    const percentage = attempt.totalMarks > 0
        ? (attempt.scoredMarks / attempt.totalMarks) * 100
        : 0;

    return {
        attempt: {
            ...attempt,
            percentage: percentage.toFixed(2),
            grade: attempt.examType === 'mock_test' ? getGrade(percentage) : null,
        },
        answers: formattedAnswers,
        sectionScores,
    };
}

/**
 * Update exam attempt with calculated scores
 * @param {string} attemptId - Exam attempt ID
 * @param {Object} scores - Calculated scores
 */
async function updateExamAttempt(attemptId, scores) {
    await db.update(examAttempts)
        .set({
            status: 'completed',
            completedAt: new Date().toISOString(),
            scoredMarks: scores.scoredMarks,
            mcqCorrect: scores.mcqCorrect,
            mcqTotal: scores.mcqTotal,
        })
        .where(eq(examAttempts.id, attemptId));
}

module.exports = {
    calculateResult,
    getGrade,
    getDetailedResult,
    updateExamAttempt,
};
