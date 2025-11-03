const express = require('express');
const adminController = require('../controllers/adminController');
const { authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Institution management
router.get('/institutions', authorize(['admin']), adminController.getInstitutions);
router.put('/institutions/:institutionId', authorize(['admin']), adminController.manageInstitution);

// Company management
router.get('/companies', authorize(['admin']), adminController.getCompanies);
router.put('/companies/:companyId', authorize(['admin']), adminController.manageCompany);

// Reports
router.get('/reports', authorize(['admin']), adminController.getReports);

module.exports = router;