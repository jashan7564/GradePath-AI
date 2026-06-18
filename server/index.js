require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const subjectRoutes = require('./routes/subjects');
const taskRoutes = require('./routes/tasks');
const planRoutes = require('./routes/plan');
const assignmentRoutes = require('./routes/assignment');
const healthRoutes = require('./routes/health');
const chatRoutes = require('./routes/chat');

const app = express();
const PORT = process.env.PORT || 5000;

const requiredEnv = ['MONGO_URI', 'JWT_SECRET'];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);
if (missingEnv.length) {
  console.warn(`⚠️ Missing required env values: ${missingEnv.join(', ')}`);
  console.warn('Create server/.env from server/.env.example before using auth/database features.');
}

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '2mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 250,
  standardHeaders: true,
  legacyHeaders: false
}));

app.get('/', (req, res) => {
  res.json({
    name: 'GradePath AI API',
    status: 'running',
    version: '3.0.0',
    endpoints: [
      'POST /api/auth/signup',
      'POST /api/auth/login',
      'GET /api/auth/me',
      'GET/PUT /api/profile',
      'GET/POST/PUT/DELETE /api/subjects',
      'GET/POST/PUT/DELETE /api/tasks',
      'POST /api/plan',
      'GET /api/plan/history',
      'POST /api/assignment',
      'POST /api/chat',
      'GET /api/health'
    ]
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/plan', planRoutes);
app.use('/api/predict', planRoutes);
app.use('/api/assignment', assignmentRoutes);
app.use('/api/chat', chatRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await connectDB();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`✅ GradePath AI server running at http://localhost:${PORT}`);
      console.log(`🔐 Auth: JWT enabled`);
      console.log(`🤖 AI provider: ${process.env.AI_PROVIDER || 'local'}`);
      console.log(`💬 Chat provider: ${process.env.OPENROUTER_API_KEY ? 'OpenRouter enabled' : 'OpenRouter key missing'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

start();
