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

describe('Applications routes', () => {
  it('rejects requests with no auth token', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  it('creates a new application', async () => {
    prisma.application.create.mockResolvedValue({
      id: 'app-1',
      company: 'Microsoft',
      role: 'PM Intern',
      status: 'APPLIED',
    });

    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', authHeader())
      .send({ company: 'Microsoft', role: 'PM Intern' });

    expect(res.status).toBe(201);
    expect(res.body.company).toBe('Microsoft');
  });

  it('rejects creating an application with missing fields', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', authHeader())
      .send({ company: 'Microsoft' });

    expect(res.status).toBe(400);
  });

  it('lists applications for the logged-in user', async () => {
    prisma.application.findMany.mockResolvedValue([
      { id: 'app-1', company: 'Microsoft', role: 'PM Intern' },
    ]);

    const res = await request(app)
      .get('/api/applications')
      .set('Authorization', authHeader());

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
  });

  it('returns 404 when updating an application that does not belong to the user', async () => {
    prisma.application.findFirst.mockResolvedValue(null);

    const res = await request(app)
      .put('/api/applications/app-999')
      .set('Authorization', authHeader())
      .send({ company: 'New Co' });

    expect(res.status).toBe(404);
  });

  it('does not wipe followUpDate when it is not included in the update', async () => {
    prisma.application.findFirst.mockResolvedValue({ id: 'app-1', userId: 'user-1' });
    prisma.application.update.mockResolvedValue({ id: 'app-1', company: 'Updated Co' });

    await request(app)
      .put('/api/applications/app-1')
      .set('Authorization', authHeader())
      .send({ company: 'Updated Co' });

    const updateCallArgs = prisma.application.update.mock.calls[0][0];
    expect(updateCallArgs.data.followUpDate).toBeUndefined();
  });

  it('deletes an application', async () => {
    prisma.application.findFirst.mockResolvedValue({ id: 'app-1', userId: 'user-1' });
    prisma.application.delete.mockResolvedValue({});

    const res = await request(app)
      .delete('/api/applications/app-1')
      .set('Authorization', authHeader());

    expect(res.status).toBe(200);
  });
});