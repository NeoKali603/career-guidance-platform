const express = require('express');
const { body } = require('express-validator');
const institutionController = require('../controllers/institutionController');
const { authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Faculty routes
router.post('/faculties', [
  body('name').notEmpty().trim(),
  body('description').optional().trim()
], authorize(['institution']), institutionController.addFaculty);

// Course routes
router.post('/courses', [
  body('name').notEmpty().trim(),
  body('facultyId').notEmpty(),
  body('duration').notEmpty().trim(),
  body('seats').isInt({ min: 1 })
], authorize(['institution']), institutionController.addCourse);

// Application routes
router.get('/applications', authorize(['institution']), institutionController.getApplications);
router.put('/applications/status', [
  body('applicationId').notEmpty(),
  body('status').isIn(['pending', 'admitted', 'rejected'])
], authorize(['institution']), institutionController.updateApplicationStatus);

// Profile routes
router.get('/profile', authorize(['institution']), institutionController.getProfile);

module.exports = router;