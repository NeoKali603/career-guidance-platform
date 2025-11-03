const express = require('express');
const { db } = require('../config/firebaseConfig');

const router = express.Router();

// Get all institutions (public)
router.get('/', async (req, res) => {
  try {
    const institutionsSnapshot = await db.collection('institutions')
      .where('status', '==', 'active')
      .get();
    
    const institutions = institutionsSnapshot.docs.map(doc => doc.data());
    res.json({ institutions });
  } catch (error) {
    console.error('Get institutions error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get institution by ID
router.get('/:institutionId', async (req, res) => {
  try {
    const { institutionId } = req.params;
    
    const institutionDoc = await db.collection('institutions').doc(institutionId).get();
    if (!institutionDoc.exists) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    const institution = institutionDoc.data();
    
    // Get institution courses
    const coursesSnapshot = await db.collection('courses')
      .where('institutionId', '==', institutionId)
      .get();
    
    const courses = coursesSnapshot.docs.map(doc => doc.data());

    res.json({
      institution: {
        ...institution,
        courses
      }
    });
  } catch (error) {
    console.error('Get institution error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;