CREATE TABLE `students` (
	`id` text PRIMARY KEY NOT NULL,
	`full_name` text NOT NULL,
	`email` text NOT NULL,
	`mobile` text,
	`password_hash` text NOT NULL,
	`school_name` text,
	`district` text,
	`medium` text NOT NULL,
	`stream` text NOT NULL,
	`is_verified` integer DEFAULT false,
	`is_banned` integer DEFAULT false,
	`streak_days` integer DEFAULT 0,
	`last_active_date` text,
	`dark_mode` integer DEFAULT false,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	`role` text DEFAULT 'student'
);
--> statement-breakpoint
CREATE TABLE `otp_tokens` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`otp_hash` text NOT NULL,
	`purpose` text NOT NULL,
	`expires_at` text NOT NULL,
	`attempts` integer DEFAULT 0,
	`created_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `refresh_tokens` (
	`id` text PRIMARY KEY NOT NULL,
	`student_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `subjects` (
	`id` text PRIMARY KEY NOT NULL,
	`name_en` text NOT NULL,
	`name_gu` text NOT NULL,
	`name_hi` text,
	`stream` text NOT NULL,
	`exam_category` text DEFAULT 'gseb',
	`icon` text,
	`is_active` integer DEFAULT true
);
--> statement-breakpoint
CREATE TABLE `units` (
	`id` text PRIMARY KEY NOT NULL,
	`subject_id` text NOT NULL,
	`name_en` text NOT NULL,
	`name_gu` text NOT NULL,
	`name_hi` text,
	`order_index` integer DEFAULT 0,
	FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `chapters` (
	`id` text PRIMARY KEY NOT NULL,
	`unit_id` text NOT NULL,
	`subject_id` text NOT NULL,
	`name_en` text NOT NULL,
	`name_gu` text NOT NULL,
	`name_hi` text,
	`order_index` integer DEFAULT 0,
	FOREIGN KEY (`unit_id`) REFERENCES `units`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`subject_id` text NOT NULL,
	`unit_id` text,
	`chapter_id` text,
	`type` text NOT NULL,
	`medium` text DEFAULT 'both',
	`question_en` text,
	`question_gu` text,
	`question_hi` text,
	`options_json` text,
	`correct_option` integer,
	`explanation_en` text,
	`explanation_gu` text,
	`explanation_hi` text,
	`model_answer_en` text,
	`model_answer_gu` text,
	`model_answer_hi` text,
	`marks` integer NOT NULL,
	`difficulty` text DEFAULT 'medium',
	`source` text DEFAULT 'manual',
	`gseb_section` text,
	`is_approved` integer DEFAULT false,
	`approved_by` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`unit_id`) REFERENCES `units`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `exam_attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`student_id` text NOT NULL,
	`exam_type` text NOT NULL,
	`subject_id` text NOT NULL,
	`unit_id` text,
	`chapter_id` text,
	`chapter_ids_json` text,
	`past_paper_id` text,
	`mock_test_scope` text,
	`mock_test_variant` text,
	`mode` text DEFAULT 'practice',
	`total_questions` integer DEFAULT 0,
	`total_marks` integer DEFAULT 0,
	`scored_marks` real DEFAULT 0,
	`mcq_correct` integer DEFAULT 0,
	`mcq_total` integer DEFAULT 0,
	`time_allowed_sec` integer,
	`time_taken_sec` integer DEFAULT 0,
	`started_at` text DEFAULT CURRENT_TIMESTAMP,
	`completed_at` text,
	`status` text DEFAULT 'in_progress',
	FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`unit_id`) REFERENCES `units`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `attempt_answers` (
	`id` text PRIMARY KEY NOT NULL,
	`attempt_id` text NOT NULL,
	`question_id` text NOT NULL,
	`gseb_section` text,
	`student_answer` text,
	`is_correct` integer,
	`self_assessment` text,
	`self_marks` real DEFAULT 0,
	`time_taken_sec` integer DEFAULT 0,
	`is_bookmarked` integer DEFAULT false,
	`answered_at` text DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (`attempt_id`) REFERENCES `exam_attempts`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `past_papers` (
	`id` text PRIMARY KEY NOT NULL,
	`subject_id` text NOT NULL,
	`year` text NOT NULL,
	`medium` text NOT NULL,
	`pdf_storage_path` text,
	`question_ids_json` text,
	`total_marks` integer DEFAULT 100,
	`duration_minutes` integer DEFAULT 180,
	`is_published` integer DEFAULT false,
	FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `bookmarks` (
	`id` text PRIMARY KEY NOT NULL,
	`student_id` text NOT NULL,
	`question_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`student_id` text,
	`type` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`is_read` integer DEFAULT false,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `chatbot_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`student_id` text NOT NULL,
	`subject_id` text,
	`chapter_id` text,
	`mode` text DEFAULT 'general',
	`language` text DEFAULT 'en',
	`started_at` text DEFAULT CURRENT_TIMESTAMP,
	`last_message_at` text,
	`message_count` integer DEFAULT 0,
	FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`chapter_id`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `chatbot_messages` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`role` text NOT NULL,
	`content` text NOT NULL,
	`was_helpful` integer,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (`session_id`) REFERENCES `chatbot_sessions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `students_email_unique` ON `students` (`email`);