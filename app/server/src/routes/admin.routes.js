const express = require('express');
const { z } = require('zod');
const bcrypt = require('bcryptjs');
const { db } = require('../db');
const {
  students, questions, subjects, units, chapters,
  pastPapers, notifications, chatbotSessions
} = require('../db/schema');
const { eq, and, sql, desc, like } = require('drizzle-orm');
const { authenticate } = require('../middleware/auth.middleware');
const { requireAdmin, requireTeacherOrAdmin } = require('../middleware/role.middleware');
const { AppError } = require('../middleware/error.middleware');

const router = express.Router();

const multer = require('multer');
const pdfParse = require('pdf-parse');
const storageService = require('../services/storage.service');
const geminiService = require('../services/gemini.service');

const upload = multer({ storage: multer.memoryStorage() });

// Validation schemas
const createQuestionSchema = z.object({
  subjectId: z.string().min(1),
  unitId: z.string().min(1).optional(),
  chapterId: z.string().min(1).optional(),
  type: z.enum(['mcq', 'very_short', 'short', 'long', 'very_long']),
  medium: z.enum(['gu', 'en', 'both']).default('both'),
  questionEn: z.string().optional(),
  questionGu: z.string().optional(),
  options: z.array(z.string()).optional(),
  correctOption: z.number().min(0).max(3).optional(),
  explanationEn: z.string().optional(),
  explanationGu: z.string().optional(),
  modelAnswerEn: z.string().optional(),
  modelAnswerGu: z.string().optional(),
  marks: z.number().min(1).max(5),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  gsebSection: z.enum(['A', 'B', 'C', 'D', 'E']).optional(),
});

const updateQuestionSchema = createQuestionSchema.partial();

const createPastPaperSchema = z.object({
  subjectId: z.string().min(1),
  year: z.string(),
  medium: z.enum(['gu', 'en']),
  totalMarks: z.number().default(100),
  durationMinutes: z.number().default(180),
  questionIds: z.array(z.string().min(1)),
});

/**
 * @route GET /api/admin/dashboard
 * @desc Get admin dashboard stats
 */
router.get('/dashboard', authenticate, requireAdmin, async (req, res, next) => {
  try {
    // Count stats
    const totalStudents = await db.select({ count: sql`COUNT(*)` }).from(students);
    const totalQuestions = await db.select({ count: sql`COUNT(*)` }).from(questions);
    const totalSubjects = await db.select({ count: sql`COUNT(*)` }).from(subjects);

    const pendingQuestions = await db.select({ count: sql`COUNT(*)` }).from(questions)
      .where(eq(questions.isApproved, false));

    const totalAttempts = await db.select({ count: sql`COUNT(*)` }).from(sql`exam_attempts`);

    const recentStudents = await db.query.students.findMany({
      orderBy: [desc(students.createdAt)],
      limit: 5,
    });

    res.json({
      stats: {
        totalStudents: totalStudents[0].count,
        totalQuestions: totalQuestions[0].count,
        pendingQuestions: pendingQuestions[0].count,
        totalSubjects: totalSubjects[0].count,
        totalAttempts: totalAttempts[0]?.count || 0,
      },
      recentStudents,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/admin/subjects
 * @desc Get ALL subjects (no stream filter, for admin)
 */
router.get('/subjects', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const allSubjects = await db.query.subjects.findMany({
      orderBy: (subjects, { asc }) => [asc(subjects.nameEn)],
    });
    res.json({ subjects: allSubjects });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/admin/subjects
 * @desc Create a new subject
 */
const subjectSchema = z.object({
  nameEn: z.string().min(1),
  nameGu: z.string().optional(),
  stream: z.enum(['science_a', 'science_b', 'science_ab', 'commerce', 'arts']).nullable().optional(),
  medium: z.enum(['en', 'gu', 'both']).default('both'),
});

router.post('/subjects', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const data = subjectSchema.parse(req.body);

    // Default values for counts
    const subjectData = {
      id: require('crypto').randomUUID(),
      ...data,
      unitCount: 0,
      chapterCount: 0,
    };

    await db.insert(subjects).values(subjectData);

    res.status(201).json({ message: 'Subject created successfully', subject: subjectData });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PATCH /api/admin/subjects/:id
 * @desc Update a subject
 */
router.patch('/subjects/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = subjectSchema.partial().parse(req.body);

    const existing = await db.query.subjects.findFirst({
      where: eq(subjects.id, id)
    });

    if (!existing) {
      throw new AppError('Subject not found', 404);
    }

    await db.update(subjects)
      .set(data)
      .where(eq(subjects.id, id));

    res.json({ message: 'Subject updated successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/admin/students
 * @desc Get all students (paginated)
 */
router.get('/students', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';

    let whereClause = undefined;
    if (search) {
      whereClause = sql`(${students.fullName} LIKE ${`%${search}%`} OR ${students.email} LIKE ${`%${search}%`})`;
    }

    const allStudents = await db.query.students.findMany({
      where: whereClause,
      orderBy: [desc(students.createdAt)],
      limit,
      offset,
    });

    const total = await db.select({ count: sql`COUNT(*)` }).from(students)
      .where(whereClause);

    res.json({
      students: allStudents.map(s => ({
        ...s,
        passwordHash: undefined,
      })),
      pagination: {
        page,
        limit,
        total: total[0].count,
        totalPages: Math.ceil(total[0].count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PATCH /api/admin/students/:id/ban
 * @desc Ban/unban a student
 */
router.patch('/students/:id/ban', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isBanned } = z.object({ isBanned: z.boolean() }).parse(req.body);

    await db.update(students)
      .set({ isBanned })
      .where(eq(students.id, id));

    res.json({ message: `Student ${isBanned ? 'banned' : 'unbanned'} successfully` });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/admin/questions
 * @desc Get all questions (with filters)
 */
router.get('/questions', authenticate, requireTeacherOrAdmin, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const subjectId = req.query.subjectId;
    const type = req.query.type;
    const isApproved = req.query.isApproved;

    let whereClause = undefined;
    const conditions = [];

    if (subjectId) conditions.push(eq(questions.subjectId, subjectId));
    if (type) conditions.push(eq(questions.type, type));
    if (isApproved !== undefined) conditions.push(eq(questions.isApproved, isApproved === 'true'));

    if (conditions.length > 0) {
      whereClause = and(...conditions);
    }

    const allQuestions = await db.query.questions.findMany({
      where: whereClause,
      orderBy: [desc(questions.createdAt)],
      limit,
      offset,
      with: {
        subject: true,
        chapter: true,
      },
    });

    const total = await db.select({ count: sql`COUNT(*)` }).from(questions)
      .where(whereClause);

    res.json({
      questions: allQuestions,
      pagination: {
        page,
        limit,
        total: total[0].count,
        totalPages: Math.ceil(total[0].count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/admin/questions
 * @desc Create a new question
 */
router.post('/questions', authenticate, requireTeacherOrAdmin, async (req, res, next) => {
  try {
    const data = createQuestionSchema.parse(req.body);

    const questionId = require('crypto').randomUUID();
    await db.insert(questions).values({
      id: questionId,
      subjectId: data.subjectId,
      unitId: data.unitId,
      chapterId: data.chapterId,
      type: data.type,
      medium: data.medium,
      questionEn: data.questionEn,
      questionGu: data.questionGu,
      optionsJson: data.options ? JSON.stringify(data.options) : null,
      correctOption: data.correctOption,
      explanationEn: data.explanationEn,
      explanationGu: data.explanationGu,
      modelAnswerEn: data.modelAnswerEn,
      modelAnswerGu: data.modelAnswerGu,
      marks: data.marks,
      difficulty: data.difficulty,
      gsebSection: data.gsebSection,
      source: 'manual',
      isApproved: req.user.role === 'admin', // Auto-approve if admin
      approvedBy: req.user.role === 'admin' ? req.user.id : null,
    });

    res.status(201).json({
      message: 'Question created successfully',
      questionId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/admin/questions/bulk
 * @desc Bulk create questions from JSON array
 */
router.post('/questions/bulk', authenticate, requireTeacherOrAdmin, async (req, res, next) => {
  try {
    const { questions: questionsArray } = z.object({
      questions: z.array(createQuestionSchema).min(1).max(500),
    }).parse(req.body);

    const inserts = questionsArray.map(data => ({
      id: require('crypto').randomUUID(),
      subjectId: data.subjectId,
      unitId: data.unitId,
      chapterId: data.chapterId,
      type: data.type,
      medium: data.medium,
      questionEn: data.questionEn,
      questionGu: data.questionGu,
      optionsJson: data.options ? JSON.stringify(data.options) : null,
      correctOption: data.correctOption,
      explanationEn: data.explanationEn,
      explanationGu: data.explanationGu,
      modelAnswerEn: data.modelAnswerEn,
      modelAnswerGu: data.modelAnswerGu,
      marks: data.marks,
      difficulty: data.difficulty,
      gsebSection: data.gsebSection,
      source: 'bulk_upload',
      isApproved: req.user.role === 'admin',
      approvedBy: req.user.role === 'admin' ? req.user.id : null,
    }));

    // Batch insert in chunks of 50
    const chunkSize = 50;
    let inserted = 0;
    for (let i = 0; i < inserts.length; i += chunkSize) {
      const chunk = inserts.slice(i, i + chunkSize);
      await db.insert(questions).values(chunk);
      inserted += chunk.length;
    }

    res.status(201).json({
      message: `${inserted} questions created successfully`,
      count: inserted,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PATCH /api/admin/questions/:id
 * @desc Update a question
 */
router.patch('/questions/:id', authenticate, requireTeacherOrAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = updateQuestionSchema.parse(req.body);

    const updateData = {
      ...data,
      optionsJson: data.options ? JSON.stringify(data.options) : undefined,
    };
    delete updateData.options;

    await db.update(questions)
      .set(updateData)
      .where(eq(questions.id, id));

    res.json({ message: 'Question updated successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route DELETE /api/admin/questions/:id
 * @desc Delete a question
 */
router.delete('/questions/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;

    await db.delete(questions).where(eq(questions.id, id));

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PATCH /api/admin/questions/:id/approve
 * @desc Approve a question
 */
router.patch('/questions/:id/approve', authenticate, requireTeacherOrAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;

    await db.update(questions)
      .set({
        isApproved: true,
        approvedBy: req.user.id,
      })
      .where(eq(questions.id, id));

    res.json({ message: 'Question approved successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/admin/textbooks/upload
 * @desc Upload PDF to storage and extract questions via Gemini
 */
router.post('/textbooks/upload', authenticate, requireTeacherOrAdmin, upload.single('pdf'), async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('No PDF file uploaded', 400);

    const { subjectId, chapterId, unitId, medium, subjectName, chapterName } = req.body;
    if (!subjectId || !chapterId || !medium) {
      throw new AppError('subjectId, chapterId, and medium are required', 400);
    }

    // 1. Parse text from PDF
    const pdfData = await pdfParse(req.file.buffer);
    const pdfText = pdfData.text;

    // 2. Extract Questions using Gemini Service
    const extractedQuestions = await geminiService.extractQuestionsFromText(
      pdfText,
      subjectName || subjectId,
      chapterName || chapterId,
      medium
    );

    // 3. Save PDF to local /storage folder
    const uniqueKey = `textbooks/${subjectId}/${chapterId}/${require('crypto').randomUUID()}-${req.file.originalname}`;
    await storageService.save(uniqueKey, req.file.buffer);

    // 4. Batch insert the extracted questions to `questions` table
    const questionInserts = extractedQuestions.map(q => ({
      id: require('crypto').randomUUID(),
      subjectId,
      unitId: unitId || null,
      chapterId,
      type: q.type,
      medium,
      questionEn: q.questionEn,
      questionGu: q.questionGu || '', // Or add parallel if generated
      optionsJson: q.optionsJson,
      correctOption: q.correctOption,
      explanationEn: q.explanationEn,
      modelAnswerEn: q.modelAnswerEn,
      marks: q.marks,
      difficulty: q.difficulty || 'medium',
      gsebSection: q.gsebSection || 'A',
      source: 'ai_extracted',
      isApproved: false, // Must be approved by teacher manually
    }));

    if (questionInserts.length > 0) {
      await db.insert(questions).values(questionInserts);
    }

    res.status(201).json({
      message: 'Questions extracted and uploaded successfully',
      fileUrl: `/files/${uniqueKey}`,
      questionsExtracted: questionInserts.length
    });

  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/admin/past-papers
 * @desc Get all past papers
 */
router.get('/past-papers', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const allPapers = await db.query.pastPapers.findMany({
      orderBy: [desc(pastPapers.year)],
      with: { subject: true },
    });

    res.json({ pastPapers: allPapers });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/admin/past-papers
 * @desc Create a past paper
 */
router.post('/past-papers', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const data = createPastPaperSchema.parse(req.body);

    const paperId = require('crypto').randomUUID();
    await db.insert(pastPapers).values({
      id: paperId,
      subjectId: data.subjectId,
      year: data.year,
      medium: data.medium,
      questionIdsJson: JSON.stringify(data.questionIds),
      totalMarks: data.totalMarks,
      durationMinutes: data.durationMinutes,
      isPublished: false,
    });

    res.status(201).json({
      message: 'Past paper created successfully',
      paperId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PATCH /api/admin/past-papers/:id
 * @desc Update/publish a past paper
 */
router.patch('/past-papers/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;

    await db.update(pastPapers)
      .set({ isPublished })
      .where(eq(pastPapers.id, id));

    res.json({ message: 'Past paper updated successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/admin/notifications/broadcast
 * @desc Broadcast notification to all students
 */
router.post('/notifications/broadcast', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { title, body, type } = z.object({
      title: z.string().min(1),
      body: z.string().min(1),
      type: z.enum(['new_paper', 'reminder', 'new_questions', 'system']),
    }).parse(req.body);

    const notificationId = require('crypto').randomUUID();
    await db.insert(notifications).values({
      id: notificationId,
      studentId: null, // Broadcast
      type,
      title,
      body,
    });

    res.json({ message: 'Notification broadcasted successfully' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/admin/analytics
 * @desc Get platform analytics
 */
router.get('/analytics', authenticate, requireAdmin, async (req, res, next) => {
  try {
    // Daily active users (last 7 days)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      last7Days.push(date.toISOString().split('T')[0]);
    }

    // Get attempts per day
    const dailyAttempts = await Promise.all(
      last7Days.map(async (date) => {
        const count = await db.select({ count: sql`COUNT(*)` })
          .from(sql`exam_attempts`)
          .where(sql`DATE(started_at) = ${date}`);
        return { date, attempts: count[0].count };
      })
    );

    // Subject-wise question distribution
    const subjectDistribution = await db
      .select({
        subjectId: questions.subjectId,
        count: sql`COUNT(*)`,
      })
      .from(questions)
      .groupBy(questions.subjectId);

    // Chatbot usage
    const chatbotStats = await db
      .select({
        totalSessions: sql`COUNT(*)`,
        totalMessages: sql`SUM(${chatbotSessions.messageCount})`,
      })
      .from(chatbotSessions);

    res.json({
      dailyAttempts,
      subjectDistribution,
      chatbotStats: chatbotStats[0],
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
