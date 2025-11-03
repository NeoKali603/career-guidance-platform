const User = require('./User');

class Student extends User {
  constructor(data) {
    super(data);
    this.highSchool = data.highSchool;
    this.graduationYear = data.graduationYear;
    this.dateOfBirth = data.dateOfBirth;
    this.gender = data.gender;
    this.nationality = data.nationality;
    this.applications = data.applications || [];
    this.transcripts = data.transcripts || [];
    this.jobApplications = data.jobApplications || [];
    this.workExperience = data.workExperience || [];
    this.certificates = data.certificates || [];
  }

  toFirestore() {
    return {
      ...super.toFirestore(),
      highSchool: this.highSchool,
      graduationYear: this.graduationYear,
      dateOfBirth: this.dateOfBirth,
      gender: this.gender,
      nationality: this.nationality,
      applications: this.applications,
      transcripts: this.transcripts,
      jobApplications: this.jobApplications,
      workExperience: this.workExperience,
      certificates: this.certificates
    };
  }
}

module.exports = Student;