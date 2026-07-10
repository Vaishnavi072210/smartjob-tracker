const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authenticateToken = require('../middleware/auth');
const router = express.Router();
const prisma = new PrismaClient();
// All routes below require a valid token
router.use(authenticateToken);
// CREATE a new application
router.post('/', async (req, res) => {
  try {
    const { company, role, status, jobLink, jobDescription, notes, followUpDate } = req.body;
    if (!company || !role) {
      return res.status(400).json({ error: 'Company and role are required' });
    }
    const application = await prisma.application.create({
      data: {
        company,
        role,
        status: status || 'APPLIED',
        jobLink,
        jobDescription,
        notes,
        followUpDate: followUpDate ? new Date(followUpDate) : null,
        userId: req.userId,
      },
    });
    res.status(201).json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create application' });
  }
});
// GET all applications for the logged-in user
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    const applications = await prisma.application.findMany({
      where: {
        userId: req.userId,
        ...(status ? { status } : {}),
        ...(search
          ? {
              OR: [
                { company: { contains: search, mode: 'insensitive' } },
                { role: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { dateApplied: 'desc' },
    });
    res.json(applications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});
// GET a single application by id
router.get('/:id', async (req, res) => {
  try {
    const application = await prisma.application.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch application' });
  }
});
// UPDATE an application
router.put('/:id', async (req, res) => {
  try {
    const existing = await prisma.application.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Application not found' });
    }
    const { company, role, status, jobLink, jobDescription, notes, followUpDate } = req.body;
    const updateData = { company, role, status, jobLink, jobDescription, notes };
    if ('followUpDate' in req.body) {
      updateData.followUpDate = followUpDate ? new Date(followUpDate) : null;
    }
    const updated = await prisma.application.update({
      where: { id: req.params.id },
      data: updateData,
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update application' });
  }
});
// DELETE an application
router.delete('/:id', async (req, res) => {
  try {
    const existing = await prisma.application.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Application not found' });
    }
    await prisma.application.delete({ where: { id: req.params.id } });
    res.json({ message: 'Application deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete application' });
  }
});
module.exports = router;