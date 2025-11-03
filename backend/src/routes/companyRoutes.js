const express = require('express');
const { body } = require('express-validator');
const { db } = require('../config/firebaseConfig');
const { authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get company jobs
router.get('/jobs', authorize(['company']), async (req, res) => {
  try {
    const companyId = req.user.companyId;
    
    const jobsSnapshot = await db.collection('jobs')
      .where('companyId', '==', companyId)
      .get();
    
    const jobs = jobsSnapshot.docs.map(doc => doc.data());
    
    res.json({ jobs });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: error.message });
  }
});

// Post a new job
router.post('/jobs', [
  body('title').notEmpty(),
  body('department').notEmpty(),
  body('location').notEmpty(),
  body('type').notEmpty(),
  body('description').notEmpty()
], authorize(['company']), async (req, res) => {
  try {
    const companyId = req.user.companyId;
    const jobData = req.body;
    
    const jobId = db.collection('jobs').doc().id;
    const job = {
      id: jobId,
      companyId,
      companyName: req.user.name,
      ...jobData,
      applications: 0,
      status: 'active',
      postedDate: new Date(),
      updatedAt: new Date()
    };
    
    await db.collection('jobs').doc(jobId).set(job);
    
    res.status(201).json({ 
      message: 'Job posted successfully',
      job 
    });
  } catch (error) {
    console.error('Error posting job:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get applicants for company jobs
router.get('/applicants', authorize(['company']), async (req, res) => {
  try {
    const companyId = req.user.companyId;
    
    // This would typically involve more complex matching logic
    // For now, return mock data or implement basic filtering
    const applicantsSnapshot = await db.collection('jobApplications')
      .where('companyId', '==', companyId)
      .get();
    
    const applicants = applicantsSnapshot.docs.map(doc => doc.data());
    
    res.json({ applicants });
  } catch (error) {
    console.error('Error fetching applicants:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get company profile
router.get('/profile', authorize(['company']), async (req, res) => {
  try {
    const companyId = req.user.companyId;
    
    const companyDoc = await db.collection('companies').doc(companyId).get();
    if (!companyDoc.exists) {
      return res.status(404).json({ error: 'Company not found' });
    }
    
    res.json({ company: companyDoc.data() });
  } catch (error) {
    console.error('Error fetching company profile:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;