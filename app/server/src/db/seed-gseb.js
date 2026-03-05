const { db } = require('./index');
const { students, subjects, units, chapters, questions } = require('./schema');
const { eq, and } = require('drizzle-orm');

async function seed() {
    console.log('Starting official GSEB syllabus seed...');

    // Admin ID for questions
    const adminId = 'admin-0000-0000-0000-000000000000';

    const gsebData = [
        {
            nameEn: 'Physics',
            nameGu: 'ભૌતિકવિજ્ઞાન',
            stream: 'science',
            units: [
                {
                    nameEn: 'Part 1',
                    nameGu: 'ભાગ 1',
                    chapters: [
                        { nameEn: 'Electric Charges and Fields', nameGu: 'વિદ્યુતભારો અને ક્ષેત્રો' },
                        { nameEn: 'Electrostatic Potential and Capacitance', nameGu: 'સ્થિતવિદ્યુતસ્થિતિમાન અને કેપેસિટન્સ' },
                        { nameEn: 'Current Electricity', nameGu: 'પ્રવાહ વિદ્યુત' },
                        { nameEn: 'Moving Charges and Magnetism', nameGu: 'ગતિમાન વિદ્યુતભારો અને ચુંબકત્વ' },
                        { nameEn: 'Magnetism and Matter', nameGu: 'ચુંબકત્વ અને દ્રવ્ય' },
                        { nameEn: 'Electromagnetic Induction', nameGu: 'વિદ્યુતચુંબકીય પ્રેરણ' },
                        { nameEn: 'Alternating Current', nameGu: 'પ્રત્યાવર્તી પ્રવાહ' },
                        { nameEn: 'Electromagnetic Waves', nameGu: 'વિદ્યુતચુંબકીય તરંગો' },
                    ]
                },
                {
                    nameEn: 'Part 2',
                    nameGu: 'ભાગ 2',
                    chapters: [
                        { nameEn: 'Ray Optics and Optical Instruments', nameGu: 'કિરણ પ્રકાશશાસ્ત્ર અને પ્રકાશીય ઉપકરણો' },
                        { nameEn: 'Wave Optics', nameGu: 'તરંગ પ્રકાશશાસ્ત્ર' },
                        { nameEn: 'Dual Nature of Radiation and Matter', nameGu: 'વિકિરણ અને દ્રવ્યનો દ્વૈત સ્વભાવ' },
                        { nameEn: 'Atoms', nameGu: 'પરમાણુઓ' },
                        { nameEn: 'Nuclei', nameGu: 'ન્યુક્લિયસ' },
                        { nameEn: 'Semiconductor Electronics', nameGu: 'સેમિકન્ડક્ટર ઇલેક્ટ્રોનિક્સ' }
                    ]
                }
            ]
        },
        {
            nameEn: 'Chemistry',
            nameGu: 'રસાયણવિજ્ઞાન',
            stream: 'science',
            units: [
                {
                    nameEn: 'Part 1',
                    nameGu: 'ભાગ 1',
                    chapters: [
                        { nameEn: 'Solutions', nameGu: 'દ્રાવણો' },
                        { nameEn: 'Electrochemistry', nameGu: 'વિદ્યુતરસાયણ' },
                        { nameEn: 'Chemical Kinetics', nameGu: 'રાસાયણિક ગતિકી' },
                        { nameEn: 'd and f Block Elements', nameGu: 'd અને f વિભાગનાં તત્વો' },
                        { nameEn: 'Coordination Compounds', nameGu: 'સહસંયોજક સંયોજનો' },
                    ]
                },
                {
                    nameEn: 'Part 2',
                    nameGu: 'ભાગ 2',
                    chapters: [
                        { nameEn: 'Haloalkanes and Haloarenes', nameGu: 'હેલોઆલ્કેન અને હેલોએરિન સંયોજનો' },
                        { nameEn: 'Alcohols, Phenols and Ethers', nameGu: 'આલ્કોહોલ, ફિનોલ અને ઇથર સંયોજનો' },
                        { nameEn: 'Aldehydes, Ketones and Carboxylic Acids', nameGu: 'આલ્ડિહાઇડ, કિટોન અને કાર્બોક્સિલિક એસિડ સંયોજનો' },
                        { nameEn: 'Amines', nameGu: 'એમાઇન સંયોજનો' },
                        { nameEn: 'Biomolecules', nameGu: 'જૈવિક અણુઓ' }
                    ]
                }
            ]
        },
        {
            nameEn: 'Mathematics',
            nameGu: 'ગણિત',
            stream: 'science_a',
            units: [
                {
                    nameEn: 'Part 1',
                    nameGu: 'ભાગ 1',
                    chapters: [
                        { nameEn: 'Relations and Functions', nameGu: 'સંબંધ અને વિધેય' },
                        { nameEn: 'Inverse Trigonometric Functions', nameGu: 'ત્રિકોણમિતીય પ્રતિવિધેયો' },
                        { nameEn: 'Matrices', nameGu: 'શ્રેણિક' },
                        { nameEn: 'Determinants', nameGu: 'નિશ્ચાયક' },
                        { nameEn: 'Continuity and Differentiability', nameGu: 'સાતત્ય અને વિકલનીયતા' },
                        { nameEn: 'Applications of Derivatives', nameGu: 'વિકલિતના ઉપયોગો' },
                    ]
                },
                {
                    nameEn: 'Part 2',
                    nameGu: 'ભાગ 2',
                    chapters: [
                        { nameEn: 'Integrals', nameGu: 'સંકલન' },
                        { nameEn: 'Applications of Integrals', nameGu: 'સંકલનના ઉપયોગો' },
                        { nameEn: 'Differential Equations', nameGu: 'વિકલ સમીકરણો' },
                        { nameEn: 'Vector Algebra', nameGu: 'સદિશ બીજગણિત' },
                        { nameEn: 'Three Dimensional Geometry', nameGu: 'ત્રિપરિમાણીય ભૂમિતિ' },
                        { nameEn: 'Linear Programming', nameGu: 'સુરેખ આયોજન' },
                        { nameEn: 'Probability', nameGu: 'સંભાવના' }
                    ]
                }
            ]
        },
        {
            nameEn: 'Biology',
            nameGu: 'જીવવિજ્ઞાન',
            stream: 'science_b',
            units: [
                {
                    nameEn: 'Syllabus',
                    nameGu: 'અભ્યાસક્રમ',
                    chapters: [
                        { nameEn: 'Sexual Reproduction in Flowering Plants', nameGu: 'સપુષ્પ વનસ્પતિઓમાં લિંગી પ્રજનન' },
                        { nameEn: 'Human Reproduction', nameGu: 'માનવ પ્રજનન' },
                        { nameEn: 'Reproductive Health', nameGu: 'પ્રજનન સ્વાસ્થ્ય' },
                        { nameEn: 'Principles of Inheritance and Variation', nameGu: 'આનુવંશિકતા અને ભિન્નતાના સિદ્ધાંતો' },
                        { nameEn: 'Molecular Basis of Inheritance', nameGu: 'આનુવંશિકતાનો આણ્વિય આધાર' },
                        { nameEn: 'Evolution', nameGu: 'ઉદ્વિકાસ' },
                        { nameEn: 'Human Health and Disease', nameGu: 'માનવ સ્વાસ્થ્ય અને રોગો' },
                        { nameEn: 'Microbes in Human Welfare', nameGu: 'માનવ કલ્યાણમાં સૂક્ષ્મજીવો' },
                        { nameEn: 'Biotechnology: Principles and Processes', nameGu: 'બાયોટેકનોલોજી: સિદ્ધાંતો અને પ્રક્રિયાઓ' },
                        { nameEn: 'Biotechnology and its Applications', nameGu: 'બાયોટેકનોલોજી અને તેના ઉપયોગો' },
                        { nameEn: 'Organisms and Populations', nameGu: 'સજીવો અને વસ્તી' },
                        { nameEn: 'Ecosystem', nameGu: 'નિવસનતંત્ર' },
                        { nameEn: 'Biodiversity and Conservation', nameGu: 'જૈવવિવિધતા અને સંરક્ષણ' }
                    ]
                }
            ]
        },
        {
            nameEn: 'Accountancy',
            nameGu: 'નામાનાં મૂળતત્ત્વો',
            stream: 'commerce',
            units: [
                {
                    nameEn: 'Part 1',
                    nameGu: 'ભાગ 1',
                    chapters: [
                        { nameEn: 'Introduction to Partnership', nameGu: 'ભાગીદારી વિષયપ્રવેશ' },
                        { nameEn: 'Reconstruction of Partnership', nameGu: 'ભાગીદારીનું પુનર્ગઠન' },
                        { nameEn: 'Valuation of Goodwill', nameGu: 'પાઘડીનું મૂલ્યાંકન' },
                        { nameEn: 'Admission of a Partner', nameGu: 'ભાગીદારનો પ્રવેશ' },
                        { nameEn: 'Retirement/Death of a Partner', nameGu: 'ભાગીદારની નિવૃત્તિ/મૃત્યુ' },
                        { nameEn: 'Dissolution of Partnership Firm', nameGu: 'ભાગીદારી પેઢીનું વિસર્જન' }
                    ]
                },
                {
                    nameEn: 'Part 2',
                    nameGu: 'ભાગ 2',
                    chapters: [
                        { nameEn: 'Accounting for Share Capital', nameGu: 'શેરમૂડીના હિસાબો' },
                        { nameEn: 'Accounting for Debentures', nameGu: 'ડિબેન્ચરના હિસાબો' },
                        { nameEn: 'Company Final Accounts', nameGu: 'કંપનીના વાર્ષિક હિસાબો' },
                        { nameEn: 'Analysis of Financial Statements', nameGu: 'નાણાકીય પત્રકોનું વિશ્લેષણ' },
                        { nameEn: 'Accounting Ratios', nameGu: 'હિસાબી ગુણોત્તરો' },
                        { nameEn: 'Cash Flow Statement', nameGu: 'રોકડ પ્રવાહ પત્રક' }
                    ]
                }
            ]
        },
        {
            nameEn: 'Statistics',
            nameGu: 'આંકડાશાસ્ત્ર',
            stream: 'commerce',
            units: [
                {
                    nameEn: 'Part 1',
                    nameGu: 'ભાગ 1',
                    chapters: [
                        { nameEn: 'Index Number', nameGu: 'સૂચક આંક' },
                        { nameEn: 'Linear Correlation', nameGu: 'સુરેખ સહસંબંધ' },
                        { nameEn: 'Linear Regression', nameGu: 'સુરેખ નિયતસંબંધ' },
                        { nameEn: 'Time Series', nameGu: 'સામયિક શ્રેણી' }
                    ]
                },
                {
                    nameEn: 'Part 2',
                    nameGu: 'ભાગ 2',
                    chapters: [
                        { nameEn: 'Probability', nameGu: 'સંભાવના' },
                        { nameEn: 'Random Variable and Probability Distribution', nameGu: 'યાદચ્છિક ચલ અને સંભાવના વિતરણ' },
                        { nameEn: 'Normal Distribution', nameGu: 'પ્રામાણ્ય વિતરણ' },
                        { nameEn: 'Limit', nameGu: 'લક્ષ' },
                        { nameEn: 'Differentiation', nameGu: 'વિકલન' }
                    ]
                }
            ]
        }
    ];

    for (const subj of gsebData) {
        // 1. Check or Insert Subject
        let subjectRow = await db.query.subjects.findFirst({
            where: eq(subjects.nameEn, subj.nameEn)
        });

        if (!subjectRow) {
            const subjId = require('crypto').randomUUID();
            await db.insert(subjects).values({
                id: subjId,
                nameEn: subj.nameEn,
                nameGu: subj.nameGu,
                stream: subj.stream,
                unitCount: subj.units.length,
                chapterCount: subj.units.reduce((acc, unit) => acc + unit.chapters.length, 0),
            });
            subjectRow = { id: subjId, ...subj };
            console.log(`Created Subject: ${subj.nameEn}`);
        }

        // 2. Insert Units & Chapters
        let unitOrder = 1;
        let chapterTotalOrder = 1;

        for (const unit of subj.units) {
            let unitRow = await db.query.units.findFirst({
                where: and(
                    eq(units.subjectId, subjectRow.id),
                    eq(units.nameEn, unit.nameEn)
                )
            });

            if (!unitRow) {
                const unitId = require('crypto').randomUUID();
                await db.insert(units).values({
                    id: unitId,
                    subjectId: subjectRow.id,
                    nameEn: unit.nameEn,
                    nameGu: unit.nameGu,
                    orderIndex: unitOrder,
                });
                unitRow = { id: unitId, ...unit };
            }
            unitOrder++;

            for (const chapter of unit.chapters) {
                let chapterRow = await db.query.chapters.findFirst({
                    where: and(
                        eq(chapters.subjectId, subjectRow.id),
                        eq(chapters.nameEn, chapter.nameEn)
                    )
                });

                if (!chapterRow) {
                    const chapId = require('crypto').randomUUID();
                    await db.insert(chapters).values({
                        id: chapId,
                        subjectId: subjectRow.id,
                        unitId: unitRow.id,
                        nameEn: chapter.nameEn,
                        nameGu: chapter.nameGu,
                        orderIndex: chapterTotalOrder,
                        questionCount: 0
                    });
                    chapterRow = { id: chapId, nameEn: chapter.nameEn };
                    console.log(`  - Added Chapter: ${chapter.nameEn}`);
                }
                chapterTotalOrder++;

                // Add 50 MCQs
                for (let i = 1; i <= 50; i++) {
                    try {
                        await db.insert(questions).values({
                            id: require('crypto').randomUUID(),
                            subjectId: subjectRow.id,
                            unitId: unitRow.id,
                            chapterId: chapterRow.id,
                            type: 'mcq',
                            medium: 'both',
                            questionEn: `Official sample MCQ ${i} for ${chapter.nameEn} (GSEB Class 12)`,
                            questionGu: `${chapter.nameGu} માટે નમૂના MCQ પ્રશ્ન ${i}`,
                            optionsJson: JSON.stringify([
                                'Correct Answer Option',
                                'Distractor Option 1',
                                'Distractor Option 2',
                                'Distractor Option 3'
                            ]),
                            correctOption: 0,
                            explanationEn: 'Based on GSEB textbook textbook principles.',
                            explanationGu: 'ગુજરાત બોર્ડના પાઠયપુસ્તક સિદ્ધાંત પર આધારિત.',
                            marks: 1,
                            difficulty: i < 20 ? 'easy' : i < 40 ? 'medium' : 'hard',
                            gsebSection: 'A',
                            isApproved: true,
                            approvedBy: adminId,
                        });
                    } catch (e) { }
                }

                // Add 20 Short Questions (2 Marks) B1
                for (let i = 1; i <= 20; i++) {
                    try {
                        await db.insert(questions).values({
                            id: require('crypto').randomUUID(),
                            subjectId: subjectRow.id,
                            unitId: unitRow.id,
                            chapterId: chapterRow.id,
                            type: 'short',
                            medium: 'both',
                            questionEn: `Define / Explain the core concept of ${chapter.nameEn} (Part ${i})`,
                            questionGu: `${chapter.nameGu} ના મુખ્ય સિદ્ધાંતની વ્યાખ્યા કરો (ભાગ ${i})`,
                            modelAnswerEn: `This is the model answer according to the GSEB marking scheme. Valid points: 1) Point A 2) Point B. 1 mark per point.`,
                            modelAnswerGu: `ગુજરાત બોર્ડના માર્કિંગ સ્કીમ મુજબ નમૂના જવાબ. મુદ્દાઓ: 1) પ્રક્રિયા A 2) પ્રક્રિયા B.`,
                            marks: 2,
                            difficulty: 'medium',
                            gsebSection: 'B1',
                            isApproved: true,
                            approvedBy: adminId,
                        });
                    } catch (e) { }
                }

                // Add 15 Short Questions (3 Marks) B2
                for (let i = 1; i <= 15; i++) {
                    try {
                        await db.insert(questions).values({
                            id: require('crypto').randomUUID(),
                            subjectId: subjectRow.id,
                            unitId: unitRow.id,
                            chapterId: chapterRow.id,
                            type: 'short',
                            medium: 'both',
                            questionEn: `Derive the formula or elaborate on the mechanism in ${chapter.nameEn} (Part ${i})`,
                            questionGu: `${chapter.nameGu} માંની પદ્ધતિ સમજાવો અથવા સૂત્ર તારવો (ભાગ ${i})`,
                            modelAnswerEn: `Detailed 3-mark model answer. Needs: Introduction (1 mark), Body/Formula (1 mark), Conclusion/Unit (1 mark).`,
                            modelAnswerGu: `૩-ગુણ માટે વિગતવાર નમૂના જવાબ.`,
                            marks: 3,
                            difficulty: 'hard',
                            gsebSection: 'B2',
                            isApproved: true,
                            approvedBy: adminId,
                        });
                    } catch (e) { }
                }

                // Add 10 Long Questions (5 Marks) C
                for (let i = 1; i <= 10; i++) {
                    try {
                        await db.insert(questions).values({
                            id: require('crypto').randomUUID(),
                            subjectId: subjectRow.id,
                            unitId: unitRow.id,
                            chapterId: chapterRow.id,
                            type: 'long',
                            medium: 'both',
                            questionEn: `Discuss the entire theory for ${chapter.nameEn} with diagram (Part ${i})`,
                            questionGu: `${chapter.nameGu} માટે આકૃતિ સાથે સંપૂર્ણ સિદ્ધાંત ચર્ચો (ભાગ ${i})`,
                            modelAnswerEn: `5-mark extensive answer. Needs Diagram (1.5 marks), Principle (1.5 marks), Mathematical Derivation (2 marks).`,
                            modelAnswerGu: `૫-ગુણ માટે વિશાળ નમૂના જવાબ. આકૃતિના ગુણ અને સિદ્ધાંત.`,
                            marks: 5,
                            difficulty: 'hard',
                            gsebSection: 'C',
                            isApproved: true,
                            approvedBy: adminId,
                        });
                    } catch (e) { }
                }
            }
        }
    }

    console.log('Finished seeding official GSEB data and mock questions!');
    process.exit(0);
}

seed();
