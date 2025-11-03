const express = require('express');
const { body } = require('express-validator');
const studentController = require('../controllers/studentController');
const { authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Application routes
router.post('/apply', [
  body('institutionId').notEmpty(),
  body('courseId').notEmpty(),
  body('facultyId').notEmpty()
], authorize(['student']), studentController.applyForCourse);

router.get('/applications', authorize(['student']), studentController.getApplications);

// Transcript routes
router.put('/transcripts', [
  body('transcriptUrl').notEmpty()
], authorize(['student']), studentController.uploadTranscripts);

// Profile routes
router.get('/profile', authorize(['student']), studentController.getProfile);
router.put('/profile', authorize(['student']), studentController.updateProfile);

module.exports = router;