const express = require('express');
const { z } = require('zod');
const { db } = require('../db');
const { bookmarks, questions } = require('../db/schema');
const { eq, and } = require('drizzle-orm');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/error.middleware');

const router = express.Router();

/**
 * @route GET /api/bookmarks
 * @desc Get all bookmarks for current user
 */
router.get('/', authenticate, async (req, res, next) => {
  try {
    const studentId = req.user.id;

    const userBookmarks = await db.query.bookmarks.findMany({
      where: eq(bookmarks.studentId, studentId),
      with: {
        question: {
          with: {
            subject: true,
            chapter: true,
          },
        },
      },
      orderBy: (bookmarks, { desc }) => [desc(bookmarks.createdAt)],
    });

    res.json({ 
      bookmarks: userBookmarks.map(b => ({
        id: b.id,
        createdAt: b.createdAt,
        question: {
          id: b.question.id,
          type: b.question.type,
          questionEn: b.question.questionEn,
          questionGu: b.question.questionGu,
          marks: b.question.marks,
          subject: b.question.subject,
          chapter: b.question.chapter,
        },
      }))
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route POST /api/bookmarks
 * @desc Add a bookmark
 */
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { questionId } = z.object({
      questionId: z.string().uuid(),
    }).parse(req.body);

    const studentId = req.user.id;

    // Check if question exists
    const question = await db.query.questions.findFirst({
      where: eq(questions.id, questionId),
    });

    if (!question) {
      throw new AppError('Question not found', 404);
    }

    // Check if already bookmarked
    const existing = await db.query.bookmarks.findFirst({
      where: and(
        eq(bookmarks.studentId, studentId),
        eq(bookmarks.questionId, questionId)
      ),
    });

    if (existing) {
      throw new AppError('Question already bookmarked', 409);
    }

    // Create bookmark
    const bookmarkId = require('crypto').randomUUID();
    await db.insert(bookmarks).values({
      id: bookmarkId,
      studentId,
      questionId,
    });

    res.status(201).json({
      message: 'Question bookmarked',
      bookmarkId,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route DELETE /api/bookmarks/:questionId
 * @desc Remove a bookmark
 */
router.delete('/:questionId', authenticate, async (req, res, next) => {
  try {
    const { questionId } = req.params;
    const studentId = req.user.id;

    const bookmark = await db.query.bookmarks.findFirst({
      where: and(
        eq(bookmarks.studentId, studentId),
        eq(bookmarks.questionId, questionId)
      ),
    });

    if (!bookmark) {
      throw new AppError('Bookmark not found', 404);
    }

    await db.delete(bookmarks).where(eq(bookmarks.id, bookmark.id));

    res.json({ message: 'Bookmark removed' });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/bookmarks/check/:questionId
 * @desc Check if a question is bookmarked
 */
router.get('/check/:questionId', authenticate, async (req, res, next) => {
  try {
    const { questionId } = req.params;
    const studentId = req.user.id;

    const bookmark = await db.query.bookmarks.findFirst({
      where: and(
        eq(bookmarks.studentId, studentId),
        eq(bookmarks.questionId, questionId)
      ),
    });

    res.json({ isBookmarked: !!bookmark });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
