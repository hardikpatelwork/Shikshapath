# ShikhshaPath.in - GSEB Class 12 Exam Practice Platform

> **શિક્ષા પથ** — Path of Learning

A full-stack web platform built exclusively for Gujarat Secondary and Higher Secondary Education Board (GSEB) Class 12 students. It delivers an interactive, board-exam-aligned practice environment across all major streams and subjects in both Gujarati and English mediums.

## Features

- **Practice Exam Mode** - Chapter-wise and unit-wise practice with instant MCQ feedback and gated model-answer reveal for subjective questions
- **Mock Test Mode** - Full GSEB-format mock tests (100 marks) with section-wise scoring and grades (A1, A2, B1, B2, C1, C2, D, E)
- **AI Doubt Chatbot** - Subject-aware, chapter-aware, Gujarati-capable AI tutor powered by Claude API
- **Past Year Papers** - Interactive solving of last 5 years' papers
- **Performance Analytics** - Track progress, identify weak areas, view detailed analytics
- **Bookmarks** - Save questions for later review
- **Leaderboard** - Compete with other students
- **Bilingual Support** - Full Gujarati and English language support
- **Admin Panel** - Content management, question bank, student management

## Technology Stack

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS + ShadCN UI
- TanStack Query (React Query)
- React Router
- Recharts (analytics charts)

### Backend
- Node.js + Express.js
- SQLite (better-sqlite3)
- Drizzle ORM
- JWT Authentication
- bcryptjs (password hashing)

### AI Integration
- Anthropic Claude API (chatbot)
- Google Gemini API (PDF extraction - optional)
- Resend API (email OTP - optional)

## Project Structure

```
shikhshapath/
├── src/                          # React frontend
│   ├── components/               # Reusable components
│   ├── contexts/                 # React contexts (Auth, Theme)
│   ├── hooks/                    # Custom React hooks
│   ├── layouts/                  # Page layouts
│   ├── lib/                      # Utilities and API client
│   ├── pages/                    # Page components
│   │   ├── public/               # Public pages (Landing, Login, Register)
│   │   ├── student/              # Student pages (Dashboard, Exam, etc.)
│   │   └── admin/                # Admin pages
│   └── App.tsx                   # Main app component
├── server/                       # Node.js backend
│   ├── src/
│   │   ├── routes/               # API routes
│   │   ├── controllers/          # Route handlers
│   │   ├── services/             # Business logic
│   │   ├── middleware/           # Auth, error handling
│   │   └── db/                   # Database schema and connection
│   └── index.js                  # Server entry point
├── storage/                      # Local file storage
├── data/                         # SQLite database file
└── package.json
```

## Getting Started

### Prerequisites

- Node.js >= 20.x
- npm >= 10.x

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd shikhshapath
   ```

2. **Install frontend dependencies**
   ```bash
   cd src
   npm install
   cd ..
   ```

3. **Install backend dependencies**
   ```bash
   cd server
   npm install
   cd ..
   ```

4. **Set up environment variables**
   
   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   NODE_ENV=development
   JWT_SECRET=your-secret-key-here
   DATABASE_PATH=./data/shikhshapath.db
   STORAGE_PATH=./storage
   EMAIL_ENABLED=false
   ANTHROPIC_API_KEY=your-claude-api-key  # Optional
   GEMINI_API_KEY=your-gemini-api-key      # Optional
   ```

5. **Set up the database**
   ```bash
   cd server
   npm run db:migrate
   npm run db:seed
   cd ..
   ```

### Running the Application

**Option 1: Run both frontend and backend together**
```bash
npm run dev
```

**Option 2: Run separately**

Terminal 1 - Backend:
```bash
cd server
npm run dev
```

Terminal 2 - Frontend:
```bash
cd src
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

### Demo Credentials

- **Student**: student@shikhshapath.in / Student@1234
- **Teacher**: teacher@shikhshapath.in / Teacher@1234
- **Admin**: admin@shikhshapath.in / Admin@1234

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new account
- `POST /api/auth/verify-email` - Verify email with OTP
- `POST /api/auth/login` - Login
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/logout` - Logout

### Student
- `GET /api/student/profile` - Get profile
- `PATCH /api/student/profile` - Update profile
- `GET /api/student/dashboard` - Dashboard stats
- `GET /api/student/analytics` - Performance analytics
- `GET /api/student/leaderboard` - Top students

### Content
- `GET /api/subjects` - List subjects
- `GET /api/subjects/:id/units` - Get units for subject
- `GET /api/subjects/:id/chapters` - Get chapters for subject
- `GET /api/chapters/:id/question-counts` - Get question counts

### Exam
- `POST /api/exam/start` - Start practice exam
- `GET /api/exam/:attemptId` - Get exam attempt
- `POST /api/exam/:attemptId/answer` - Submit answer
- `POST /api/exam/:attemptId/complete` - Complete exam
- `GET /api/exam/:attemptId/result` - Get result

### Mock Test
- `POST /api/mock-test/check` - Check feasibility
- `POST /api/mock-test/start` - Start mock test
- `GET /api/mock-test/:attemptId` - Get mock test
- `POST /api/mock-test/:attemptId/answer` - Submit answer
- `POST /api/mock-test/:attemptId/complete` - Complete mock test

### Chatbot
- `POST /api/chatbot/session` - Create chat session
- `POST /api/chatbot/session/:id/message` - Send message (SSE streaming)
- `GET /api/chatbot/session/:id/history` - Get chat history

### Admin
- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/students` - List students
- `PATCH /api/admin/students/:id/ban` - Ban/unban student
- `GET /api/admin/questions` - List questions
- `POST /api/admin/questions` - Create question
- `PATCH /api/admin/questions/:id/approve` - Approve question

## Database Schema

The application uses SQLite with the following main tables:

- `students` - User accounts
- `subjects` - Academic subjects
- `units` - Subject units
- `chapters` - Unit chapters
- `questions` - Practice questions (MCQ, Short, Long)
- `exam_attempts` - Exam session records
- `attempt_answers` - Student answers
- `bookmarks` - Saved questions
- `chatbot_sessions` - AI chat sessions
- `chatbot_messages` - Chat messages

## GSEB Paper Structure

The mock test engine follows the standard GSEB 100-mark paper format:

| Section | Type | Marks | Count | Total |
|---------|------|-------|-------|-------|
| A | MCQ | 1 | 24 | 24 |
| B1 | Short | 2 | 12 | 24 |
| B2 | Short | 3 | 8 | 24 |
| C | Long | 5 | 4 | 20 |
| **Total** | | **~48** | **~100** |

### Grade Scale

| Percentage | Grade |
|------------|-------|
| 91-100% | A1 |
| 81-90% | A2 |
| 71-80% | B1 |
| 61-70% | B2 |
| 51-60% | C1 |
| 41-50% | C2 |
| 33-40% | D |
| <33% | E (Fail) |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is proprietary software for ShikhshaPath.in.

## Support

For support, email support@shikhshapath.in or use the AI chatbot within the application.

---

*ShikhshaPath.in - Empowering every Gujarat Class 12 student*
