const { sqlite } = require('./index');

const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_questions_subject_chapter_type ON questions(subject_id, chapter_id, type, is_approved)',
    'CREATE INDEX IF NOT EXISTS idx_questions_unit ON questions(unit_id, is_approved)',
    'CREATE INDEX IF NOT EXISTS idx_exam_attempts_student ON exam_attempts(student_id, status)',
    'CREATE INDEX IF NOT EXISTS idx_attempt_answers_attempt ON attempt_answers(attempt_id)',
    'CREATE INDEX IF NOT EXISTS idx_bookmarks_student ON bookmarks(student_id)',
    'CREATE INDEX IF NOT EXISTS idx_bookmarks_unique ON bookmarks(student_id, question_id)',
    'CREATE INDEX IF NOT EXISTS idx_otp_tokens_email ON otp_tokens(email, purpose)',
    'CREATE INDEX IF NOT EXISTS idx_refresh_tokens_student ON refresh_tokens(student_id)',
    'CREATE INDEX IF NOT EXISTS idx_past_papers_subject ON past_papers(subject_id, is_published)',
    'CREATE INDEX IF NOT EXISTS idx_notifications_student ON notifications(student_id, is_read)',
    'CREATE INDEX IF NOT EXISTS idx_chatbot_sessions_student ON chatbot_sessions(student_id)',
    'CREATE INDEX IF NOT EXISTS idx_chatbot_messages_session ON chatbot_messages(session_id)',
];

console.log('Adding database indexes...');
for (const sql of indexes) {
    try {
        sqlite.exec(sql);
        console.log(`✓ ${sql.split(' ON ')[0].replace('CREATE INDEX IF NOT EXISTS ', '')}`);
    } catch (error) {
        console.error(`✗ Failed: ${error.message}`);
    }
}
console.log('Done adding indexes.');
