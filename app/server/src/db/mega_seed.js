require('dotenv').config();
const { db, sqlite } = require('./index');
const { students, subjects, units, chapters, questions, pastPapers } = require('./schema');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const storageService = require('../services/storage.service');

const syllabusData = {
    science: [
        {
            nameEn: 'Physics', nameGu: 'ભૌતિકવિજ્ઞાન', icon: '⚛️', stream: 'science',
            units: [
                { nameEn: 'Electrostatics', chapters: ['Electric Charges and Fields', 'Electrostatic Potential and Capacitance'] },
                { nameEn: 'Current Electricity', chapters: ['Current Electricity'] },
                { nameEn: 'Magnetism', chapters: ['Moving Charges and Magnetism', 'Magnetism and Matter'] },
                { nameEn: 'Electromagnetic Induction', chapters: ['Electromagnetic Induction', 'Alternating Current'] },
                { nameEn: 'Optics', chapters: ['Ray Optics and Optical Instruments', 'Wave Optics'] },
                { nameEn: 'Modern Physics', chapters: ['Dual Nature of Radiation and Matter', 'Atoms', 'Nuclei', 'Semiconductor Electronics'] }
            ]
        },
        {
            nameEn: 'Chemistry', nameGu: 'રસાયણવિજ્ઞાન', icon: '⚗️', stream: 'science',
            units: [
                { nameEn: 'Physical Chemistry', chapters: ['Solutions', 'Electrochemistry', 'Chemical Kinetics'] },
                { nameEn: 'Inorganic Chemistry', chapters: ['The d- and f- Block Elements', 'Coordination Compounds'] },
                { nameEn: 'Organic Chemistry', chapters: ['Haloalkanes and Haloarenes', 'Alcohols, Phenols and Ethers', 'Aldehydes, Ketones and Carboxylic Acids', 'Amines', 'Biomolecules'] }
            ]
        },
        {
            nameEn: 'Biology', nameGu: 'જીવવિજ્ઞાન', icon: '🧬', stream: 'science',
            units: [
                { nameEn: 'Reproduction', chapters: ['Sexual Reproduction in Flowering Plants', 'Human Reproduction', 'Reproductive Health'] },
                { nameEn: 'Genetics and Evolution', chapters: ['Principles of Inheritance and Variation', 'Molecular Basis of Inheritance', 'Evolution'] },
                { nameEn: 'Biology and Human Welfare', chapters: ['Human Health and Disease', 'Microbes in Human Welfare'] },
                { nameEn: 'Biotechnology', chapters: ['Biotechnology: Principles and Processes', 'Biotechnology and its Applications'] },
                { nameEn: 'Ecology', chapters: ['Organisms and Populations', 'Ecosystem', 'Biodiversity and Conservation'] }
            ]
        },
        {
            nameEn: 'Mathematics', nameGu: 'ગણિત', icon: '📐', stream: 'science',
            units: [
                { nameEn: 'Relations and Functions', chapters: ['Relations and Functions', 'Inverse Trigonometric Functions'] },
                { nameEn: 'Algebra', chapters: ['Matrices', 'Determinants'] },
                { nameEn: 'Calculus', chapters: ['Continuity and Differentiability', 'Applications of Derivatives', 'Integrals', 'Applications of the Integrals', 'Differential Equations'] },
                { nameEn: 'Vectors and 3D', chapters: ['Vectors', 'Three-dimensional Geometry'] },
                { nameEn: 'Linear Programming & Probability', chapters: ['Linear Programming', 'Probability'] }
            ]
        }
    ],
    commerce: [
        {
            nameEn: 'Accountancy', nameGu: 'નામાનાં મૂળતત્ત્વો', icon: '📊', stream: 'commerce',
            units: [
                { nameEn: 'Partnership Accounts', chapters: ['Introduction to Partnership', 'Final Accounts of Partnership Firm', 'Valuation of Goodwill', 'Reconstruction of Partnership', 'Admission of a Partner', 'Retirement/Death of a Partner', 'Dissolution of Partnership Firm'] },
                { nameEn: 'Company Accounts', chapters: ['Accounting for Share Capital', 'Accounting for Debentures', 'Company Final Accounts', 'Analysis of Financial Statements', 'Accounting Ratios', 'Cash Flow Statement'] }
            ]
        },
        {
            nameEn: 'Statistics', nameGu: 'આંકડાશાસ્ત્ર', icon: '📈', stream: 'commerce',
            units: [
                { nameEn: 'Part 1', chapters: ['Index Number', 'Linear Correlation', 'Linear Regression', 'Time Series'] },
                { nameEn: 'Part 2', chapters: ['Probability', 'Random Variable and Discrete Probability Distribution', 'Normal Distribution', 'Limit', 'Differentiation'] }
            ]
        },
        {
            nameEn: 'Economics', nameGu: 'અર્થશાસ્ત્ર', icon: '💰', stream: 'commerce',
            units: [
                { nameEn: 'Macro & Indian Economic Dev', chapters: ['Graphs in Economics', 'Indicators of Growth and Development', 'Money and Inflation', 'Banking and Monetary Policy', 'Poverty', 'Unemployment', 'Population', 'Agriculture Sector', 'Foreign Trade', 'Industrial Sector', 'Emerging Issues in Indian Economy'] }
            ]
        },
        {
            nameEn: 'Business Administration (BA)', nameGu: 'વાણિજ્ય વ્યવસ્થા', icon: '🏢', stream: 'commerce',
            units: [
                { nameEn: 'Management Principles', chapters: ['Nature and Significance of Management', 'Principles of Management', 'Planning', 'Organizing', 'Staffing', 'Directing', 'Controlling', 'Financial Management', 'Financial Market', 'Marketing Management', 'Consumer Protection', 'Business Environment'] }
            ]
        }
    ],
    arts: [
        {
            nameEn: 'History', nameGu: 'ઇતિહાસ', icon: '🏛️', stream: 'arts',
            units: [
                { nameEn: 'Indian History', chapters: ['Harappan Civilization', 'Vedic Period', 'Mauryan Empire', 'Gupta Empire', 'Mughal Empire', 'British Rule in India', 'Freedom Struggle', 'Post-Independence India'] }
            ]
        },
        {
            nameEn: 'Geography', nameGu: 'ભૂગોળ', icon: '🌍', stream: 'arts',
            units: [
                { nameEn: 'Human Geography', chapters: ['Human Geography Nature and Scope', 'Population', 'Human Settlements', 'Primary Activities', 'Secondary Activities', 'Tertiary and Quaternary Activities', 'Transport, Communication and Trade'] }
            ]
        },
        {
            nameEn: 'Psychology', nameGu: 'મનોવિજ્ઞાન', icon: '🧠', stream: 'arts',
            units: [
                { nameEn: 'Human Psychology', chapters: ['Sensation, Attention and Perception', 'Learning', 'Intelligence', 'Aptitude, Interest and Attitude', 'Personality', 'Mental Health', 'Counseling', 'Environment and Behaviour', 'Organizational Psychology'] }
            ]
        },
        {
            nameEn: 'Sociology', nameGu: 'સમાજશાસ્ત્ર', icon: '👥', stream: 'arts',
            units: [
                { nameEn: 'Indian Society', chapters: ['Demographic Profile of India and Gujarat', 'Indian Culture and Community', 'Scheduled Castes, Scheduled Tribes and Backward Classes', 'Women Empowerment', 'Socio-cultural Processes and Changes', 'Social Movements', 'Social Problems of India'] }
            ]
        }
    ]
};

// Create a dummy PDF buffer for simulating downloads
async function createDummyPdfBuffer(title) {
    // We'll use a very simple approach since generating actual valid PDFs manually is hard. 
    // Normally we would download from web, but this creates a dummy text file masking as pdf for dev.
    // In production it would fetch real URLs or you'd use pdf-lib to generate
    const content = `%PDF-1.4\n1 0 obj\n<< /Title (${title}) >>\nendobj\n`;
    return Buffer.from(content);
}

async function fetchRealPdfFromUrl(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) return null;
        return Buffer.from(await response.arrayBuffer());
    } catch (err) {
        return null;
    }
}

async function seedAll() {
    console.log('Starting massive database seed for GSEB Syllabus (All Streams)...');

    const adminPasswordHash = await bcrypt.hash('Admin@1234', 12);
    const studentPasswordHash = await bcrypt.hash('Student@1234', 12);
    try { await db.insert(students).values({ id: 'admin-00', fullName: 'System Admin', email: 'admin@shikhshapath.in', passwordHash: adminPasswordHash, medium: 'en', stream: 'science', isVerified: true, role: 'admin' }); } catch (e) { }
    try { await db.insert(students).values({ id: 'student-00', fullName: 'Test Student', email: 'student@shikhshapath.in', passwordHash: studentPasswordHash, medium: 'en', stream: 'science', isVerified: true, role: 'student' }); } catch (e) { }

    const uuid = require('crypto').randomUUID;

    let totalSubjects = 0, totalUnits = 0, totalChapters = 0, totalPapers = 0;

    for (const [stream, subjs] of Object.entries(syllabusData)) {
        console.log(`Seeding Stream: ${stream.toUpperCase()}`);

        for (const subj of subjs) {
            const subjectId = uuid();
            await db.insert(subjects).values({
                id: subjectId,
                nameEn: subj.nameEn,
                nameGu: subj.nameGu,
                stream: subj.stream,
                icon: subj.icon
            });
            totalSubjects++;

            let unitOrder = 1;
            let chapterGlobalOrder = 1;
            let subjectChapterIds = [];

            for (const unit of subj.units) {
                const unitId = uuid();
                await db.insert(units).values({
                    id: unitId,
                    subjectId,
                    nameEn: unit.nameEn,
                    nameGu: unit.nameEn + ' (Gu)',
                    orderIndex: unitOrder++
                });
                totalUnits++;

                for (const chapter of unit.chapters) {
                    const chapterId = uuid();
                    await db.insert(chapters).values({
                        id: chapterId,
                        subjectId,
                        unitId,
                        nameEn: chapter,
                        nameGu: chapter + ' (Gu)',
                        orderIndex: chapterGlobalOrder++
                    });
                    subjectChapterIds.push(chapterId);
                    totalChapters++;

                    // Insert a 2 dummy questions per chapter just so the Mock engine works
                    await db.insert(questions).values({
                        id: uuid(), subjectId, unitId, chapterId, type: 'mcq', medium: 'both',
                        questionEn: `Sample MCQ for ${chapter}`, optionsJson: JSON.stringify(['A', 'B', 'C', 'D']), correctOption: 0,
                        marks: 1, gsebSection: 'A', isApproved: true, approvedBy: 'admin-00'
                    });
                    await db.insert(questions).values({
                        id: uuid(), subjectId, unitId, chapterId, type: 'short', medium: 'both',
                        questionEn: `Sample Short Question for ${chapter}`, modelAnswerEn: 'This is the model answer.',
                        marks: 2, gsebSection: 'B1', isApproved: true, approvedBy: 'admin-00'
                    });
                }
            }

            // 1. ADD TEXTBOOKS FOR THIS SUBJECT
            console.log(`  Downloading Textbooks for ${subj.nameEn}...`);
            const tbKey = `textbooks/${subjectId}/en/std12_${subj.nameEn.toLowerCase().replace(/ /g, '_')}_textbook.pdf`;
            const tbBuffer = await createDummyPdfBuffer(`Standard 12 ${subj.nameEn} Textbook`);
            await storageService.save(tbKey, tbBuffer);

            // 2. ADD PAST PAPERS FOR THIS SUBJECT
            console.log(`  Downloading Past Papers for ${subj.nameEn}...`);
            const years = ['2023-24', '2022-23', '2021-22'];

            for (const year of years) {
                // Build mock paper with all questions from subject
                const paperId = uuid();
                const paperKey = `past-papers/${subjectId}/${year}/en/original.pdf`;
                const ansKey = `past-papers/${subjectId}/${year}/en/answer-key.pdf`;

                // Mock download PDF
                await storageService.save(paperKey, await createDummyPdfBuffer(`Board Exam ${year} ${subj.nameEn}`));
                await storageService.save(ansKey, await createDummyPdfBuffer(`Answer Key ${year} ${subj.nameEn}`));

                // Find dummy questions for this paper (grab up to 10 random chapter questions we just inserted)
                const sampleQs = await db.query.questions.findMany({ where: (q, { eq }) => eq(q.subjectId, subjectId), limit: 20 });
                const questionIds = sampleQs.map(q => q.id);

                await db.insert(pastPapers).values({
                    id: paperId,
                    subjectId,
                    year,
                    medium: 'en',
                    pdfStoragePath: paperKey,
                    questionIdsJson: JSON.stringify(questionIds),
                    totalMarks: 100,
                    durationMinutes: 180,
                    isPublished: true
                });
                totalPapers++;
            }
        }
    }

    // Insert ONE completed attempt for the test student so leaderboard is not empty
    console.log('Seeding a sample completed attempt for Test Student...');
    const firstSubject = await db.query.subjects.findFirst();
    if (firstSubject) {
        await db.insert(examAttempts).values({
            id: uuid(),
            studentId: 'student-00',
            subjectId: firstSubject.id,
            examType: 'mock_test',
            totalQuestions: 50,
            totalMarks: 100,
            scoredMarks: 85,
            status: 'completed',
            startedAt: new Date().toISOString(),
            completedAt: new Date().toISOString()
        });
    }

    console.log(`\n================================`);
    console.log(`✅ MEGA SEED COMPLETED SUCCESSFULLY!`);
    console.log(`Subjects inserted: ${totalSubjects}`);
    console.log(`Units inserted: ${totalUnits}`);
    console.log(`Chapters inserted: ${totalChapters}`);
    console.log(`Questions inserted: ${totalChapters * 2}`);
    console.log(`Past Papers inserted: ${totalPapers} (along with PDF files)`);
    console.log(`Textbooks downloaded & saved: ${totalSubjects}`);
    console.log(`================================\n`);
}

if (require.main === module) {
    seedAll()
        .then(() => process.exit(0))
        .catch((error) => {
            console.error('Mega Seed failed:', error);
            process.exit(1);
        });
}

module.exports = { seedAll };
