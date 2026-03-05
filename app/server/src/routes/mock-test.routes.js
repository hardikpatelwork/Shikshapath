const express = require('express');
const { z } = require('zod');
const { db } = require('../db');
const { examAttempts, attemptAnswers, questions, chapters, units } = require('../db/schema');
const { eq, and, inArray, sql } = require('drizzle-orm');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/error.middleware');
const CryptoJS = require('crypto-js');

const router = express.Router();
const MCQ_KEY = process.env.MCQ_ENCRYPTION_KEY || '32-char-secret-key-here-change';

// GSEB Paper Structure
const GSEB_STRUCTURE = {
  sectionA: { type: 'mcq', marks: 1, count: 24, total: 24 },
  sectionB1: { type: 'short', marks: 2, count: 12, total: 24 },
  sectionB2: { type: 'short', marks: 3, count: 8, total: 24 },
  sectionC: { type: 'long', marks: 5, count: 4, total: 20 },
};

// Validation schemas
const checkFeasibilitySchema = z.object({
  scope: z.enum(['chapter', 'unit', 'subject']),
  subjectId: z.string().min(1),
  chapterId: z.string().min(1).optional(),
  unitId: z.string().min(1).optional(),
});

const startMockTestSchema = z.object({
  scope: z.enum(['chapter', 'unit', 'subject']),
  subjectId: z.string().min(1),
  chapterId: z.string().min(1).optional(),
  unitId: z.string().min(1).optional(),
  chapterIds: z.array(z.string().min(1)).optional(),
  variant: z.enum(['full_100', 'mini']).default('full_100'),
  mode: z.enum(['timed', 'practice']).default('timed'),
});

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function encryptAnswer(answerIndex) {
  return CryptoJS.AES.encrypt(answerIndex.toString(), MCQ_KEY).toString();
}

/**
 * Get questions for mock test scope
 */
async function getQuestionsForScope(scope, subjectId, chapterId, unitId, chapterIds) {
  let whereClause = and(
    eq(questions.subjectId, subjectId),
    eq(questions.isApproved, true)
  );

  if (scope === 'chapter' && chapterId) {
    whereClause = and(whereClause, eq(questions.chapterId, chapterId));
  } else if (scope === 'unit' && unitId) {
    whereClause = and(whereClause, eq(questions.unitId, unitId));
  } else if (scope === 'chapter' && chapterIds && chapterIds.length > 0) {
    whereClause = and(whereClause, inArray(questions.chapterId, chapterIds));
  }

  return await db.query.questions.findMany({ where: whereClause });
}

/**
 * @route POST /api/mock-test/check
 * @desc Check feasibility for mock test
 */
router.post('/check', authenticate, async (req, res, next) => {
  try {
    const { scope, subjectId, chapterId, unitId } = checkFeasibilitySchema.parse(req.body);

    const allQuestions = await getQuestionsForScope(scope, subjectId, chapterId, unitId);

    // Count by type
    const counts = {
      mcq: allQuestions.filter(q => q.type === 'mcq').length,
      short: allQuestions.filter(q => q.type === 'short').length,
      long: allQuestions.filter(q => q.type === 'long').length,
    };

    // Check feasibility
    const required = {
      mcq: GSEB_STRUCTURE.sectionA.count,
      short: GSEB_STRUCTURE.sectionB1.count + GSEB_STRUCTURE.sectionB2.count,
      long: GSEB_STRUCTURE.sectionC.count,
    };

    const canGenerateFull =
      counts.mcq >= required.mcq &&
      counts.short >= required.short &&
      counts.long >= required.long;

    const canGenerateMini =
      counts.mcq >= Math.ceil(required.mcq / 2) &&
      counts.short >= Math.ceil(required.short / 2) &&
      counts.long >= Math.ceil(required.long / 2);

    // Get chapter info if single chapter
    let chapterInfo = null;
    if (scope === 'chapter' && chapterId) {
      chapterInfo = await db.query.chapters.findFirst({
        where: eq(chapters.id, chapterId),
        with: { unit: true },
      });
    }

    // Check sibling chapters in same unit for borrowing
    let canBorrowFromUnit = false;
    let siblingChapters = [];
    if (scope === 'chapter' && chapterInfo) {
      siblingChapters = await db.query.chapters.findMany({
        where: and(
          eq(chapters.unitId, chapterInfo.unitId),
          sql`${chapters.id} != ${chapterId}`
        ),
      });

      if (siblingChapters.length > 0) {
        const siblingQuestions = await db.query.questions.findMany({
          where: and(
            inArray(questions.chapterId, siblingChapters.map(c => c.id)),
            eq(questions.isApproved, true)
          ),
        });

        const siblingCounts = {
          mcq: siblingQuestions.filter(q => q.type === 'mcq').length,
          short: siblingQuestions.filter(q => q.type === 'short').length,
          long: siblingQuestions.filter(q => q.type === 'long').length,
        };

        canBorrowFromUnit =
          counts.mcq + siblingCounts.mcq >= required.mcq &&
          counts.short + siblingCounts.short >= required.short &&
          counts.long + siblingCounts.long >= required.long;
      }
    }

    res.json({
      scope,
      counts,
      required,
      canGenerateFull,
      canGenerateMini,
      canBorrowFromUnit,
      siblingChapters: siblingChapters.map(c => ({ id: c.id, nameEn: c.nameEn, nameGu: c.nameGu })),
      recommendedVariant: canGenerateFull ? 'full_100' : canGenerateMini ? 'mini' : null,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/mock-test/start
 * @desc Start a mock test
 */
router.post('/start', authenticate, async (req, res, next) => {
  try {
    const data = startMockTestSchema.parse(req.body);
    const studentId = req.user.id;

    // Get all questions for scope
    let allQuestions = await getQuestionsForScope(
      data.scope,
      data.subjectId,
      data.chapterId,
      data.unitId,
      data.chapterIds
    );

    if (allQuestions.length === 0) {
      throw new AppError('No questions available for this selection', 404);
    }

    // Scale down for mini variant
    const scaleFactor = data.variant === 'mini' ? 0.5 : 1;
    const structure = {
      sectionA: { ...GSEB_STRUCTURE.sectionA, count: Math.ceil(GSEB_STRUCTURE.sectionA.count * scaleFactor) },
      sectionB1: { ...GSEB_STRUCTURE.sectionB1, count: Math.ceil(GSEB_STRUCTURE.sectionB1.count * scaleFactor) },
      sectionB2: { ...GSEB_STRUCTURE.sectionB2, count: Math.ceil(GSEB_STRUCTURE.sectionB2.count * scaleFactor) },
      sectionC: { ...GSEB_STRUCTURE.sectionC, count: Math.ceil(GSEB_STRUCTURE.sectionC.count * scaleFactor) },
    };

    // Compose paper
    const mcqQuestions = shuffleArray(allQuestions.filter(q => q.type === 'mcq')).slice(0, structure.sectionA.count);
    const shortQuestions = shuffleArray(allQuestions.filter(q => q.type === 'short'));

    const b1Questions = shortQuestions.filter(q => q.marks === 2).slice(0, structure.sectionB1.count);
    const b2Questions = shortQuestions.filter(q => q.marks === 3).slice(0, structure.sectionB2.count);
    const longQuestions = shuffleArray(allQuestions.filter(q => q.type === 'long')).slice(0, structure.sectionC.count);

    // Check if we have enough questions
    if (mcqQuestions.length < structure.sectionA.count) {
      throw new AppError(`Not enough MCQ questions. Need ${structure.sectionA.count}, have ${mcqQuestions.length}`, 400);
    }

    // Combine all questions
    const selectedQuestions = [
      ...mcqQuestions.map(q => ({ ...q, section: 'A' })),
      ...b1Questions.map(q => ({ ...q, section: 'B1' })),
      ...b2Questions.map(q => ({ ...q, section: 'B2' })),
      ...longQuestions.map(q => ({ ...q, section: 'C' })),
    ];

    const totalMarks = selectedQuestions.reduce((sum, q) => sum + (q.marks || 0), 0);

    const durationMinutes = data.variant === 'mini' ? 90 : 180;
    // Set subjective total time into timeAllowedSec later when switching phases.
    // Initial Phase 1 (MCQ) limit: 1 sec per MCQ? No, 1 minute per MCQ.
    const mcqTimeMinutes = mcqQuestions.length;

    // Create attempt
    const attemptId = require('crypto').randomUUID();
    await db.insert(examAttempts).values({
      id: attemptId,
      studentId,
      examType: 'mock_test',
      subjectId: data.subjectId,
      chapterId: data.chapterId,
      unitId: data.unitId,
      chapterIdsJson: data.chapterIds ? JSON.stringify(data.chapterIds) : null,
      mockTestScope: data.scope,
      mockTestVariant: data.variant,
      mockTestPhase: 'mcq',
      mode: data.mode,
      totalQuestions: selectedQuestions.length,
      totalMarks,
      timeAllowedSec: durationMinutes * 60, // Total time, client manages phase time
      status: 'in_progress',
    });

    // Insert empty attempt answers to fix the selected questions to this attempt
    const attemptAnswersToInsert = selectedQuestions.map(q => ({
      id: require('crypto').randomUUID(),
      attemptId,
      questionId: q.id,
      gsebSection: q.section,
    }));
    if (attemptAnswersToInsert.length > 0) {
      await db.insert(attemptAnswers).values(attemptAnswersToInsert);
    }

    // Prepare questions for client
    const questionsForClient = selectedQuestions.map(q => {
      const base = {
        id: q.id,
        type: q.type,
        section: q.section,
        questionEn: q.questionEn,
        questionGu: q.questionGu,
        marks: q.marks,
      };

      if (q.type === 'mcq') {
        return {
          ...base,
          options: JSON.parse(q.optionsJson || '[]'),
          correctAnswerEncrypted: encryptAnswer(q.correctOption),
        };
      }
      return base;
    });

    res.status(201).json({
      attemptId,
      variant: data.variant,
      structure: {
        sectionA: { count: structure.sectionA.count, marks: structure.sectionA.marks },
        sectionB1: { count: structure.sectionB1.count, marks: structure.sectionB1.marks },
        sectionB2: { count: structure.sectionB2.count, marks: structure.sectionB2.marks },
        sectionC: { count: structure.sectionC.count, marks: structure.sectionC.marks },
      },
      questions: questionsForClient,
      totalQuestions: selectedQuestions.length,
      totalMarks,
      durationMinutes,
      timeAllowedSec: durationMinutes * 60,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/mock-test/:attemptId/start-subjective
 * @desc Move to subjective phase
 */
router.post('/:attemptId/start-subjective', authenticate, async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const studentId = req.user.id;

    const attempt = await db.query.examAttempts.findFirst({
      where: and(
        eq(examAttempts.id, attemptId),
        eq(examAttempts.studentId, studentId)
      ),
    });

    if (!attempt || attempt.status !== 'in_progress') {
      throw new AppError('Mock test not found or already completed', 404);
    }

    if (attempt.mockTestPhase === 'subjective') {
      return res.json({ message: 'Already in subjective phase' });
    }

    // Reset startedAt to now so the client gets a fresh full duration for subjective
    await db.update(examAttempts)
      .set({
        mockTestPhase: 'subjective',
        startedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(examAttempts.id, attemptId));

    res.json({ message: 'Started subjective phase' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/mock-test/:attemptId
 * @desc Get mock test details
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
      throw new AppError('Mock test not found', 404);
    }

    const answers = await db.query.attemptAnswers.findMany({
      where: eq(attemptAnswers.attemptId, attemptId),
      with: { question: true },
    });

    // Prepare questions data back from mapped relation
    const questionsForClient = answers.map(a => {
      const q = a.question;
      const base = {
        id: q.id,
        type: q.type,
        section: a.gsebSection,
        questionEn: q.questionEn,
        questionGu: q.questionGu,
        marks: q.marks,
      };

      if (q.type === 'mcq') {
        return {
          ...base,
          options: JSON.parse(q.optionsJson || '[]'),
          correctAnswerEncrypted: encryptAnswer(q.correctOption),
        };
      }
      return base;
    });

    // Create format expected for answers array in frontend
    const answersForClient = answers.map(a => ({
      questionId: a.questionId,
      studentAnswer: a.studentAnswer,
      isCorrect: a.isCorrect,
      selfAssessment: a.selfAssessment,
      selfMarks: a.selfMarks,
    }));

    res.json({ attempt, answers: answersForClient, questions: questionsForClient });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/mock-test/:attemptId/answer
 * @desc Submit an answer
 */
router.post('/:attemptId/answer', authenticate, async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const { questionId, answer, timeTakenSec } = req.body;
    const studentId = req.user.id;

    const attempt = await db.query.examAttempts.findFirst({
      where: and(
        eq(examAttempts.id, attemptId),
        eq(examAttempts.studentId, studentId)
      ),
    });

    if (!attempt || attempt.status !== 'in_progress') {
      throw new AppError('Mock test not found or not in progress', 404);
    }

    const question = await db.query.questions.findFirst({
      where: eq(questions.id, questionId),
    });

    if (!question) {
      throw new AppError('Question not found', 404);
    }

    let isCorrect = null;
    let selfMarks = 0;

    if (question.type === 'mcq') {
      isCorrect = parseInt(answer) === question.correctOption;
      selfMarks = isCorrect ? question.marks : 0;
    }

    const existingAnswer = await db.query.attemptAnswers.findFirst({
      where: and(
        eq(attemptAnswers.attemptId, attemptId),
        eq(attemptAnswers.questionId, questionId)
      ),
    });

    const answerData = {
      id: require('crypto').randomUUID(),
      attemptId,
      questionId,
      gsebSection: question.gsebSection,
      studentAnswer: answer,
      isCorrect,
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
 * @route POST /api/mock-test/:attemptId/complete
 * @desc Complete mock test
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
      throw new AppError('Mock test not found', 404);
    }

    const answers = await db.query.attemptAnswers.findMany({
      where: eq(attemptAnswers.attemptId, attemptId),
    });

    // Calculate section-wise scores
    const sectionScores = {
      A: { correct: 0, total: 0, marks: 0 },
      B1: { correct: 0, total: 0, marks: 0 },
      B2: { correct: 0, total: 0, marks: 0 },
      C: { correct: 0, total: 0, marks: 0 },
    };

    let totalScored = 0;
    let mcqCorrect = 0;
    let mcqTotal = 0;

    answers.forEach(a => {
      const section = a.gsebSection || 'A';
      if (!sectionScores[section]) sectionScores[section] = { correct: 0, total: 0, marks: 0 };

      sectionScores[section].total++;
      sectionScores[section].marks += a.selfMarks || 0;

      if (a.isCorrect !== null) {
        mcqTotal++;
        if (a.isCorrect) {
          mcqCorrect++;
          sectionScores[section].correct++;
        }
      }

      totalScored += a.selfMarks || 0;
    });

    // Calculate percentage and grade
    const percentage = (totalScored / attempt.totalMarks) * 100;

    const getGrade = (pct) => {
      if (pct >= 91) return 'A1';
      if (pct >= 81) return 'A2';
      if (pct >= 71) return 'B1';
      if (pct >= 61) return 'B2';
      if (pct >= 51) return 'C1';
      if (pct >= 41) return 'C2';
      if (pct >= 33) return 'D';
      return 'E';
    };

    await db.update(examAttempts)
      .set({
        status: 'completed',
        completedAt: new Date().toISOString(),
        scoredMarks: totalScored,
        mcqCorrect,
        mcqTotal,
      })
      .where(eq(examAttempts.id, attemptId));

    res.json({
      message: 'Mock test completed',
      scoredMarks: totalScored,
      totalMarks: attempt.totalMarks,
      percentage: percentage.toFixed(2),
      grade: getGrade(percentage),
      sectionScores,
      mcqCorrect,
      mcqTotal,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/mock-test/:attemptId/result
 * @desc Get mock test result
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
      throw new AppError('Mock test not found', 404);
    }

    const answers = await db.query.attemptAnswers.findMany({
      where: eq(attemptAnswers.attemptId, attemptId),
      with: { question: true },
    });

    // Calculate grade
    const percentage = (attempt.scoredMarks / attempt.totalMarks) * 100;
    const getGrade = (pct) => {
      if (pct >= 91) return 'A1';
      if (pct >= 81) return 'A2';
      if (pct >= 71) return 'B1';
      if (pct >= 61) return 'B2';
      if (pct >= 51) return 'C1';
      if (pct >= 41) return 'C2';
      if (pct >= 33) return 'D';
      return 'E';
    };

    res.json({
      attempt,
      grade: getGrade(percentage),
      percentage: percentage.toFixed(2),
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
        },
      })),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/mock-test/history
 * @desc Get mock test history
 */
router.get('/history', authenticate, async (req, res, next) => {
  try {
    const studentId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;

    const attempts = await db.query.examAttempts.findMany({
      where: and(
        eq(examAttempts.studentId, studentId),
        eq(examAttempts.examType, 'mock_test')
      ),
      orderBy: (examAttempts, { desc }) => [desc(examAttempts.startedAt)],
      limit,
      with: { subject: true },
    });

    res.json({ attempts });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
