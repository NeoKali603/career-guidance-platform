import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  registerStudent: (studentData) => api.post('/auth/register/student', studentData),
  registerInstitution: (institutionData) => api.post('/auth/register/institution', institutionData),
  getProfile: () => api.get('/auth/profile'),
};

// Student API
export const studentAPI = {
  getApplications: () => api.get('/student/applications'),
  applyForCourse: (applicationData) => api.post('/student/apply', applicationData),
  uploadTranscripts: (transcriptData) => api.put('/student/transcripts', transcriptData),
  getProfile: () => api.get('/student/profile'),
  updateProfile: (profileData) => api.put('/student/profile', profileData),
};

// Institution API
export const institutionAPI = {
  register: (institutionData) => api.post('/institution/register', institutionData),
  addFaculty: (facultyData) => api.post('/institution/faculties', facultyData),
  addCourse: (courseData) => api.post('/institution/courses', courseData),
  getApplications: () => api.get('/institution/applications'),
  updateApplicationStatus: (statusData) => api.put('/institution/applications/status', statusData),
  getProfile: () => api.get('/institution/profile'),
};

// Admin API
export const adminAPI = {
  getInstitutions: () => api.get('/admin/institutions'),
  manageInstitution: (institutionId, action) => api.put(`/admin/institutions/${institutionId}`, { action }),
  getCompanies: () => api.get('/admin/companies'),
  manageCompany: (companyId, action) => api.put(`/admin/companies/${companyId}`, { action }),
  getReports: () => api.get('/admin/reports'),
};

// Public API
export const publicAPI = {
  getCourses: () => api.get('/courses'),
  getCourse: (courseId) => api.get(`/courses/${courseId}`),
  getInstitutions: () => api.get('/institutions'),
  getInstitution: (institutionId) => api.get(`/institutions/${institutionId}`),
};

// Company API
export const companyAPI = {
  register: (companyData) => api.post('/company/register', companyData),
  postJob: (jobData) => api.post('/company/jobs', jobData),
  getJobs: () => api.get('/company/jobs'),
  getApplicants: () => api.get('/company/applicants'),
  getProfile: () => api.get('/company/profile'),
};

// Export functions for components
export const getUserProfile = () => authAPI.getProfile().then(res => res.data.profile);
export const getStudentApplications = () => studentAPI.getApplications().then(res => res.data);
export const getAvailableCourses = () => publicAPI.getCourses().then(res => res.data);
export const getInstitutionApplications = () => institutionAPI.getApplications().then(res => res.data);
export const getAdminReports = () => adminAPI.getReports().then(res => res.data);
export const getAdminInstitutions = () => adminAPI.getInstitutions().then(res => res.data);
export const getAdminCompanies = () => adminAPI.getCompanies().then(res => res.data);

export default api;