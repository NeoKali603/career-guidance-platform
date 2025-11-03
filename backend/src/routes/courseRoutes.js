const express = require('express');
const { db } = require('../config/firebaseConfig');
const { optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all courses (public)
router.get('/', async (req, res) => {
  try {
    const coursesSnapshot = await db.collection('courses').get();
    const courses = coursesSnapshot.docs.map(doc => doc.data());

    // Enrich with institution data
    const enrichedCourses = await Promise.all(
      courses.map(async (course) => {
        const institutionDoc = await db.collection('institutions').doc(course.institutionId).get();
        return {
          ...course,
          institution: institutionDoc.exists ? institutionDoc.data() : null
        };
      })
    );

    res.json({ courses: enrichedCourses });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get course by ID
router.get('/:courseId', async (req, res) => {
  try {
    const { courseId } = req.params;
    
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const course = courseDoc.data();
    const institutionDoc = await db.collection('institutions').doc(course.institutionId).get();
    
    res.json({
      course: {
        ...course,
        institution: institutionDoc.exists ? institutionDoc.data() : null
      }
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;