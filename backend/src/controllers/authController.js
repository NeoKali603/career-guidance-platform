const { db, auth, usingMock, mockAuthenticate } = require('../config/firebaseConfig');
const { validationResult } = require('express-validator');

const authController = {
  // User login
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (usingMock) {
        // Mock login for development
        let userData;
        
        // Check if user exists
        const users = await db.getAll('users');
        const existingUser = users.find(u => u.email === email);
        
        if (existingUser) {
          userData = existingUser;
        } else {
          // Create mock user
          userData = await db.add('users', {
            email,
            name: email.split('@')[0],
            role: email.includes('admin') ? 'admin' : 
                  email.includes('institution') ? 'institution' : 
                  email.includes('company') ? 'company' : 'student',
            createdAt: new Date()
          });
        }
        
        // For mock, token is just the user ID
        const token = userData.id;
        
        res.json({
          message: 'Login successful',
          token,
          user: userData
        });
      } else {
        // Real Firebase login
        const userRecord = await auth.getUserByEmail(email);
        const userDoc = await db.collection('users').doc(userRecord.uid).get();
        
        if (!userDoc.exists) {
          return res.status(404).json({ error: 'User not found' });
        }

        const userData = userDoc.data();
        const token = await auth.createCustomToken(userRecord.uid);
        
        res.json({
          message: 'Login successful',
          token,
          user: userData
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      res.status(401).json({ error: 'Invalid credentials' });
    }
  },

  // Student registration
  registerStudent: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password, name, phone, address, highSchool, graduationYear, dateOfBirth, gender, nationality } = req.body;
      
      if (usingMock) {
        // Mock registration
        const userData = await db.add('users', {
          email,
          name,
          phone,
          address,
          highSchool,
          graduationYear,
          dateOfBirth,
          gender,
          nationality,
          role: 'student'
        });

        // Also add to students collection
        await db.add('students', {
          ...userData,
          applications: [],
          transcripts: [],
          jobApplications: []
        });

        const token = userData.id;

        res.status(201).json({ 
          message: 'Student registered successfully',
          token,
          user: userData
        });
      } else {
        // Real Firebase registration
        const userRecord = await auth.createUser({
          email,
          password,
          displayName: name,
          disabled: false
        });

        const userData = {
          uid: userRecord.uid,
          email,
          name,
          phone,
          address,
          highSchool,
          graduationYear,
          dateOfBirth,
          gender,
          nationality,
          role: 'student',
          createdAt: new Date(),
          updatedAt: new Date()
        };

        await db.collection('users').doc(userRecord.uid).set(userData);
        await db.collection('students').doc(userRecord.uid).set({
          ...userData,
          applications: [],
          transcripts: [],
          jobApplications: []
        });

        const token = await auth.createCustomToken(userRecord.uid);

        res.status(201).json({ 
          message: 'Student registered successfully',
          token,
          user: userData
        });
      }
    } catch (error) {
      console.error('Student registration error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Institution registration
  registerInstitution: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password, name, phone, address, description, website, type } = req.body;
      
      if (usingMock) {
        const userData = await db.add('users', {
          email,
          name,
          phone,
          address,
          description,
          website,
          type,
          role: 'institution'
        });

        const institutionData = await db.add('institutions', {
          ...userData,
          faculties: [],
          courses: [],
          status: 'pending'
        });

        // Update user with institution ID
        await db.update('users', userData.id, { institutionId: institutionData.id });

        const token = userData.id;

        res.status(201).json({ 
          message: 'Institution registered successfully',
          token,
          institution: institutionData
        });
      } else {
        // Real Firebase implementation
        const userRecord = await auth.createUser({
          email,
          password,
          displayName: name,
          disabled: false
        });

        const institutionId = db.collection('institutions').doc().id;
        
        const userData = {
          uid: userRecord.uid,
          email,
          name,
          role: 'institution',
          institutionId: institutionId,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        const institutionData = {
          id: institutionId,
          email,
          name,
          phone,
          address,
          description,
          website,
          type,
          faculties: [],
          courses: [],
          status: 'pending',
          createdAt: new Date(),
          updatedAt: new Date()
        };

        await db.collection('users').doc(userRecord.uid).set(userData);
        await db.collection('institutions').doc(institutionId).set(institutionData);

        const token = await auth.createCustomToken(userRecord.uid);

        res.status(201).json({ 
          message: 'Institution registered successfully',
          token,
          institution: institutionData
        });
      }
    } catch (error) {
      console.error('Institution registration error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get current user profile
  getProfile: async (req, res) => {
    try {
      const user = req.user;
      
      if (usingMock) {
        let profile = { ...user };

        // Get additional role-specific data
        if (user.role === 'student') {
          const students = await db.getAll('students');
          const studentData = students.find(s => s.id === user.uid);
          if (studentData) {
            profile = { ...profile, ...studentData };
          }
        } else if (user.role === 'institution') {
          const institutions = await db.getAll('institutions');
          const institutionData = institutions.find(i => i.id === user.institutionId);
          if (institutionData) {
            profile = { ...profile, ...institutionData };
          }
        }

        res.json({ profile });
      } else {
        // Real implementation
        let profile = { ...user };
        const userDoc = await db.collection('users').doc(user.uid).get();
        
        if (userDoc.exists) {
          profile = { ...profile, ...userDoc.data() };
        }

        // Get additional role-specific data
        if (user.role === 'student') {
          const studentDoc = await db.collection('students').doc(user.uid).get();
          if (studentDoc.exists) {
            profile = { ...profile, ...studentDoc.data() };
          }
        } else if (user.role === 'institution') {
          const institutionDoc = await db.collection('institutions').doc(user.institutionId).get();
          if (institutionDoc.exists) {
            profile = { ...profile, ...institutionDoc.data() };
          }
        }

        res.json({ profile });
      }
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = authController;