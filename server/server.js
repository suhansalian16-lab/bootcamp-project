const express = require('express');
const cors = require('cors');
const path = require('path');
const reportRoutes = require('./routes/reportRoutes');
const { ensureStorage } = require('./utils/storage');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Middleware to parse JSON and URL-encoded data
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// API Routes
app.use('/api/reports', reportRoutes);
app.use('/api/stats', (req, res, next) => {
  req.url = '/stats';
  return reportRoutes(req, res, next);
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'SurakshaUPI Fraud Portal API Server',
    timestamp: new Date().toISOString()
  });
});

// Serve Static Frontend Assets from client/dist
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDistPath));

// Fallback for SPA routing: serve index.html for non-API GET requests
app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({
      success: false,
      message: `API endpoint '${req.originalUrl}' not found.`
    });
  }
  res.sendFile(path.join(clientDistPath, 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error occurred.',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Initialize storage and launch server
ensureStorage().then(() => {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` SurakshaUPI Fraud Portal running on port ${PORT}`);
    console.log(` Web Portal Application: http://localhost:${PORT}`);
    console.log(` API Endpoint:          http://localhost:${PORT}/api/reports`);
    console.log(`=======================================================`);
  });
}).catch(err => {
  console.error('Failed to start API server:', err);
});
