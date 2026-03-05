const { db } = require('../db');
const { questions, chapters } = require('../db/schema');
const { eq, and, inArray, sql } = require('drizzle-orm');

/**
 * GSEB 2025-26 Subject-Specific Paper Structures (all = 100 marks, 3 hours)
 *
 * Section mapping:
 *   A  — MCQ           (1 mark each)
 *   B  — Very Short    (1 mark each)
 *   C  — Short Answer  (2 marks each)
 *   D  — Long Answer   (3 marks each)
 *   E  — Detailed/Very Long (4 or 5 marks each)
 */
const GSEB_STRUCTURES = {
    // Physics: A(16×1) + B(16×1) + C(12×2) + D(8×3) + E(5×4) = 100
    physics: {
        A: { gsebSection: 'A', type: 'mcq',        marks: 1, count: 16, total: 16 },
        B: { gsebSection: 'B', type: 'very_short', marks: 1, count: 16, total: 16 },
        C: { gsebSection: 'C', type: 'short',      marks: 2, count: 12, total: 24 },
        D: { gsebSection: 'D', type: 'long',       marks: 3, count:  8, total: 24 },
        E: { gsebSection: 'E', type: 'very_long',  marks: 4, count:  5, total: 20 },
    },
    // Chemistry: same structure as Physics
    chemistry: {
        A: { gsebSection: 'A', type: 'mcq',        marks: 1, count: 16, total: 16 },
        B: { gsebSection: 'B', type: 'very_short', marks: 1, count: 16, total: 16 },
        C: { gsebSection: 'C', type: 'short',      marks: 2, count: 12, total: 24 },
        D: { gsebSection: 'D', type: 'long',       marks: 3, count:  8, total: 24 },
        E: { gsebSection: 'E', type: 'very_long',  marks: 4, count:  5, total: 20 },
    },
    // Biology: A(16×1) + B(16×1) + C(16×2) + D(12×3) = 100
    biology: {
        A: { gsebSection: 'A', type: 'mcq',        marks: 1, count: 16, total: 16 },
        B: { gsebSection: 'B', type: 'very_short', marks: 1, count: 16, total: 16 },
        C: { gsebSection: 'C', type: 'short',      marks: 2, count: 16, total: 32 },
        D: { gsebSection: 'D', type: 'long',       marks: 3, count: 12, total: 36 },
    },
    // Mathematics: A(15×1) + B(15×1) + C(10×2) + D(10×3) + E(2×5) = 100
    mathematics: {
        A: { gsebSection: 'A', type: 'mcq',        marks: 1, count: 15, total: 15 },
        B: { gsebSection: 'B', type: 'very_short', marks: 1, count: 15, total: 15 },
        C: { gsebSection: 'C', type: 'short',      marks: 2, count: 10, total: 20 },
        D: { gsebSection: 'D', type: 'long',       marks: 3, count: 10, total: 30 },
        E: { gsebSection: 'E', type: 'very_long',  marks: 5, count:  2, total: 10 },
    },
};

// Fallback default structure (same as Physics)
const GSEB_STRUCTURE_DEFAULT = GSEB_STRUCTURES.physics;

/**
 * Resolve subject-specific GSEB structure from subject name/id
 */
function getSubjectStructure(subjectNameOrId) {
    if (!subjectNameOrId) return GSEB_STRUCTURE_DEFAULT;
    const key = subjectNameOrId.toLowerCase();
    if (key.includes('physics') || key.includes('phy') || key.includes('bhautik')) return GSEB_STRUCTURES.physics;
    if (key.includes('chem') || key.includes('rasayan')) return GSEB_STRUCTURES.chemistry;
    if (key.includes('bio') || key.includes('jeev')) return GSEB_STRUCTURES.biology;
    if (key.includes('math') || key.includes('ganit') || key.includes('maths')) return GSEB_STRUCTURES.mathematics;
    return GSEB_STRUCTURE_DEFAULT;
}

/**
 * Shuffle array using Fisher-Yates algorithm
 * @param {Array} array - Array to shuffle
 * @returns {Array} Shuffled array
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
 * Get questions for mock test scope
 * @param {string} scope - Scope: chapter, unit, or subject
 * @param {string} subjectId - Subject ID
 * @param {string} chapterId - Chapter ID (optional)
 * @param {string} unitId - Unit ID (optional)
 * @param {Array} chapterIds - Array of chapter IDs (optional)
 * @returns {Array} Questions array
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
 * Check if mock test can be generated for a given scope and subject
 */
async function checkFeasibility(scope, subjectId, chapterId, unitId, subjectName) {
    const allQuestions = await getQuestionsForScope(scope, subjectId, chapterId, unitId);
    const structure = getSubjectStructure(subjectName || subjectId);
    const sectionKeys = Object.keys(structure);

    // Count available questions per section
    const counts = {};
    const required = {};
    for (const sec of sectionKeys) {
        counts[sec] = allQuestions.filter(q => q.gsebSection === sec).length;
        required[sec] = structure[sec].count;
    }

    const canGenerateFull = sectionKeys.every(sec => counts[sec] >= required[sec]);
    const canGenerateMini = sectionKeys.every(sec => counts[sec] >= Math.ceil(required[sec] / 2));

    // Get chapter info if single chapter
    let chapterInfo = null;
    if (scope === 'chapter' && chapterId) {
        chapterInfo = await db.query.chapters.findFirst({
            where: eq(chapters.id, chapterId),
            with: { unit: true },
        });
    }

    // Check sibling chapters for borrowing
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

            const siblingCounts = {};
            for (const sec of sectionKeys) {
                siblingCounts[sec] = siblingQuestions.filter(q => q.gsebSection === sec).length;
            }

            canBorrowFromUnit = sectionKeys.every(sec =>
                counts[sec] + siblingCounts[sec] >= required[sec]
            );
        }
    }

    const totalMarks = sectionKeys.reduce((sum, sec) => sum + structure[sec].total, 0);

    return {
        scope,
        counts,
        required,
        totalMarks,
        canGenerateFull,
        canGenerateMini,
        canBorrowFromUnit,
        siblingChapters: siblingChapters.map(c => ({ id: c.id, nameEn: c.nameEn, nameGu: c.nameGu })),
        recommendedVariant: canGenerateFull ? 'full_100' : canGenerateMini ? 'mini' : null,
    };
}

/**
 * Generate mock test paper per GSEB 2025-26 subject-specific structure
 */
async function generatePaper(options) {
    const { scope, subjectId, chapterId, unitId, chapterIds, variant = 'full_100', subjectName } = options;

    const allQuestions = await getQuestionsForScope(scope, subjectId, chapterId, unitId, chapterIds);

    if (allQuestions.length === 0) {
        throw new Error('No questions available for this selection');
    }

    const baseStructure = getSubjectStructure(subjectName || subjectId);
    const scaleFactor = variant === 'mini' ? 0.5 : 1;
    const sectionKeys = Object.keys(baseStructure);

    // Build scaled structure
    const structure = {};
    for (const sec of sectionKeys) {
        structure[sec] = {
            ...baseStructure[sec],
            count: Math.ceil(baseStructure[sec].count * scaleFactor),
        };
    }

    // Pick questions per section
    const selectedQuestions = [];
    for (const sec of sectionKeys) {
        const pool = shuffleArray(allQuestions.filter(q => q.gsebSection === sec));
        const needed = structure[sec].count;
        if (pool.length < needed) {
            throw new Error(
                `Not enough Section ${sec} questions. Need ${needed}, have ${pool.length}`
            );
        }
        pool.slice(0, needed).forEach(q => selectedQuestions.push({ ...q, section: sec }));
    }

    const totalMarks = selectedQuestions.reduce((sum, q) => sum + (q.marks || 0), 0);
    const durationMinutes = variant === 'mini' ? 90 : 180;

    return {
        questions: selectedQuestions,
        totalQuestions: selectedQuestions.length,
        totalMarks,
        durationMinutes,
        structure,
        sectionKeys,
    };
}

module.exports = {
    GSEB_STRUCTURES,
    getSubjectStructure,
    shuffleArray,
    getQuestionsForScope,
    checkFeasibility,
    generatePaper,
};
