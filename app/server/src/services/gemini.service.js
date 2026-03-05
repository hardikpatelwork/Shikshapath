const { GoogleGenerativeAI } = require("@google/generative-ai");

// Access your API key (see "Set up your API key" above)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "dummy-key");

class GeminiService {
    async extractQuestionsFromText(text, subject, chapter, medium) {
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.startsWith("AIza")) {
            console.warn("Using dummy Gemini API key, returning mock extracted questions.");
            return [
                { type: "mcq",        gsebSection: "A", questionEn: "Sample MCQ question?",        optionsJson: JSON.stringify(["Option A", "Option B", "Option C", "Option D"]), correctOption: 0, explanationEn: "Sample explanation", marks: 1, difficulty: "easy"   },
                { type: "very_short", gsebSection: "B", questionEn: "Define sample term.",          modelAnswerEn: "Sample one-line answer.", marks: 1, difficulty: "easy"   },
                { type: "short",      gsebSection: "C", questionEn: "Explain sample concept.",      modelAnswerEn: "Sample short answer in 3-4 lines.", marks: 2, difficulty: "medium" },
                { type: "long",       gsebSection: "D", questionEn: "Describe sample topic.",       modelAnswerEn: "Sample long answer in 6-8 lines.", marks: 3, difficulty: "medium" },
                { type: "very_long",  gsebSection: "E", questionEn: "Derive/elaborate sample law.", modelAnswerEn: "Sample elaborate answer with steps.", marks: 4, difficulty: "hard"   },
            ];
        }

        try {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro", generationConfig: { responseMimeType: "application/json" } });

            const prompt = `
You are an expert GSEB (Gujarat Secondary and Higher Secondary Education Board) Class 12 teacher.

Extract exam questions from the following textbook chapter text for:
- Subject: ${subject}
- Chapter: ${chapter}
- Medium: ${medium}

Generate a DIVERSE mix of question types following the GSEB 2025-26 paper pattern:
- Section A  → type: "mcq"        → 1 mark  (Multiple Choice, 4 options)
- Section B  → type: "very_short" → 1 mark  (One-liner answer, definition, fill-in)
- Section C  → type: "short"      → 2 marks (Short answer, 3-4 lines)
- Section D  → type: "long"       → 3 marks (Detailed answer, 6-8 lines)
- Section E  → type: "very_long"  → 4 marks (Elaborate answer with diagram/derivation)

Return a JSON array of question objects with this EXACT schema:
[
  {
    "type": "mcq",
    "gsebSection": "A",
    "questionEn": "Full question text in English",
    "questionGu": "Full question text in Gujarati (if medium is gu or both)",
    "optionsJson": "[\"Option A\", \"Option B\", \"Option C\", \"Option D\"]",
    "correctOption": 0,
    "explanationEn": "Step-by-step solution explanation",
    "marks": 1,
    "difficulty": "medium"
  },
  {
    "type": "very_short",
    "gsebSection": "B",
    "questionEn": "Define ...",
    "questionGu": "...",
    "modelAnswerEn": "Concise one-line answer",
    "marks": 1,
    "difficulty": "easy"
  },
  {
    "type": "short",
    "gsebSection": "C",
    "questionEn": "Explain ...",
    "questionGu": "...",
    "modelAnswerEn": "3-4 line model answer",
    "marks": 2,
    "difficulty": "medium"
  },
  {
    "type": "long",
    "gsebSection": "D",
    "questionEn": "Derive / Describe ...",
    "questionGu": "...",
    "modelAnswerEn": "Detailed 6-8 line model answer",
    "marks": 3,
    "difficulty": "hard"
  },
  {
    "type": "very_long",
    "gsebSection": "E",
    "questionEn": "State and prove / elaborate ...",
    "questionGu": "...",
    "modelAnswerEn": "Full elaborate answer with steps",
    "marks": 4,
    "difficulty": "hard"
  }
]

Rules:
- Generate at least: 8 MCQs, 6 very_short, 5 short, 4 long, 2 very_long
- All questions must be directly based on the chapter content provided
- MCQ options must be plausible distractors — avoid obviously wrong options
- Model answers must be exam-ready (students can write them directly)
- difficulty: "easy" | "medium" | "hard"
- Return ONLY valid JSON array, no markdown, no extra text

Textbook text:
${text.substring(0, 15000)}
`;

            const result = await model.generateContent(prompt);
            const output = result.response.text();
            return JSON.parse(output);

        } catch (error) {
            console.error("Gemini Extraction Error:", error);
            throw error;
        }
    }
}

module.exports = new GeminiService();
