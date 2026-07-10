jest.mock('@prisma/client');
jest.mock('../services/aiService');

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const { __mockPrisma: prisma } = require('@prisma/client');
const aiService = require('../services/aiService');

function authHeader(userId = 'user-1') {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET);
  return `Bearer ${token}`;
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('AI routes', () => {
  it('generates a cover letter for a valid application', async () => {
    prisma.application.findFirst.mockResolvedValue({
      id: 'app-1',
      role: 'PM Intern',
      company: 'Microsoft',
      jobDescription: 'Some job description',
    });
    aiService.generateCoverLetter.mockResolvedValue('Generated cover letter text');
    prisma.aIGeneration.create.mockResolvedValue({});

    const res = await request(app)
      .post('/api/ai/cover-letter')
      .set('Authorization', authHeader())
      .send({ applicationId: 'app-1', resumeText: 'Resume text here' });

    expect(res.status).toBe(200);
    expect(res.body.coverLetter).toBe('Generated cover letter text');
    expect(aiService.generateCoverLetter).toHaveBeenCalled();
  });

  it('returns 404 for cover letter on a nonexistent application', async () => {
    prisma.application.findFirst.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/ai/cover-letter')
      .set('Authorization', authHeader())
      .send({ applicationId: 'bad-id', resumeText: 'Resume text' });

    expect(res.status).toBe(404);
  });

  it('rejects cover letter request with missing resumeText', async () => {
    const res = await request(app)
      .post('/api/ai/cover-letter')
      .set('Authorization', authHeader())
      .send({ applicationId: 'app-1' });

    expect(res.status).toBe(400);
  });

  it('generates interview questions', async () => {
    prisma.application.findFirst.mockResolvedValue({
      id: 'app-1',
      role: 'PM Intern',
      company: 'Microsoft',
      jobDescription: 'Some job description',
    });
    aiService.generateInterviewQuestions.mockResolvedValue('1. Question one\n2. Question two');
    prisma.aIGeneration.create.mockResolvedValue({});

    const res = await request(app)
      .post('/api/ai/interview-questions')
      .set('Authorization', authHeader())
      .send({ applicationId: 'app-1' });

    expect(res.status).toBe(200);
    expect(res.body.questions).toContain('Question one');
  });

  it('analyzes a resume', async () => {
    prisma.application.findFirst.mockResolvedValue({
      id: 'app-1',
      role: 'PM Intern',
      company: 'Microsoft',
      jobDescription: 'Some job description',
    });
    aiService.analyzeResume.mockResolvedValue('Weak fit analysis text');
    prisma.aIGeneration.create.mockResolvedValue({});

    const res = await request(app)
      .post('/api/ai/resume-analysis')
      .set('Authorization', authHeader())
      .send({ applicationId: 'app-1', resumeText: 'Resume text' });

    expect(res.status).toBe(200);
    expect(res.body.analysis).toBe('Weak fit analysis text');
  });

  it('returns AI generation history for the logged-in user', async () => {
    prisma.aIGeneration.findMany.mockResolvedValue([
      {
        id: 'gen-1',
        type: 'COVER_LETTER',
        outputContent: 'Some text',
        application: { company: 'Microsoft', role: 'PM Intern' },
      },
    ]);

    const res = await request(app)
      .get('/api/ai/history')
      .set('Authorization', authHeader());

    expect(res.status).toBe(200);
    expect(res.body.generations.length).toBe(1);
  });

  it('handles AI service failures gracefully', async () => {
    prisma.application.findFirst.mockResolvedValue({
      id: 'app-1',
      role: 'PM Intern',
      company: 'Microsoft',
      jobDescription: 'Some job description',
    });
    aiService.generateCoverLetter.mockRejectedValue(new Error('Gemini API error'));

    const res = await request(app)
      .post('/api/ai/cover-letter')
      .set('Authorization', authHeader())
      .send({ applicationId: 'app-1', resumeText: 'Resume text' });

    expect(res.status).toBe(500);
  });
});