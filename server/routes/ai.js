const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authenticateToken = require('../middleware/auth');
const { generateCoverLetter, generateInterviewQuestions, analyzeResume } = require('../services/aiService');
const router = express.Router();
const prisma = new PrismaClient();
router.use(authenticateToken);

// COVER LETTER
router.post('/cover-letter', async (req, res) => {
  try {
    const { applicationId, resumeText, tone } = req.body;
    if (!applicationId || !resumeText) {
      return res.status(400).json({ error: 'applicationId and resumeText are required' });
    }
    const application = await prisma.application.findFirst({
      where: { id: applicationId, userId: req.userId },
    });
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    const jobDescription = application.jobDescription || `${application.role} at ${application.company}`;
    const coverLetter = await generateCoverLetter(jobDescription, resumeText, tone);
    await prisma.aIGeneration.create({
      data: {
        type: 'COVER_LETTER',
        inputSummary: `${application.role} at ${application.company}`,
        outputContent: coverLetter,
        userId: req.userId,
        applicationId: application.id,
      },
    });
    res.json({ coverLetter });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate cover letter' });
  }
});

// INTERVIEW QUESTIONS
router.post('/interview-questions', async (req, res) => {
  try {
    const { applicationId } = req.body;
    if (!applicationId) {
      return res.status(400).json({ error: 'applicationId is required' });
    }
    const application = await prisma.application.findFirst({
      where: { id: applicationId, userId: req.userId },
    });
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    const jobDescription = application.jobDescription || `${application.role} at ${application.company}`;
    const questions = await generateInterviewQuestions(jobDescription, application.role);
    await prisma.aIGeneration.create({
      data: {
        type: 'INTERVIEW_QUESTIONS',
        inputSummary: `${application.role} at ${application.company}`,
        outputContent: questions,
        userId: req.userId,
        applicationId: application.id,
      },
    });
    res.json({ questions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate interview questions' });
  }
});

// RESUME ANALYSIS
router.post('/resume-analysis', async (req, res) => {
  try {
    const { applicationId, resumeText } = req.body;
    if (!applicationId || !resumeText) {
      return res.status(400).json({ error: 'applicationId and resumeText are required' });
    }
    const application = await prisma.application.findFirst({
      where: { id: applicationId, userId: req.userId },
    });
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    const jobDescription = application.jobDescription || `${application.role} at ${application.company}`;
    const analysis = await analyzeResume(resumeText, jobDescription);
    await prisma.aIGeneration.create({
      data: {
        type: 'RESUME_ANALYSIS',
        inputSummary: `${application.role} at ${application.company}`,
        outputContent: analysis,
        userId: req.userId,
        applicationId: application.id,
      },
    });
    res.json({ analysis });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to analyze resume' });
  }
});

// HISTORY - list all past AI generations for the logged-in user
router.get('/history', async (req, res) => {
  try {
    const generations = await prisma.aIGeneration.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        application: {
          select: { company: true, role: true },
        },
      },
    });
    res.json({ generations });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch AI generation history' });
  }
});

module.exports = router;