const express = require('express');
const cors = require('cors');
require('dotenv').config();
const authRoutes = require('./routes/auth');
const authenticateToken = require('./middleware/auth');
const applicationRoutes = require('./routes/applications');
const dashboardRoutes = require('./routes/dashboard');
const aiRoutes = require('./routes/ai');
const resumeRoutes = require('./routes/resumes');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/resumes', resumeRoutes);

app.get('/', (req, res) => res.send('API is running'));

app.get('/api/protected-test', authenticateToken, (req, res) => {
  res.json({ message: 'You accessed a protected route!', userId: req.userId });
});

module.exports = app;