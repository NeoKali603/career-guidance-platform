import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  AppBar,
  Toolbar,
  Tabs,
  Tab,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { 
  getStudentApplications, 
  getAvailableCourses, 
  studentAPI 
} from '../../services/api';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const StudentDashboard = () => {
  const { userProfile, logout, refreshUserProfile } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [applications, setApplications] = useState([]);
  const [courses, setCourses] = useState([]);
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [transcriptDialogOpen, setTranscriptDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [transcriptForm, setTranscriptForm] = useState({
    transcriptUrl: '',
    certificates: ''
  });

  useEffect(() => {
    fetchApplications();
    fetchCourses();
  }, []);

  const fetchApplications = async () => {
    try {
      const data = await getStudentApplications();
      setApplications(data.applications || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      setMessage('Error loading applications');
    }
  };

  const fetchCourses = async () => {
    try {
      const data = await getAvailableCourses();
      setCourses(data.courses || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setMessage('Error loading courses');
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleApplyClick = (course) => {
    setSelectedCourse(course);
    setApplyDialogOpen(true);
  };

  const handleApplySubmit = async () => {
    if (!selectedCourse) return;

    setLoading(true);
    try {
      await studentAPI.applyForCourse({
        institutionId: selectedCourse.institutionId,
        courseId: selectedCourse.id,
        facultyId: selectedCourse.facultyId
      });

      setMessage('Application submitted successfully!');
      setApplyDialogOpen(false);
      setSelectedCourse(null);
      fetchApplications(); // Refresh applications
      refreshUserProfile(); // Refresh user data
    } catch (error) {
      setMessage('Error submitting application: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleTranscriptSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await studentAPI.uploadTranscripts({
        transcriptUrl: transcriptForm.transcriptUrl,
        certificates: transcriptForm.certificates ? transcriptForm.certificates.split(',') : []
      });
      setMessage('Transcripts uploaded successfully!');
      setTranscriptDialogOpen(false);
      setTranscriptForm({ transcriptUrl: '', certificates: '' });
      refreshUserProfile();
    } catch (error) {
      setMessage('Error uploading transcripts: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'admitted': return 'success';
      case 'rejected': return 'error';
      case 'pending': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Box>
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Student Dashboard - Welcome, {userProfile?.name}
          </Typography>
          <Button color="inherit" onClick={() => window.location.href = '/'}>
            Home
          </Button>
          <Button color="inherit" onClick={logout}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      {message && (
        <Alert 
          severity={message.includes('Error') ? 'error' : 'success'} 
          sx={{ mt: 2, mx: 2 }}
          onClose={() => setMessage('')}
        >
          {message}
        </Alert>
      )}

      <Tabs value={tabValue} onChange={handleTabChange} centered sx={{ mt: 2 }}>
        <Tab label="Dashboard" />
        <Tab label="Apply for Courses" />
        <Tab label="My Applications" />
        <Tab label="Upload Transcripts" />
        <Tab label="Profile" />
      </Tabs>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <TabPanel value={tabValue} index={0}>
          <Typography variant="h4" gutterBottom>
            Student Dashboard
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card className="card-hover">
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Pending Applications
                  </Typography>
                  <Typography variant="h3" color="primary">
                    {applications.filter(app => app.status === 'pending').length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card className="card-hover">
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Admitted Programs
                  </Typography>
                  <Typography variant="h3" color="success.main">
                    {applications.filter(app => app.status === 'admitted').length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card className="card-hover">
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Available Courses
                  </Typography>
                  <Typography variant="h3" color="info.main">
                    {courses.length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="h4" gutterBottom>
            Available Courses
          </Typography>
          <Grid container spacing={3}>
            {courses.map((course) => (
              <Grid item xs={12} md={6} key={course.id}>
                <Card className="card-hover">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {course.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {course.institution?.name}
                    </Typography>
                    <Typography variant="body2" gutterBottom>
                      Duration: {course.duration}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {course.description}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Chip 
                        label={`${course.applied || 0} applied`} 
                        size="small" 
                        variant="outlined" 
                      />
                      <Button 
                        variant="contained" 
                        size="small"
                        onClick={() => handleApplyClick(course)}
                      >
                        Apply Now
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography variant="h4" gutterBottom>
            My Applications
          </Typography>
          {applications.length === 0 ? (
            <Alert severity="info">
              You haven't applied to any courses yet.
            </Alert>
          ) : (
            <Grid container spacing={2}>
              {applications.map((application) => (
                <Grid item xs={12} key={application.id}>
                  <Card className="card-hover">
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                          <Typography variant="h6">
                            {application.courseName || application.course?.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {application.institution?.name}
                          </Typography>
                          <Typography variant="body2">
                            Applied: {new Date(application.appliedAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                        <Chip 
                          label={application.status} 
                          color={getStatusColor(application.status)}
                          variant="filled"
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Typography variant="h4" gutterBottom>
            Upload Transcripts
          </Typography>
          <Card>
            <CardContent>
              <Typography variant="body1" gutterBottom>
                Upload your academic transcripts and certificates for job applications.
              </Typography>
              <Button 
                variant="contained" 
                sx={{ mt: 2 }}
                onClick={() => setTranscriptDialogOpen(true)}
              >
                Upload Transcripts
              </Button>
              
              {userProfile?.transcripts && userProfile.transcripts.length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Uploaded Documents
                  </Typography>
                  {userProfile.transcripts.map((doc, index) => (
                    <Chip 
                      key={index}
                      label={doc.transcriptUrl ? 'Transcript' : 'Certificate'} 
                      variant="outlined"
                      sx={{ mr: 1, mb: 1 }}
                    />
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value={tabValue} index={4}>
          <Typography variant="h4" gutterBottom>
            Student Profile
          </Typography>
          <Card>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Full Name
                  </Typography>
                  <Typography variant="body1">
                    {userProfile?.name}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1">
                    {userProfile?.email}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    High School
                  </Typography>
                  <Typography variant="body1">
                    {userProfile?.highSchool || 'Not specified'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Graduation Year
                  </Typography>
                  <Typography variant="body1">
                    {userProfile?.graduationYear || 'Not specified'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Phone
                  </Typography>
                  <Typography variant="body1">
                    {userProfile?.phone || 'Not specified'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Address
                  </Typography>
                  <Typography variant="body1">
                    {userProfile?.address || 'Not specified'}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </TabPanel>
      </Container>

      {/* Apply Dialog */}
      <Dialog open={applyDialogOpen} onClose={() => setApplyDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Apply for {selectedCourse?.name}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            You are about to apply for <strong>{selectedCourse?.name}</strong> at <strong>{selectedCourse?.institution?.name}</strong>.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please confirm your application. You can apply to maximum 2 courses per institution.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApplyDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleApplySubmit} 
            variant="contained" 
            disabled={loading}
          >
            {loading ? 'Applying...' : 'Confirm Application'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Transcript Upload Dialog */}
      <Dialog open={transcriptDialogOpen} onClose={() => setTranscriptDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Transcripts and Certificates</DialogTitle>
        <form onSubmit={handleTranscriptSubmit}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Transcript URL"
              fullWidth
              variant="outlined"
              value={transcriptForm.transcriptUrl}
              onChange={(e) => setTranscriptForm({...transcriptForm, transcriptUrl: e.target.value})}
              placeholder="https://example.com/transcript.pdf"
              required
            />
            <TextField
              margin="dense"
              label="Certificates (comma separated)"
              fullWidth
              variant="outlined"
              value={transcriptForm.certificates}
              onChange={(e) => setTranscriptForm({...transcriptForm, certificates: e.target.value})}
              placeholder="cert1.pdf, cert2.pdf"
              helperText="Enter certificate URLs separated by commas"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setTranscriptDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Uploading...' : 'Upload Documents'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default StudentDashboard;