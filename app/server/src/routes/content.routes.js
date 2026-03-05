const express = require('express');
const { db } = require('../db');
const { subjects, units, chapters } = require('../db/schema');
const { eq, and, sql } = require('drizzle-orm');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @route GET /api/subjects
 * @desc Get all subjects (filtered by user's stream)
 */
router.get('/', authenticate, async (req, res, next) => {
  try {
    const userStream = req.user.stream;

    // Build stream filter based on user's stream group
    // science_a (Maths group): sees science_a + science_ab subjects
    // science_b (Biology group): sees science_b + science_ab subjects
    // science_ab: sees science_a + science_b + science_ab
    let streamFilter;
    if (userStream === 'science_a') {
      streamFilter = sql`(${subjects.stream} = 'science_a' OR ${subjects.stream} = 'science_ab')`;
    } else if (userStream === 'science_b') {
      streamFilter = sql`(${subjects.stream} = 'science_b' OR ${subjects.stream} = 'science_ab')`;
    } else if (userStream === 'science_ab' || userStream === 'science') {
      streamFilter = sql`(${subjects.stream} IN ('science_a', 'science_b', 'science_ab'))`;
    } else {
      streamFilter = eq(subjects.stream, userStream);
    }

    const allSubjects = await db.query.subjects.findMany({
      where: and(
        streamFilter,
        eq(subjects.isActive, true)
      ),
      orderBy: (subjects, { asc }) => [asc(subjects.nameEn)],
    });

    res.json({ subjects: allSubjects });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/subjects/:id/units
 * @desc Get units for a subject
 */
router.get('/:id/units', authenticate, async (req, res, next) => {
  try {
    const subjectId = req.params.id;

    const subjectUnits = await db.query.units.findMany({
      where: eq(units.subjectId, subjectId),
      orderBy: (units, { asc }) => [asc(units.orderIndex)],
    });

    res.json({ units: subjectUnits });
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/subjects/:id/chapters
 * @desc Get all chapters for a subject (flat list)
 */
router.get('/:id/chapters', authenticate, async (req, res, next) => {
  try {
    const subjectId = req.params.id;

    const subjectChapters = await db.query.chapters.findMany({
      where: eq(chapters.subjectId, subjectId),
      with: {
        unit: true,
      },
      orderBy: (chapters, { asc }) => [asc(chapters.orderIndex)],
    });

    res.json({ chapters: subjectChapters });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
