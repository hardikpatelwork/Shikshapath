# ShikhshaPath API Documentation

ShikhshaPath is an online learning platform for GSEB Class 12 students providing practice exams, mock tests, and AI-powered doubt solving.

## Base URL
```
http://localhost:3000/api
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the access token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## Endpoints

### Authentication Endpoints

#### POST /api/auth/register
Register a new student.

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "mobile": "9876543210",
  "password": "password123",
  "medium": "english",
  "stream": "science"
}
```

**Response:**
```json
{
  "message": "Registration successful. Please verify your email.",
  "studentId": "uuid"
}
```

#### POST /api/auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "student@shikhshapath.in",
  "password": "Student@1234"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1...",
  "refreshToken": "eyJhbGciOiJIUzI1...",
  "student": {
    "id": "uuid",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

#### POST /api/auth/refresh
Refresh access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1..."
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1...",
  "refreshToken": "eyJhbGciOiJIUzI1..."
}
```

#### GET /api/auth/me
Get current authenticated user info.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "id": "uuid",
  "fullName": "John Doe",
  "email": "john@example.com",
  "role": "student"
}
```

---

### Student Endpoints

#### GET /api/student/profile
Get student profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "id": "uuid",
  "fullName": "John Doe",
  "email": "john@example.com",
  "mobile": "9876543210",
  "schoolName": "ABC High School",
  "district": "Ahmedabad",
  "medium": "english",
  "stream": "science",
  "streakDays": 5,
  "darkMode": false
}
```

#### PATCH /api/student/profile
Update student profile.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "fullName": "John Doe",
  "mobile": "9876543210",
  "schoolName": "ABC High School",
  "district": "Ahmedabad"
}
```

#### GET /api/student/dashboard
Get dashboard statistics.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "stats": {
    "totalExams": 20,
    "totalMockTests": 5,
    "totalPracticeSessions": 15,
    "averageScore": "75.50",
    "streakDays": 5
  },
  "recentActivity": [...],
  "notifications": [...]
}
```

#### GET /api/student/analytics
Get detailed analytics.

**Headers:**
```
Authorization: Bearer <access_token>
```

#### GET /api/student/leaderboard
Get student leaderboard.

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### Exam Endpoints

#### POST /api/exam/start
Start a new exam/practice session.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "subjectId": "uuid",
  "chapterId": "uuid",
  "mode": "timed",
  "questionTypes": ["mcq", "short", "long"]
}
```

#### POST /api/exam/:attemptId/answer
Submit an answer.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "questionId": "uuid",
  "answer": "2",
  "timeTakenSec": 30
}
```

#### POST /api/exam/:attemptId/self-assess
Self-assess a subjective answer.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "questionId": "uuid",
  "assessment": "correct",
  "marks": 5
}
```

#### POST /api/exam/:attemptId/complete
Complete the exam.

**Headers:**
```
Authorization: Bearer <access_token>
```

#### GET /api/exam/:attemptId/result
Get exam result.

**Headers:**
```
Authorization: Bearer <access_token>
```

#### PATCH /api/exam/:attemptId/heartbeat
Update time taken for in-progress exam.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "timeTakenSec": 1800
}
```

---

### Mock Test Endpoints

#### POST /api/mock-test/check
Check feasibility for mock test generation.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "scope": "chapter",
  "subjectId": "uuid",
  "chapterId": "uuid"
}
```

#### POST /api/mock-test/start
Start a mock test.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "scope": "chapter",
  "subjectId": "uuid",
  "chapterId": "uuid",
  "variant": "full_100",
  "mode": "timed"
}
```

#### GET /api/mock-test/:attemptId/result
Get mock test result with section-wise breakdown.

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### Chatbot Endpoints

#### POST /api/chatbot/ask
Ask a question to the AI chatbot.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "question": "What is photosynthesis?"
}
```

---

### Bookmark Endpoints

#### GET /api/bookmarks
Get all bookmarks.

**Headers:**
```
Authorization: Bearer <access_token>
```

#### POST /api/bookmarks
Add a bookmark.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "questionId": "uuid"
}
```

#### DELETE /api/bookmarks/:id
Remove a bookmark.

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### Past Papers Endpoints

#### GET /api/past-papers
Get all published past papers.

**Headers:**
```
Authorization: Bearer <access_token>
```

#### GET /api/past-papers/:id/download
Download past paper PDF.

**Headers:**
```
Authorization: Bearer <access_token>
```

---

### Admin Endpoints

#### POST /api/admin/auth/login
Admin login.

**Request Body:**
```json
{
  "email": "admin@shikhshapath.in",
  "password": "Admin@1234"
}
```

#### GET /api/admin/questions
Get all questions (admin only).

**Headers:**
```
Authorization: Bearer <access_token>
```

#### POST /api/admin/questions
Add new question (admin only).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "subjectId": "uuid",
  "chapterId": "uuid",
  "type": "mcq",
  "questionEn": "What is the capital of Gujarat?",
  "questionGu": "ગુજરાતનું રાજ્યપાલ કોણ છે?",
  "optionsJson": "[\"Gandhinagar\",\"Ahmedabad\",\"Surat\",\"Vadodara\"]",
  "correctOption": 0,
  "marks": 1,
  "explanationEn": "Gandhinagar is the capital of Gujarat."
}
```

#### POST /api/admin/bulk-import
Bulk import questions from CSV (admin only).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Content-Type:** multipart/form-data

**Form Data:**
- file: CSV file

#### GET /api/admin/subjects
Get all subjects (admin only).

#### POST /api/admin/subjects
Create new subject (admin only).

#### GET /api/admin/chapters
Get all chapters (admin only).

#### POST /api/admin/chapters
Create new chapter (admin only).

#### GET /api/admin/units
Get all units (admin only).

#### POST /api/admin/units
Create new unit (admin only).

#### GET /api/admin/students
Get all students (admin only).

---

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "error": "Error message description"
}
```

Common HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error
