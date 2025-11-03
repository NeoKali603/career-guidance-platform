const { db } = require('../config/firebaseConfig');

const adminController = {
  // Get all institutions
  getInstitutions: async (req, res) => {
    try {
      const institutionsSnapshot = await db.collection('institutions').get();
      const institutions = institutionsSnapshot.docs.map(doc => doc.data());

      res.json({ institutions });
    } catch (error) {
      console.error('Get institutions error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Manage institution status
  manageInstitution: async (req, res) => {
    try {
      const { institutionId } = req.params;
      const { action } = req.body;

      const institutionDoc = await db.collection('institutions').doc(institutionId).get();
      if (!institutionDoc.exists) {
        return res.status(404).json({ error: 'Institution not found' });
      }

      let newStatus;
      switch (action) {
        case 'approve':
          newStatus = 'active';
          break;
        case 'suspend':
          newStatus = 'suspended';
          break;
        case 'reject':
          newStatus = 'rejected';
          break;
        default:
          return res.status(400).json({ error: 'Invalid action' });
      }

      await db.collection('institutions').doc(institutionId).update({
        status: newStatus,
        updatedAt: new Date()
      });

      res.json({ 
        message: `Institution ${action}d successfully`,
        status: newStatus 
      });
    } catch (error) {
      console.error('Manage institution error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get all companies
  getCompanies: async (req, res) => {
    try {
      const companiesSnapshot = await db.collection('companies').get();
      const companies = companiesSnapshot.docs.map(doc => doc.data());

      res.json({ companies });
    } catch (error) {
      console.error('Get companies error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Manage company status
  manageCompany: async (req, res) => {
    try {
      const { companyId } = req.params;
      const { action } = req.body;

      const companyDoc = await db.collection('companies').doc(companyId).get();
      if (!companyDoc.exists) {
        return res.status(404).json({ error: 'Company not found' });
      }

      let newStatus;
      switch (action) {
        case 'approve':
          newStatus = 'active';
          break;
        case 'suspend':
          newStatus = 'suspended';
          break;
        case 'reject':
          newStatus = 'rejected';
          break;
        default:
          return res.status(400).json({ error: 'Invalid action' });
      }

      await db.collection('companies').doc(companyId).update({
        status: newStatus,
        updatedAt: new Date()
      });

      res.json({ 
        message: `Company ${action}d successfully`,
        status: newStatus 
      });
    } catch (error) {
      console.error('Manage company error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get system reports
  getReports: async (req, res) => {
    try {
      const [
        studentsSnapshot,
        institutionsSnapshot,
        companiesSnapshot,
        applicationsSnapshot,
        coursesSnapshot
      ] = await Promise.all([
        db.collection('students').get(),
        db.collection('institutions').get(),
        db.collection('companies').get(),
        db.collection('applications').get(),
        db.collection('courses').get()
      ]);

      const reports = {
        totalStudents: studentsSnapshot.size,
        totalInstitutions: institutionsSnapshot.size,
        totalCompanies: companiesSnapshot.size,
        totalApplications: applicationsSnapshot.size,
        totalCourses: coursesSnapshot.size,
        applicationStatus: {
          pending: applicationsSnapshot.docs.filter(doc => doc.data().status === 'pending').length,
          admitted: applicationsSnapshot.docs.filter(doc => doc.data().status === 'admitted').length,
          rejected: applicationsSnapshot.docs.filter(doc => doc.data().status === 'rejected').length
        },
        institutionStatus: {
          active: institutionsSnapshot.docs.filter(doc => doc.data().status === 'active').length,
          pending: institutionsSnapshot.docs.filter(doc => doc.data().status === 'pending').length,
          suspended: institutionsSnapshot.docs.filter(doc => doc.data().status === 'suspended').length
        }
      };

      res.json({ reports });
    } catch (error) {
      console.error('Get reports error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = adminController;