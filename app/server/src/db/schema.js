const { sqliteTable, text, integer, real } = require('drizzle-orm/sqlite-core');
const { sql, relations } = require('drizzle-orm');

// Students table
const students = sqliteTable('students', {
  id: text('id').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull().unique(),
  mobile: text('mobile'),
  passwordHash: text('password_hash').notNull(),
  schoolName: text('school_name'),
  district: text('district'),
  medium: text('medium').notNull(), // 'gu' | 'en'
  stream: text('stream').notNull(), // 'science_a' | 'science_b' | 'science_ab' | 'commerce' | 'arts'
  isVerified: integer('is_verified', { mode: 'boolean' }).default(false),
  isBanned: integer('is_banned', { mode: 'boolean' }).default(false),
  streakDays: integer('streak_days').default(0),
  lastActiveDate: text('last_active_date'),
  darkMode: integer('dark_mode', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  role: text('role').default('student'), // 'student' | 'teacher' | 'admin'
});

// OTP tokens table
const otpTokens = sqliteTable('otp_tokens', {
  id: text('id').primaryKey(),
  email: text('email').notNull(),
  otpHash: text('otp_hash').notNull(),
  purpose: text('purpose').notNull(), // 'verify_email' | 'reset_password'
  expiresAt: text('expires_at').notNull(),
  attempts: integer('attempts').default(0),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Refresh tokens table
const refreshTokens = sqliteTable('refresh_tokens', {
  id: text('id').primaryKey(),
  studentId: text('student_id').notNull().references(() => students.id),
  tokenHash: text('token_hash').notNull(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Subjects table
const subjects = sqliteTable('subjects', {
  id: text('id').primaryKey(),
  nameEn: text('name_en').notNull(),
  nameGu: text('name_gu').notNull(),
  nameHi: text('name_hi'),
  stream: text('stream').notNull(), // 'science' | 'maths' | 'commerce' | 'arts'
  examCategory: text('exam_category').default('gseb'), // 'gseb' | 'gujcet' | 'jee' | 'neet'
  icon: text('icon'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
});

// Units table
const units = sqliteTable('units', {
  id: text('id').primaryKey(),
  subjectId: text('subject_id').notNull().references(() => subjects.id),
  nameEn: text('name_en').notNull(),
  nameGu: text('name_gu').notNull(),
  nameHi: text('name_hi'),
  orderIndex: integer('order_index').default(0),
});

// Chapters table
const chapters = sqliteTable('chapters', {
  id: text('id').primaryKey(),
  unitId: text('unit_id').notNull().references(() => units.id),
  subjectId: text('subject_id').notNull().references(() => subjects.id),
  nameEn: text('name_en').notNull(),
  nameGu: text('name_gu').notNull(),
  nameHi: text('name_hi'),
  orderIndex: integer('order_index').default(0),
});

// Questions table
const questions = sqliteTable('questions', {
  id: text('id').primaryKey(),
  subjectId: text('subject_id').notNull().references(() => subjects.id),
  unitId: text('unit_id').references(() => units.id),
  chapterId: text('chapter_id').references(() => chapters.id),
  type: text('type').notNull(), // 'mcq' | 'very_short' | 'short' | 'long' | 'very_long'
  medium: text('medium').default('both'), // 'gu' | 'en' | 'both'
  questionEn: text('question_en'),
  questionGu: text('question_gu'),
  questionHi: text('question_hi'),
  optionsJson: text('options_json'), // JSON array for MCQ options
  correctOption: integer('correct_option'), // 0-3 for MCQ
  explanationEn: text('explanation_en'),
  explanationGu: text('explanation_gu'),
  explanationHi: text('explanation_hi'),
  modelAnswerEn: text('model_answer_en'),
  modelAnswerGu: text('model_answer_gu'),
  modelAnswerHi: text('model_answer_hi'),
  marks: integer('marks').notNull(), // 1, 2, 3, 4, or 5
  difficulty: text('difficulty').default('medium'), // 'easy' | 'medium' | 'hard'
  source: text('source').default('manual'), // 'ai_extracted' | 'manual' | 'past_paper'
  gsebSection: text('gseb_section'), // 'A'(MCQ,1m) | 'B'(VShort,1m) | 'C'(Short,2m) | 'D'(Long,3m) | 'E'(Detail,4-5m)
  isApproved: integer('is_approved', { mode: 'boolean' }).default(false),
  approvedBy: text('approved_by'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Exam attempts table
const examAttempts = sqliteTable('exam_attempts', {
  id: text('id').primaryKey(),
  studentId: text('student_id').notNull().references(() => students.id),
  examType: text('exam_type').notNull(), // 'chapter' | 'unit' | 'subject' | 'past_paper' | 'mcq_drill' | 'mock_test'
  subjectId: text('subject_id').notNull().references(() => subjects.id),
  unitId: text('unit_id').references(() => units.id),
  chapterId: text('chapter_id').references(() => chapters.id),
  chapterIdsJson: text('chapter_ids_json'), // JSON array for multi-chapter mock
  pastPaperId: text('past_paper_id'),
  mockTestScope: text('mock_test_scope'), // 'chapter' | 'unit' | 'subject'
  mockTestVariant: text('mock_test_variant'), // 'full_100' | 'mini'
  mockTestPhase: text('mock_test_phase').default('mcq'), // 'mcq' | 'subjective'
  mode: text('mode').default('practice'), // 'timed' | 'practice'
  totalQuestions: integer('total_questions').default(0),
  totalMarks: integer('total_marks').default(0),
  scoredMarks: real('scored_marks').default(0),
  mcqCorrect: integer('mcq_correct').default(0),
  mcqTotal: integer('mcq_total').default(0),
  timeAllowedSec: integer('time_allowed_sec'),
  timeTakenSec: integer('time_taken_sec').default(0),
  startedAt: text('started_at').default(sql`CURRENT_TIMESTAMP`),
  completedAt: text('completed_at'),
  status: text('status').default('in_progress'), // 'in_progress' | 'completed' | 'abandoned'
});

// Attempt answers table
const attemptAnswers = sqliteTable('attempt_answers', {
  id: text('id').primaryKey(),
  attemptId: text('attempt_id').notNull().references(() => examAttempts.id),
  questionId: text('question_id').notNull().references(() => questions.id),
  gsebSection: text('gseb_section'), // A/B/C/D/E
  studentAnswer: text('student_answer'), // Option index or typed text
  isCorrect: integer('is_correct', { mode: 'boolean' }),
  selfAssessment: text('self_assessment'), // 'correct' | 'partial' | 'incorrect'
  selfMarks: real('self_marks').default(0),
  timeTakenSec: integer('time_taken_sec').default(0),
  isBookmarked: integer('is_bookmarked', { mode: 'boolean' }).default(false),
  answeredAt: text('answered_at').default(sql`CURRENT_TIMESTAMP`),
});

// Past papers table
const pastPapers = sqliteTable('past_papers', {
  id: text('id').primaryKey(),
  subjectId: text('subject_id').notNull().references(() => subjects.id),
  year: text('year').notNull(),
  medium: text('medium').notNull(), // 'gu' | 'en'
  pdfStoragePath: text('pdf_storage_path'),
  questionIdsJson: text('question_ids_json'), // JSON array of question IDs
  totalMarks: integer('total_marks').default(100),
  durationMinutes: integer('duration_minutes').default(180),
  isPublished: integer('is_published', { mode: 'boolean' }).default(false),
});

// Bookmarks table
const bookmarks = sqliteTable('bookmarks', {
  id: text('id').primaryKey(),
  studentId: text('student_id').notNull().references(() => students.id),
  questionId: text('question_id').notNull().references(() => questions.id),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Notifications table
const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  studentId: text('student_id').references(() => students.id), // null = broadcast
  type: text('type').notNull(), // 'new_paper' | 'reminder' | 'new_questions' | 'system'
  title: text('title').notNull(),
  body: text('body').notNull(),
  isRead: integer('is_read', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// Chatbot sessions table
const chatbotSessions = sqliteTable('chatbot_sessions', {
  id: text('id').primaryKey(),
  studentId: text('student_id').notNull().references(() => students.id),
  subjectId: text('subject_id').references(() => subjects.id),
  chapterId: text('chapter_id').references(() => chapters.id),
  mode: text('mode').default('general'), // 'chapter' | 'subject' | 'general'
  language: text('language').default('en'), // 'en' | 'gu'
  startedAt: text('started_at').default(sql`CURRENT_TIMESTAMP`),
  lastMessageAt: text('last_message_at'),
  messageCount: integer('message_count').default(0),
});

// Chatbot messages table
const chatbotMessages = sqliteTable('chatbot_messages', {
  id: text('id').primaryKey(),
  sessionId: text('session_id').notNull().references(() => chatbotSessions.id),
  role: text('role').notNull(), // 'user' | 'assistant'
  content: text('content').notNull(),
  wasHelpful: integer('was_helpful', { mode: 'boolean' }),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});


// Relations
const subjectsRelations = relations(subjects, ({ many }) => ({
  units: many(units),
  chapters: many(chapters),
  questions: many(questions),
  pastPapers: many(pastPapers),
  examAttempts: many(examAttempts),
}));

const unitsRelations = relations(units, ({ one, many }) => ({
  subject: one(subjects, { fields: [units.subjectId], references: [subjects.id] }),
  chapters: many(chapters),
}));

const chaptersRelations = relations(chapters, ({ one, many }) => ({
  unit: one(units, { fields: [chapters.unitId], references: [units.id] }),
  subject: one(subjects, { fields: [chapters.subjectId], references: [subjects.id] }),
  questions: many(questions),
}));

const questionsRelations = relations(questions, ({ one }) => ({
  subject: one(subjects, { fields: [questions.subjectId], references: [subjects.id] }),
  unit: one(units, { fields: [questions.unitId], references: [units.id] }),
  chapter: one(chapters, { fields: [questions.chapterId], references: [chapters.id] }),
}));

const examAttemptsRelations = relations(examAttempts, ({ one }) => ({
  student: one(students, { fields: [examAttempts.studentId], references: [students.id] }),
  subject: one(subjects, { fields: [examAttempts.subjectId], references: [subjects.id] }),
  unit: one(units, { fields: [examAttempts.unitId], references: [units.id] }),
  chapter: one(chapters, { fields: [examAttempts.chapterId], references: [chapters.id] }),
}));

const pastPapersRelations = relations(pastPapers, ({ one }) => ({
  subject: one(subjects, { fields: [pastPapers.subjectId], references: [subjects.id] }),
}));

const attemptAnswersRelations = relations(attemptAnswers, ({ one }) => ({
  attempt: one(examAttempts, { fields: [attemptAnswers.attemptId], references: [examAttempts.id] }),
  question: one(questions, { fields: [attemptAnswers.questionId], references: [questions.id] }),
}));

module.exports = {
  students,
  otpTokens,
  refreshTokens,
  subjects,
  units,
  chapters,
  questions,
  examAttempts,
  attemptAnswers,
  pastPapers,
  bookmarks,
  notifications,
  chatbotSessions,
  chatbotMessages,
  subjectsRelations,
  unitsRelations,
  chaptersRelations,
  questionsRelations,
  examAttemptsRelations,
  pastPapersRelations,
  attemptAnswersRelations,
};
