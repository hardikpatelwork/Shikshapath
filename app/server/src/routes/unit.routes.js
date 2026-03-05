const express = require('express');
const { db } = require('../db');
const { chapters } = require('../db/schema');
const { eq } = require('drizzle-orm');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @route GET /api/units/:id/chapters
 * @desc Get chapters for a unit
 */
router.get('/:id/chapters', authenticate, async (req, res, next) => {
    try {
        const unitId = req.params.id;
        const unitChapters = await db.query.chapters.findMany({
            where: eq(chapters.unitId, unitId),
            orderBy: (chapters, { asc }) => [asc(chapters.orderIndex)],
        });
        res.json({ chapters: unitChapters });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
