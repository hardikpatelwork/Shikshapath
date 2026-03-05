const express = require('express');
const { db } = require('../db');
const { questions } = require('../db/schema');
const { eq, and, count } = require('drizzle-orm');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @route GET /api/chapters/:id/question-counts
 * @desc Get question counts and mock test feasibility for a chapter
 */
router.get('/:id/question-counts', authenticate, async (req, res, next) => {
    try {
        const chapterId = req.params.id;
        const questionCounts = await db
            .select({
                type: questions.type,
                count: count(questions.id),
            })
            .from(questions)
            .where(and(
                eq(questions.chapterId, chapterId),
                eq(questions.isApproved, true)
            ))
            .groupBy(questions.type);

        const counts = { mcq: 0, short: 0, long: 0 };
        questionCounts.forEach(q => { counts[q.type] = q.count; });

        const feasibility = {
            canGenerateFullMock: counts.mcq >= 24 && counts.short >= 20 && counts.long >= 4,
            canGenerateMiniMock: counts.mcq >= 12 && counts.short >= 10 && counts.long >= 2,
            recommendedVariant: counts.mcq >= 24 && counts.short >= 20 && counts.long >= 4 ? 'full_100' : 'mini',
            counts,
        };

        res.json(feasibility);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
