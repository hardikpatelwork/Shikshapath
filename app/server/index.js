require('dotenv').config();

const app = require('./src/app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`=================================`);
  console.log(`ShikhshaPath Server Running`);
  console.log(`=================================`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Port: ${PORT}`);
  console.log(`API Base: http://localhost:${PORT}/api`);
  console.log(`Health Check: http://localhost:${PORT}/health`);
  console.log(`=================================`);
});

// Graceful shutdown
const { sqlite } = require('./src/db');

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  sqlite.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  sqlite.close();
  process.exit(0);
});
