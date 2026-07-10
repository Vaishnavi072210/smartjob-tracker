jest.mock('@prisma/client');

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const { __mockPrisma: prisma } = require('@prisma/client');

function authHeader(userId = 'user-1') {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET);
  return `Bearer ${token}`;
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /api/dashboard/stats', () => {
  it('returns stats including upcoming follow-ups', async () => {
    prisma.application.count.mockResolvedValue(2);
    prisma.application.groupBy.mockResolvedValue([
      { status: 'APPLIED', _count: { status: 1 } },
      { status: 'OA', _count: { status: 1 } },
    ]);
    prisma.application.findMany
      .mockResolvedValueOnce([
        { dateApplied: new Date('2026-07-07') },
        { dateApplied: new Date('2026-07-07') },
      ])
      .mockResolvedValueOnce([
        {
          id: 'app-1',
          company: 'Microsoft',
          role: 'PM Intern',
          followUpDate: new Date('2026-07-09'),
          status: 'OA',
        },
      ]);

    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', authHeader());

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.upcomingFollowUps.length).toBe(1);
  });

  it('rejects unauthenticated requests', async () => {
    const res = await request(app).get('/api/dashboard/stats');
    expect(res.status).toBe(401);
  });
});