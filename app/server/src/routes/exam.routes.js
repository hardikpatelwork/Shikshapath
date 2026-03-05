const express = require('express');
const { z } = require('zod');
const { db } = require('../db');
const { examAttempts, attemptAnswers, questions, students } = require('../db/schema');
const { eq, and, inArray } = require('drizzle-orm');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/error.middleware');
const CryptoJS = require('crypto-js');

const router = express.Router();

// MCQ encryption key
const MCQ_KEY = process.env.MCQ_ENCRYPTION_KEY || '32-char-secret-key-here-change';

// Validation schemas
const startExamSchema = z.object({
  subjectId: z.string().min(1),
  chapterId: z.string().min(1).optional(),
  unitId: z.string().min(1).optional(),
  pastPaperId: z.string().min(1).optional(),
  mode: z.enum(['timed', 'practice']).default('practice'),
  questionTypes: z.array(z.enum(['mcq', 'short', 'long'])).default(['mcq', 'short', 'long']),
});

const answerSchema = z.object({
  questionId: z.string().min(1),
  answer: z.string(),
  timeTakenSec: z.number().optional(),
});

const selfAssessmentSchema = z.object({
  questionId: z.string().min(1),
  assessment: z.enum(['correct', 'partial', 'incorrect']),
  marks: z.number(),
});

/**
 * Shuffle array using Fisher-Yates algorithm
 */
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Encrypt MCQ correct answer
 */
function encryptAnswer(answerIndex) {
  return CryptoJS.AES.encrypt(answerIndex.toString(), MCQ_KEY).toString();
}

/**
 * @route POST /api/exam/start
 * @desc Start a new exam/practice session
 */
router.post('/start', authenticate, async (req, res, next) => {
  try {
    const data = startExamSchema.parse(req.body);
    const studentId = req.user.id;

    // Build query for questions
    let questionQuery = db.query.questions.findMany({
      where: and(
        eq(questions.subjectId, data.subjectId),
        eq(questions.isApproved, true),
        inArray(questions.type, data.questionTypes)
      ),
    });

    // Add chapter/unit filter if provided
    if (data.chapterId) {
      questionQuery = db.query.questions.findMany({
        where: and(
          eq(questions.chapterId, data.chapterId),
          eq(questions.isApproved, true),
          inArray(questions.type, data.questionTypes)
        ),
      });
    } else if (data.unitId) {
      questionQuery = db.query.questions.findMany({
        where: and(
          eq(questions.unitId, data.unitId),
          eq(questions.isApproved, true),
          inArray(questions.type, data.questionTypes)
        ),
      });
    }

    const availableQuestions = await questionQuery;

    if (availableQuestions.length === 0) {
      throw new AppError('No questions available for this selection', 404);
    }

    // Shuffle and select questions
    const shuffledQuestions = shuffleArray(availableQuestions);

    // Calculate total marks
    const totalMarks = shuffledQuestions.reduce((sum, q) => sum + (q.marks || 0), 0);

    // Create exam attempt
    const attemptId = require('crypto').randomUUID();
    await db.insert(examAttempts).values({
      id: attemptId,
      studentId,
      examType: data.chapterId ? 'chapter' : data.unitId ? 'unit' : 'subject',
      subjectId: data.subjectId,
      chapterId: data.chapterId,
      unitId: data.unitId,
      pastPaperId: data.pastPaperId,
      mode: data.mode,
      totalQuestions: shuffledQuestions.length,
      totalMarks,
      timeAllowedSec: data.mode === 'timed' ? 180 * 60 : null, // 3 hours for timed
      status: 'in_progress',
    });

    // Prepare questions for client (encrypt MCQ answers)
    const questionsForClient = shuffledQuestions.map(q => {
      const base = {
        id: q.id,
        type: q.type,
        questionEn: q.questionEn,
        questionGu: q.questionGu,
        marks: q.marks,
        gsebSection: q.gsebSection,
      };

      if (q.type === 'mcq') {
        return {
          ...base,
          options: JSON.parse(q.optionsJson || '[]'),
          correctAnswerEncrypted: encryptAnswer(q.correctOption),
          explanationEn: q.explanationEn,
          explanationGu: q.explanationGu,
        };
      } else {
        return base;
      }
    });

    res.status(201).json({
      attemptId,
      questions: questionsForClient,
      totalQuestions: shuffledQuestions.length,
      totalMarks,
      timeAllowedSec: data.mode === 'timed' ? 180 * 60 : null,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/exam/:attemptId
 * @desc Get exam details (for resuming)
 */
router.get('/:attemptId', authenticate, async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const studentId = req.user.id;

    const attempt = await db.query.examAttempts.findFirst({
      where: and(
        eq(examAttempts.id, attemptId),
        eq(examAttempts.studentId, studentId)
      ),
    });

    if (!attempt) {
      throw new AppError('Exam attempt not found', 404);
    }

    // Get answered questions
    const answers = await db.query.attemptAnswers.findMany({
      where: eq(attemptAnswers.attemptId, attemptId),
    });

    res.json({
      attempt,
      answers,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/exam/:attemptId/answer
 * @desc Submit an answer
 */
router.post('/:attemptId/answer', authenticate, async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const { questionId, answer, timeTakenSec } = answerSchema.parse(req.body);
    const studentId = req.user.id;

    // Verify attempt exists and belongs to student
    const attempt = await db.query.examAttempts.findFirst({
      where: and(
        eq(examAttempts.id, attemptId),
        eq(examAttempts.studentId, studentId)
      ),
    });

    if (!attempt) {
      throw new AppError('Exam attempt not found', 404);
    }

    if (attempt.status !== 'in_progress') {
      throw new AppError('Exam is not in progress', 400);
    }

    // Get question details
    const question = await db.query.questions.findFirst({
      where: eq(questions.id, questionId),
    });

    if (!question) {
      throw new AppError('Question not found', 404);
    }

    // Check if answer already exists
    const existingAnswer = await db.query.attemptAnswers.findFirst({
      where: and(
        eq(attemptAnswers.attemptId, attemptId),
        eq(attemptAnswers.questionId, questionId)
      ),
    });

    let isCorrect = null;
    let selfAssessment = null;
    let selfMarks = 0;

    if (question.type === 'mcq') {
      // Auto-grade MCQ
      isCorrect = parseInt(answer) === question.correctOption;
      selfMarks = isCorrect ? question.marks : 0;
    }

    const answerData = {
      id: require('crypto').randomUUID(),
      attemptId,
      questionId,
      gsebSection: question.gsebSection,
      studentAnswer: answer,
      isCorrect,
      selfAssessment,
      selfMarks,
      timeTakenSec: timeTakenSec || 0,
    };

    if (existingAnswer) {
      await db.update(attemptAnswers)
        .set(answerData)
        .where(eq(attemptAnswers.id, existingAnswer.id));
    } else {
      await db.insert(attemptAnswers).values(answerData);
    }

    // For subjective questions, return model answer
    const response = { success: true };
    if (question.type !== 'mcq') {
      response.modelAnswerEn = question.modelAnswerEn;
      response.modelAnswerGu = question.modelAnswerGu;
    }

    res.json(response);
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/exam/:attemptId/self-assess
 * @desc Self-assess a subjective answer
 */
router.post('/:attemptId/self-assess', authenticate, async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const { questionId, assessment, marks } = selfAssessmentSchema.parse(req.body);
    const studentId = req.user.id;

    // Verify attempt
    const attempt = await db.query.examAttempts.findFirst({
      where: and(
        eq(examAttempts.id, attemptId),
        eq(examAttempts.studentId, studentId)
      ),
    });

    if (!attempt) {
      throw new AppError('Exam attempt not found', 404);
    }

    // Update answer with self-assessment
    await db.update(attemptAnswers)
      .set({
        selfAssessment: assessment,
        selfMarks: marks,
      })
      .where(and(
        eq(attemptAnswers.attemptId, attemptId),
        eq(attemptAnswers.questionId, questionId)
      ));

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/exam/:attemptId/complete
 * @desc Complete the exam
 */
router.post('/:attemptId/complete', authenticate, async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const studentId = req.user.id;

    const attempt = await db.query.examAttempts.findFirst({
      where: and(
        eq(examAttempts.id, attemptId),
        eq(examAttempts.studentId, studentId)
      ),
    });

    if (!attempt) {
      throw new AppError('Exam attempt not found', 404);
    }

    // Calculate scores
    const answers = await db.query.attemptAnswers.findMany({
      where: eq(attemptAnswers.attemptId, attemptId),
    });

    let scoredMarks = 0;
    let mcqCorrect = 0;
    let mcqTotal = 0;

    answers.forEach(a => {
      if (a.isCorrect !== null) {
        // MCQ
        scoredMarks += a.selfMarks || 0;
        mcqTotal++;
        if (a.isCorrect) mcqCorrect++;
      } else {
        // Subjective - use self-assessed marks
        scoredMarks += a.selfMarks || 0;
      }
    });

    // Update attempt
    await db.update(examAttempts)
      .set({
        status: 'completed',
        completedAt: new Date().toISOString(),
        scoredMarks,
        mcqCorrect,
        mcqTotal,
      })
      .where(eq(examAttempts.id, attemptId));

    // Update streak
    const student = await db.query.students.findFirst({
      where: eq(students.id, studentId),
    });

    const today = new Date().toISOString().split('T')[0];
    const lastActive = student.lastActiveDate?.split('T')[0];

    let newStreak = student.streakDays;
    if (lastActive !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (lastActive === yesterdayStr) {
        newStreak = student.streakDays + 1;
      } else {
        newStreak = 1;
      }
    }

    await db.update(students)
      .set({
        streakDays: newStreak,
        lastActiveDate: new Date().toISOString(),
      })
      .where(eq(students.id, studentId));

    res.json({
      message: 'Exam completed',
      scoredMarks,
      totalMarks: attempt.totalMarks,
      percentage: ((scoredMarks / attempt.totalMarks) * 100).toFixed(2),
      mcqCorrect,
      mcqTotal,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PATCH /api/exam/:attemptId/heartbeat
 * @desc Update time taken for an in-progress exam attempt
 */
router.patch('/:attemptId/heartbeat', authenticate, async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const { timeTakenSec } = req.body;
    const studentId = req.user.id;

    if (timeTakenSec == null || typeof timeTakenSec !== 'number') {
      throw new AppError('timeTakenSec is required and must be a number', 400);
    }

    // Verify attempt exists, belongs to student, and is in progress
    const attempt = await db.query.examAttempts.findFirst({
      where: and(
        eq(examAttempts.id, attemptId),
        eq(examAttempts.studentId, studentId)
      ),
    });

    if (!attempt) {
      throw new AppError('Exam attempt not found', 404);
    }

    if (attempt.status !== 'in_progress') {
      throw new AppError('Exam is not in progress', 400);
    }

    // Update time taken
    await db.update(examAttempts)
      .set({ timeTakenSec })
      .where(eq(examAttempts.id, attemptId));

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/exam/:attemptId/result
 * @desc Get detailed result
 */
router.get('/:attemptId/result', authenticate, async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const studentId = req.user.id;

    const attempt = await db.query.examAttempts.findFirst({
      where: and(
        eq(examAttempts.id, attemptId),
        eq(examAttempts.studentId, studentId)
      ),
    });

    if (!attempt) {
      throw new AppError('Exam attempt not found', 404);
    }

    const answers = await db.query.attemptAnswers.findMany({
      where: eq(attemptAnswers.attemptId, attemptId),
      with: {
        question: true,
      },
    });

    res.json({
      attempt,
      answers: answers.map(a => ({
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
      })),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/exam/history
 * @desc Get exam history
 */
router.get('/history', authenticate, async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const attempts = await db.query.examAttempts.findMany({
      where: eq(examAttempts.studentId, studentId),
      orderBy: (examAttempts, { desc }) => [desc(examAttempts.startedAt)],
      limit,
      offset,
      with: {
        subject: true,
      },
    });

    res.json({ attempts });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
