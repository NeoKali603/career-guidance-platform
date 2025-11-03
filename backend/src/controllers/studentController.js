const { db } = require('../config/firebaseConfig');
const { validationResult } = require('express-validator');

const studentController = {
  // Apply for a course
  applyForCourse: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { institutionId, courseId, facultyId } = req.body;
      const studentId = req.user.uid;

      // Check if student has already applied to 2 courses in this institution
      const studentDoc = await db.collection('students').doc(studentId).get();
      const studentData = studentDoc.data();
      
      const institutionApplications = studentData.applications?.filter(
        app => app.institutionId === institutionId
      ) || [];

      if (institutionApplications.length >= 2) {
        return res.status(400).json({ 
          error: 'Maximum 2 applications per institution allowed' 
        });
      }

      // Check if course exists
      const courseDoc = await db.collection('courses').doc(courseId).get();
      if (!courseDoc.exists) {
        return res.status(404).json({ error: 'Course not found' });
      }

      const courseData = courseDoc.data();

      // Check if student already applied to this course
      const existingApplication = studentData.applications?.find(
        app => app.courseId === courseId && app.institutionId === institutionId
      );

      if (existingApplication) {
        return res.status(400).json({ 
          error: 'You have already applied to this course' 
        });
      }

      // Create application
      const applicationId = db.collection('applications').doc().id;
      const application = {
        id: applicationId,
        studentId,
        studentName: req.user.name,
        studentEmail: req.user.email,
        institutionId,
        facultyId,
        courseId,
        courseName: courseData.name,
        status: 'pending',
        appliedAt: new Date(),
        documents: [],
        updatedAt: new Date()
      };

      // Update student applications
      await db.collection('students').doc(studentId).update({
        applications: [...(studentData.applications || []), application],
        updatedAt: new Date()
      });

      // Create application record
      await db.collection('applications').doc(applicationId).set(application);

      // Update course application count
      await db.collection('courses').doc(courseId).update({
        applied: (courseData.applied || 0) + 1
      });

      res.status(201).json({ 
        message: 'Application submitted successfully',
        application 
      });
    } catch (error) {
      console.error('Application error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get student applications
  getApplications: async (req, res) => {
    try {
      const studentId = req.user.uid;
      
      const studentDoc = await db.collection('students').doc(studentId).get();
      const studentData = studentDoc.data();

      const applications = studentData.applications || [];

      // Enrich applications with course and institution data
      const enrichedApplications = await Promise.all(
        applications.map(async (app) => {
          const [courseDoc, institutionDoc] = await Promise.all([
            db.collection('courses').doc(app.courseId).get(),
            db.collection('institutions').doc(app.institutionId).get()
          ]);

          return {
            ...app,
            course: courseDoc.exists ? courseDoc.data() : null,
            institution: institutionDoc.exists ? institutionDoc.data() : null
          };
        })
      );

      res.json({ applications: enrichedApplications });
    } catch (error) {
      console.error('Get applications error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Upload transcripts
  uploadTranscripts: async (req, res) => {
    try {
      const studentId = req.user.uid;
      const { transcriptUrl, certificates } = req.body;

      const transcriptData = {
        transcriptUrl,
        certificates: certificates || [],
        uploadedAt: new Date(),
        verified: false
      };

      await db.collection('students').doc(studentId).update({
        transcripts: [...transcriptData],
        updatedAt: new Date()
      });

      res.json({ 
        message: 'Transcripts uploaded successfully',
        transcript: transcriptData 
      });
    } catch (error) {
      console.error('Transcript upload error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get student profile
  getProfile: async (req, res) => {
    try {
      const studentId = req.user.uid;
      
      const studentDoc = await db.collection('students').doc(studentId).get();
      if (!studentDoc.exists) {
        return res.status(404).json({ error: 'Student not found' });
      }

      res.json({ profile: studentDoc.data() });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Update student profile
  updateProfile: async (req, res) => {
    try {
      const studentId = req.user.uid;
      const updateData = req.body;

      await db.collection('students').doc(studentId).update({
        ...updateData,
        updatedAt: new Date()
      });

      await db.collection('users').doc(studentId).update({
        ...updateData,
        updatedAt: new Date()
      });

      res.json({ message: 'Profile updated successfully' });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = studentController;