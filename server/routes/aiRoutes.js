const express = require('express');
const router = express.Router();
const multer = require('multer');
const aiController = require('../controllers/aiController');

// Multer setup for in-memory file uploads (for resumes)
const upload = multer({ storage: multer.memoryStorage() });

// AI Endpoints
router.post('/resume-analyze', upload.single('resume'), aiController.analyzeResume);
router.post('/chat', aiController.chat);
router.post('/scam-check', aiController.scamCheck);

module.exports = router;
