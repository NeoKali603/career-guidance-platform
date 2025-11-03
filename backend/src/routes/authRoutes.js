const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 })
], authController.login);

// Student registration
router.post('/register/student', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').notEmpty().trim(),
  body('highSchool').notEmpty().trim(),
  body('graduationYear').isInt({ min: 2000, max: 2030 })
], authController.registerStudent);

// Institution registration
router.post('/register/institution', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').notEmpty().trim(),
  body('phone').notEmpty().trim(),
  body('address').notEmpty().trim()
], authController.registerInstitution);

// Get current user profile
router.get('/profile', authenticate, authController.getProfile);

module.exports = router;