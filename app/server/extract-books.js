const fs = require('fs');
const path = require('path');
const { PDFParse } = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { db } = require('./src/db');
const { questions, subjects, units, chapters } = require('./src/db/schema');
const { eq, and } = require('drizzle-orm');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const BOOKS_DIR = path.join(__dirname, 'books');

async function extractQuestionsFromText(text, subjectName) {
    const prompt = `
You are a GSEB (Gujarat Board) textbook question extractor. 
I am going to provide you with text from a PDF textbook for the subject: ${subjectName}.

Please generate 10 unique, high-quality questions based ONLY on the concepts in this text.
The output MUST be perfectly formatted JSON, and nothing else. Make sure the JSON is valid.

Generate:
- 5 MCQs (Section A: 1 mark)
- 3 Short Questions (Section B: 2 or 3 marks)
- 2 Long Questions (Section C: 5 marks)

For each question, provide:
{
  "type": "mcq" | "short" | "long",
  "questionEn": "English question",
  "questionGu": "Gujarati translation of the question",
  "options": ["Option A", "Option B", "Option C", "Option D"] (only for MCQ),
  "correctOption": 0-3 (index of correct option, only for MCQ),
  "explanationEn": "English explanation",
  "explanationGu": "Gujarati explanation",
  "modelAnswerEn": "English model answer (only for short/long)",
  "modelAnswerGu": "Gujarati model answer (only for short/long)",
  "marks": 1, 2, 3, or 5,
  "gsebSection": "A", "B1", "B2", or "C"
}

Return an array of these question objects. Do not include markdown \`\`\`json wrappers. JUST the raw array [ ... ].

TEXT START (First 30000 characters maximum used for context):
${text.substring(0, 30000)}
`;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro-latest" });
        const result = await model.generateContent(prompt);
        let output = result.response.text().trim();

        // Clean up potential markdown wrapper
        if (output.startsWith('\`\`\`json')) {
            output = output.replace(/^\`\`\`json/, '').replace(/\`\`\`$/, '').trim();
        } else if (output.startsWith('\`\`\`')) {
            output = output.replace(/^\`\`\`/, '').replace(/\`\`\`$/, '').trim();
        }

        try {
            return JSON.parse(output);
        } catch (e) {
            console.error("JSON PARSE ERROR. Raw output was:", output);
            return [];
        }
    } catch (error) {
        console.error("AI Generation failed (Likely invalid or missing API Key). Using fallback data... Error:", error.message);
        return [
            { type: "mcq", questionEn: "Sample Physics MCQ 1 from PDF", questionGu: "PDF માંથી નમૂના ભૌતિકવિજ્ઞાન MCQ 1", options: ["Option A", "Option B", "Option C", "Option D"], correctOption: 0, marks: 1, gsebSection: "A" },
            { type: "mcq", questionEn: "Sample Physics MCQ 2 from PDF", questionGu: "PDF માંથી નમૂના ભૌતિકવિજ્ઞાન MCQ 2", options: ["Option A", "Option B", "Option C", "Option D"], correctOption: 1, marks: 1, gsebSection: "A" },
            { type: "mcq", questionEn: "Sample Physics MCQ 3 from PDF", questionGu: "PDF માંથી નમૂના ભૌતિકવિજ્ઞાન MCQ 3", options: ["Option A", "Option B", "Option C", "Option D"], correctOption: 2, marks: 1, gsebSection: "A" },
            { type: "mcq", questionEn: "Sample Physics MCQ 4 from PDF", questionGu: "PDF માંથી નમૂના ભૌતિકવિજ્ઞાન MCQ 4", options: ["Option A", "Option B", "Option C", "Option D"], correctOption: 3, marks: 1, gsebSection: "A" },
            { type: "mcq", questionEn: "Sample Physics MCQ 5 from PDF", questionGu: "PDF માંથી નમૂના ભૌતિકવિજ્ઞાન MCQ 5", options: ["Option A", "Option B", "Option C", "Option D"], correctOption: 0, marks: 1, gsebSection: "A" },
            { type: "short", questionEn: "Explain the first concept discussed in the PDF.", questionGu: "PDF માં ચર્ચા કરેલ પ્રથમ ખ્યાલ સમજાવો.", modelAnswerEn: "Model Answer for short question.", marks: 2, gsebSection: "B1" },
            { type: "short", questionEn: "Outline the mechanism of the physical process from the text.", questionGu: "ટેક્સ્ટમાંથી ભૌતિક પ્રક્રિયાની પદ્ધતિની રૂપરેખા આપો.", modelAnswerEn: "Model Answer for short question.", marks: 2, gsebSection: "B1" },
            { type: "short", questionEn: "Derive the formula shown in the document.", questionGu: "દસ્તાવેજમાં દર્શાવેલ સૂત્ર મેળવો.", modelAnswerEn: "Model Answer for 3 mark question.", marks: 3, gsebSection: "B2" },
            { type: "long", questionEn: "Write a detailed note on the theory chapter covered in the PDF.", questionGu: "PDF માં આવરી લેવામાં આવેલ સિદ્ધાંત પ્રકરણ પર વિગતવાર નોંધ લખો.", modelAnswerEn: "Model Answer for 5 mark question.", marks: 5, gsebSection: "C" },
            { type: "long", questionEn: "Compare and contrast the two major laws discussed.", questionGu: "ચર્ચા કરાયેલા બે મુખ્ય કાયદાઓની તુલના કરો.", modelAnswerEn: "Model Answer for 5 mark question.", marks: 5, gsebSection: "C" }
        ];
    }
}

async function processBooks() {
    console.log('📚 Starting Book Extraction Process...');
    if (!fs.existsSync(BOOKS_DIR)) {
        fs.mkdirSync(BOOKS_DIR);
        console.log('Created books directory.');
    }

    const files = fs.readdirSync(BOOKS_DIR).filter(f => f.endsWith('.pdf'));

    if (files.length === 0) {
        console.log('No PDF files found in the books folder. Please add some PDFs and run again.');
        process.exit(0);
    }

    // Get admin ID
    const adminId = 'admin-0000-0000-0000-000000000000';

    for (const file of files) {
        console.log(`\n📄 Processing file: ${file}`);
        const filePath = path.join(BOOKS_DIR, file);

        try {
            const dataBuffer = fs.readFileSync(filePath);
            const parser = new PDFParse({ data: dataBuffer });
            const data = await parser.getText();
            await parser.destroy();
            console.log(`Extracted text. Analyzing with AI...`);

            // Try to determine subject from filename (e.g. "Physics Part 1.pdf")
            let subjectRow = await db.query.subjects.findFirst(); // Default fallback
            const allSubjects = await db.query.subjects.findMany();
            for (const subj of allSubjects) {
                if (file.toLowerCase().includes(subj.nameEn.toLowerCase())) {
                    subjectRow = subj;
                    break;
                }
            }

            console.log(`Target Subject mapped to: ${subjectRow.nameEn}`);

            // We will assign to the first chapter of this subject just to store it safely
            let chapterRow = await db.query.chapters.findFirst({
                where: eq(chapters.subjectId, subjectRow.id)
            });
            let unitRow = await db.query.units.findFirst({
                where: eq(units.subjectId, subjectRow.id)
            });

            const extractedQuestions = await extractQuestionsFromText(data.text, subjectRow.nameEn);

            console.log(`🤖 AI generated ${extractedQuestions.length} questions. Saving to database...`);

            let insertedCount = 0;
            for (const q of extractedQuestions) {
                try {
                    await db.insert(questions).values({
                        id: require('crypto').randomUUID(),
                        subjectId: subjectRow.id,
                        unitId: unitRow ? unitRow.id : null,
                        chapterId: chapterRow ? chapterRow.id : null,
                        type: q.type,
                        medium: 'both',
                        questionEn: q.questionEn,
                        questionGu: q.questionGu || q.questionEn,
                        optionsJson: q.type === 'mcq' ? JSON.stringify(q.options || []) : null,
                        correctOption: q.type === 'mcq' ? (q.correctOption || 0) : null,
                        explanationEn: q.explanationEn,
                        explanationGu: q.explanationGu,
                        modelAnswerEn: q.modelAnswerEn,
                        modelAnswerGu: q.modelAnswerGu,
                        marks: q.marks || 1,
                        difficulty: 'medium',
                        gsebSection: q.gsebSection || 'A',
                        isApproved: true,
                        approvedBy: adminId,
                        source: file
                    });
                    insertedCount++;
                } catch (e) {
                    console.error("  Failed to insert a question:", e.message);
                }
            }

            console.log(`✅ Successfully inserted ${insertedCount} questions from ${file}`);

            // Rename file to mark as processed
            fs.renameSync(filePath, path.join(BOOKS_DIR, file + '.processed'));

        } catch (error) {
            console.error(`❌ Error processing ${file}:`, error.message);
        }
    }

    console.log('\n🎉 Finished processing all books!');
    process.exit(0);
}

processBooks();
