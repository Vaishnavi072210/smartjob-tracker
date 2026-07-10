const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { PrismaClient } = require('@prisma/client');
const authenticateToken = require('../middleware/auth');
const router = express.Router();
const prisma = new PrismaClient();
const upload = multer({ dest: 'uploads/' });

router.use(authenticateToken);

router.post('/upload', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let textContent = '';
    if (ext === '.pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      textContent = data.text;
    } else if (ext === '.docx') {
      const result = await mammoth.extractRawText({ path: filePath });
      textContent = result.value;
    } else {
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: 'Only PDF and DOCX files are supported' });
    }
    fs.unlinkSync(filePath);
    if (!textContent || textContent.trim().length === 0) {
      return res.status(400).json({ error: 'Could not extract any text from this file' });
    }
    const resume = await prisma.resume.create({
      data: {
        fileName: req.file.originalname,
        textContent,
        label: req.body.label || null,
        userId: req.userId,
      },
    });
    res.json({ resume });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process resume upload' });
  }
});

router.get('/', async (req, res) => {
  try {
    const resumes = await prisma.resume.findMany({
      where: { userId: req.userId },
      orderBy: { uploadedAt: 'desc' },
      select: { id: true, fileName: true, label: true, uploadedAt: true },
    });
    res.json({ resumes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch resumes' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const resume = await prisma.resume.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    res.json({ resume });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch resume' });
  }
});

module.exports = router;