// backend/src/services/notificationService.js
const { db } = require('../config/firebaseConfig');

class NotificationService {
  static async notifyStudentForJob(studentId, job) {
    const notification = {
      id: db.collection('notifications').doc().id,
      studentId,
      type: 'job_opportunity',
      title: 'New Job Opportunity',
      message: `A new job matching your profile: ${job.title}`,
      jobId: job.id,
      read: false,
      createdAt: new Date()
    };

    await db.collection('notifications').doc(notification.id).set(notification);
  }

  static async getStudentNotifications(studentId) {
    const snapshot = await db.collection('notifications')
      .where('studentId', '==', studentId)
      .orderBy('createdAt', 'desc')
      .get();
    
    return snapshot.docs.map(doc => doc.data());
  }
}

module.exports = NotificationService;