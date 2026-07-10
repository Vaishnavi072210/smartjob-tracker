const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const authenticateToken = require('../middleware/auth');
const prisma = new PrismaClient();

router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.userId;
    const total = await prisma.application.count({ where: { userId } });
    const statusGroups = await prisma.application.groupBy({
      by: ['status'],
      where: { userId },
      _count: { status: true },
    });
    const statusBreakdown = statusGroups.reduce((acc, row) => {
      acc[row.status] = row._count.status;
      return acc;
    }, {});
    const applications = await prisma.application.findMany({
      where: { userId },
      select: { dateApplied: true },
      orderBy: { dateApplied: 'asc' },
    });
    const overTime = applications.reduce((acc, app) => {
      const day = app.dateApplied.toISOString().split('T')[0];
      acc[day] = (acc[day] || 0) + 1;
      return acc;
    }, {});

    // Follow-up reminders: due within the next 7 days OR overdue, excluding closed-out statuses
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const upcomingFollowUps = await prisma.application.findMany({
      where: {
        userId,
        followUpDate: { not: null, lte: sevenDaysFromNow },
        status: { notIn: ['REJECTED', 'WITHDRAWN'] },
      },
      select: {
        id: true,
        company: true,
        role: true,
        followUpDate: true,
        status: true,
      },
      orderBy: { followUpDate: 'asc' },
    });

    res.json({
      total,
      statusBreakdown,
      applicationsOverTime: overTime,
      upcomingFollowUps,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

module.exports = router;