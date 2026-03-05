const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Import routes
const authRoutes = require('./routes/auth.routes');
const adminAuthRoutes = require('./routes/admin-auth.routes');
const studentRoutes = require('./routes/student.routes');
const contentRoutes = require('./routes/content.routes');
const unitRoutes = require('./routes/unit.routes');
const chapterRoutes = require('./routes/chapter.routes');
const examRoutes = require('./routes/exam.routes');
const mockTestRoutes = require('./routes/mock-test.routes');
const chatbotRoutes = require('./routes/chatbot.routes');
const bookmarkRoutes = require('./routes/bookmark.routes');
const adminRoutes = require('./routes/admin.routes');
const pastPaperRoutes = require('./routes/past-paper.routes');

// Import middleware
const { errorHandler } = require('./middleware/error.middleware');

const app = express();

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting (relaxed for local dev)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'development' ? 1000 : 100,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Logging
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));

// Static file serving for local storage
app.use('/files', express.static(path.join(__dirname, '../../storage')));

// Health check endpoint
app.get('/health', (req, res) => {
  try {
    const { sqlite } = require('./db');
    sqlite.prepare('SELECT 1').get();
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(503).json({ status: 'error', database: 'disconnected', timestamp: new Date().toISOString() });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin-auth', adminAuthRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/subjects', contentRoutes);
app.use('/api/units', unitRoutes);
app.use('/api/chapters', chapterRoutes);
app.use('/api/exam', examRoutes);
app.use('/api/mock-test', mockTestRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/past-papers', pastPaperRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use(errorHandler);

module.exports = app;
