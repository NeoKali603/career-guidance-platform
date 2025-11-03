const { db } = require('../config/firebaseConfig');
const { validationResult } = require('express-validator');

const institutionController = {
  // Add faculty
  addFaculty: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, description } = req.body;
      const institutionId = req.user.institutionId;

      const facultyId = db.collection('faculties').doc().id;
      const faculty = {
        id: facultyId,
        institutionId,
        name,
        description,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await db.collection('faculties').doc(facultyId).set(faculty);

      // Add to institution's faculties array
      const institutionDoc = await db.collection('institutions').doc(institutionId).get();
      const institutionData = institutionDoc.data();
      
      await db.collection('institutions').doc(institutionId).update({
        faculties: [...(institutionData.faculties || []), faculty],
        updatedAt: new Date()
      });

      res.status(201).json({ 
        message: 'Faculty added successfully',
        faculty 
      });
    } catch (error) {
      console.error('Add faculty error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Add course
  addCourse: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, facultyId, duration, requirements, description, seats } = req.body;
      const institutionId = req.user.institutionId;

      const courseId = db.collection('courses').doc().id;
      const course = {
        id: courseId,
        institutionId,
        facultyId,
        name,
        duration,
        requirements,
        description,
        seats: parseInt(seats),
        applied: 0,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await db.collection('courses').doc(courseId).set(course);

      // Add to institution's courses array
      const institutionDoc = await db.collection('institutions').doc(institutionId).get();
      const institutionData = institutionDoc.data();
      
      await db.collection('institutions').doc(institutionId).update({
        courses: [...(institutionData.courses || []), course],
        updatedAt: new Date()
      });

      res.status(201).json({ 
        message: 'Course added successfully',
        course 
      });
    } catch (error) {
      console.error('Add course error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get institution applications
  getApplications: async (req, res) => {
    try {
      const institutionId = req.user.institutionId;

      const applicationsSnapshot = await db.collection('applications')
        .where('institutionId', '==', institutionId)
        .get();

      const applications = applicationsSnapshot.docs.map(doc => doc.data());

      res.json({ applications });
    } catch (error) {
      console.error('Get applications error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Update application status
  updateApplicationStatus: async (req, res) => {
    try {
      const { applicationId, status } = req.body;
      const institutionId = req.user.institutionId;

      const applicationDoc = await db.collection('applications').doc(applicationId).get();
      if (!applicationDoc.exists) {
        return res.status(404).json({ error: 'Application not found' });
      }

      const application = applicationDoc.data();
      if (application.institutionId !== institutionId) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Update application status
      await db.collection('applications').doc(applicationId).update({
        status,
        updatedAt: new Date()
      });

      // Update student's application status
      const studentDoc = await db.collection('students').doc(application.studentId).get();
      const studentData = studentDoc.data();
      
      const updatedApplications = studentData.applications.map(app => 
        app.id === applicationId ? { ...app, status } : app
      );

      await db.collection('students').doc(application.studentId).update({
        applications: updatedApplications,
        updatedAt: new Date()
      });

      res.json({ 
        message: `Application ${status} successfully`,
        application: { ...application, status }
      });
    } catch (error) {
      console.error('Update application status error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get institution profile
  getProfile: async (req, res) => {
    try {
      const institutionId = req.user.institutionId;
      
      const institutionDoc = await db.collection('institutions').doc(institutionId).get();
      if (!institutionDoc.exists) {
        return res.status(404).json({ error: 'Institution not found' });
      }

      res.json({ institution: institutionDoc.data() });
    } catch (error) {
      console.error('Get institution profile error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = institutionController;