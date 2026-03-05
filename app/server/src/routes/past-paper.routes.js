const express = require('express');
const { db } = require('../db');
const { pastPapers, subjects } = require('../db/schema');
const { eq, and, inArray } = require('drizzle-orm');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/error.middleware');
const storageService = require('../services/storage.service');

const router = express.Router();

/**
 * @route GET /api/past-papers
 * @desc List all published past papers for the student's stream
 */
router.get('/', authenticate, async (req, res, next) => {
    try {
        const studentStream = req.user.stream;

        // Get subjects for the student's stream
        const streamSubjects = await db.query.subjects.findMany({
            where: eq(subjects.stream, studentStream),
        });

        const subjectIds = streamSubjects.map(s => s.id);

        if (subjectIds.length === 0) {
            return res.json({ pastPapers: [] });
        }

        // Get published past papers for those subjects
        const papers = await db.query.pastPapers.findMany({
            where: and(
                eq(pastPapers.isPublished, true),
                inArray(pastPapers.subjectId, subjectIds)
            ),
            with: { subject: true },
        });

        res.json({
            pastPapers: papers.map(p => ({
                id: p.id,
                subjectId: p.subjectId,
                year: p.year,
                medium: p.medium,
                totalMarks: p.totalMarks,
                durationMinutes: p.durationMinutes,
                subject: p.subject ? {
                    id: p.subject.id,
                    nameEn: p.subject.nameEn,
                    nameGu: p.subject.nameGu,
                    stream: p.subject.stream,
                } : null,
            })),
        });
    } catch (error) {
        next(error);
    }
});

/**
 * @route GET /api/past-papers/:id
 * @desc Get a specific past paper with file URLs
 */
router.get('/:id', authenticate, async (req, res, next) => {
    try {
        const { id } = req.params;

        const paper = await db.query.pastPapers.findFirst({
            where: eq(pastPapers.id, id),
            with: { subject: true },
        });

        if (!paper) {
            throw new AppError('Past paper not found', 404);
        }

        if (!paper.isPublished) {
            throw new AppError('Past paper is not published', 403);
        }

        // Generate URLs for PDF files using StorageService
        let pdfUrl = null;
        let answerKeyUrl = null;

        if (paper.pdfStoragePath) {
            pdfUrl = await storageService.getSignedUrl(paper.pdfStoragePath);

            // Try to get answer key URL (convention: replace original.pdf with answer-key.pdf)
            const answerKeyPath = paper.pdfStoragePath.replace('original.pdf', 'answer-key.pdf');
            const answerKeyExists = await storageService.exists(answerKeyPath);
            if (answerKeyExists) {
                answerKeyUrl = await storageService.getSignedUrl(answerKeyPath);
            }
        }

        res.json({
            id: paper.id,
            subjectId: paper.subjectId,
            year: paper.year,
            medium: paper.medium,
            totalMarks: paper.totalMarks,
            durationMinutes: paper.durationMinutes,
            questionIdsJson: paper.questionIdsJson,
            pdfUrl,
            answerKeyUrl,
            subject: paper.subject ? {
                id: paper.subject.id,
                nameEn: paper.subject.nameEn,
                nameGu: paper.subject.nameGu,
                stream: paper.subject.stream,
            } : null,
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
