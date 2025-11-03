// backend/src/services/matchingService.js
const { db } = require('../config/firebaseConfig');

class MatchingService {
  static async findQualifiedApplicants(job) {
    const studentsSnapshot = await db.collection('students').get();
    const qualifiedStudents = [];

    for (const doc of studentsSnapshot.docs) {
      const student = doc.data();
      const score = await this.calculateMatchScore(student, job);
      
      if (score >= 0.7) { // 70% match threshold
        qualifiedStudents.push({
          student,
          matchScore: score
        });
      }
    }

    return qualifiedStudents.sort((a, b) => b.matchScore - a.matchScore);
  }

  static async calculateMatchScore(student, job) {
    let score = 0;
    const maxScore = 100;

    // Academic performance matching
    if (student.transcripts?.length > 0) {
      score += 30;
    }

    // Certificate matching
    const certMatches = student.certificates?.filter(cert => 
      job.requiredCertificates?.includes(cert.type)
    ).length || 0;
    score += (certMatches / job.requiredCertificates?.length || 1) * 30;

    // Experience matching
    if (student.experience >= job.minExperience) {
      score += 40;
    }

    return score / maxScore;
  }
}

module.exports = MatchingService;