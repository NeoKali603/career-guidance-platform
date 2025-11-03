import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  Button,
  Tabs,
  Tab,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton
} from '@mui/material';
import {
  Add as AddIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { institutionAPI, getInstitutionApplications } from '../../services/api';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const InstitutionDashboard = () => {
  const { userProfile, logout } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [applications, setApplications] = useState([]);
  const [institutionProfile, setInstitutionProfile] = useState(null);
  const [addCourseDialog, setAddCourseDialog] = useState(false);
  const [addFacultyDialog, setAddFacultyDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Form states
  const [courseForm, setCourseForm] = useState({
    name: '',
    facultyId: '',
    duration: '',
    requirements: '',
    description: '',
    seats: ''
  });

  const [facultyForm, setFacultyForm] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    fetchApplications();
    fetchInstitutionProfile();
  }, []);

  const fetchApplications = async () => {
    try {
      const data = await getInstitutionApplications();
      setApplications(data.applications || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      setMessage('Error loading applications');
    }
  };

  const fetchInstitutionProfile = async () => {
    try {
      const response = await institutionAPI.getProfile();
      setInstitutionProfile(response.data.institution);
    } catch (error) {
      console.error('Error fetching institution profile:', error);
      setMessage('Error loading institution profile');
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleCourseFormChange = (e) => {
    setCourseForm({
      ...courseForm,
      [e.target.name]: e.target.value
    });
  };

  const handleFacultyFormChange = (e) => {
    setFacultyForm({
      ...facultyForm,
      [e.target.name]: e.target.value
    });
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await institutionAPI.addCourse(courseForm);
      setMessage('Course added successfully!');
      setAddCourseDialog(false);
      setCourseForm({
        name: '',
        facultyId: '',
        duration: '',
        requirements: '',
        description: '',
        seats: ''
      });
      fetchInstitutionProfile(); // Refresh profile to get updated courses
    } catch (error) {
      setMessage('Error adding course: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAddFaculty = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await institutionAPI.addFaculty(facultyForm);
      setMessage('Faculty added successfully!');
      setAddFacultyDialog(false);
      setFacultyForm({
        name: '',
        description: ''
      });
      fetchInstitutionProfile(); // Refresh profile to get updated faculties
    } catch (error) {
      setMessage('Error adding faculty: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleApplicationStatus = async (applicationId, status) => {
    setLoading(true);
    try {
      await institutionAPI.updateApplicationStatus({
        applicationId,
        status
      });
      setMessage(`Application ${status} successfully!`);
      fetchApplications(); // Refresh applications
    } catch (error) {
      setMessage('Error updating application: ' + (error.response?.data?.error || error.message));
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
            Institution Dashboard - {institutionProfile?.name || userProfile?.name || 'Loading...'}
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
        <Tab label="Overview" />
        <Tab label="Applications" />
        <Tab label="Courses" />
        <Tab label="Faculties" />
        <Tab label="Profile" />
      </Tabs>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <TabPanel value={tabValue} index={0}>
          <Typography variant="h4" gutterBottom>
            Institution Overview
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card className="card-hover">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Total Applications
                  </Typography>
                  <Typography variant="h4">
                    {applications.length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card className="card-hover">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Pending Applications
                  </Typography>
                  <Typography variant="h4">
                    {applications.filter(app => app.status === 'pending').length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card className="card-hover">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Total Courses
                  </Typography>
                  <Typography variant="h4">
                    {institutionProfile?.courses?.length || 0}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="h4" gutterBottom>
            Student Applications
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Student Name</TableCell>
                  <TableCell>Course</TableCell>
                  <TableCell>Applied Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {applications.map((application) => (
                  <TableRow key={application.id}>
                    <TableCell>{application.studentName}</TableCell>
                    <TableCell>{application.courseName}</TableCell>
                    <TableCell>
                      {new Date(application.appliedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={application.status} 
                        color={getStatusColor(application.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {application.status === 'pending' && (
                        <>
                          <IconButton 
                            size="small" 
                            onClick={() => handleApplicationStatus(application.id, 'admitted')}
                            color="success"
                            disabled={loading}
                          >
                            <ApproveIcon />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            onClick={() => handleApplicationStatus(application.id, 'rejected')}
                            color="error"
                            disabled={loading}
                          >
                            <RejectIcon />
                          </IconButton>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">
              Courses
            </Typography>
            <Button 
              variant="contained" 
              startIcon={<AddIcon />}
              onClick={() => setAddCourseDialog(true)}
            >
              Add Course
            </Button>
          </Box>
          
          <Grid container spacing={3}>
            {institutionProfile?.courses?.map((course) => (
              <Grid item xs={12} md={6} key={course.id}>
                <Card className="card-hover">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {course.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Duration: {course.duration}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {course.description}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Chip 
                        label={`${course.seats} seats`} 
                        size="small" 
                        variant="outlined" 
                      />
                      <Chip 
                        label={`${course.applied || 0} applied`} 
                        size="small" 
                        color="primary" 
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">
              Faculties
            </Typography>
            <Button 
              variant="contained" 
              startIcon={<AddIcon />}
              onClick={() => setAddFacultyDialog(true)}
            >
              Add Faculty
            </Button>
          </Box>

          <Grid container spacing={3}>
            {institutionProfile?.faculties?.map((faculty) => (
              <Grid item xs={12} md={6} key={faculty.id}>
                <Card className="card-hover">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {faculty.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {faculty.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={4}>
          <Typography variant="h4" gutterBottom>
            Institution Profile
          </Typography>
          {institutionProfile && (
            <Card>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      Institution Name
                    </Typography>
                    <Typography variant="body1">
                      {institutionProfile.name}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      Email
                    </Typography>
                    <Typography variant="body1">
                      {institutionProfile.email}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      Phone
                    </Typography>
                    <Typography variant="body1">
                      {institutionProfile.phone}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      Type
                    </Typography>
                    <Typography variant="body1">
                      {institutionProfile.type}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Address
                    </Typography>
                    <Typography variant="body1">
                      {institutionProfile.address}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Description
                    </Typography>
                    <Typography variant="body1">
                      {institutionProfile.description}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}
        </TabPanel>
      </Container>

      {/* Add Course Dialog */}
      <Dialog open={addCourseDialog} onClose={() => setAddCourseDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Course</DialogTitle>
        <form onSubmit={handleAddCourse}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              name="name"
              label="Course Name"
              fullWidth
              variant="outlined"
              value={courseForm.name}
              onChange={handleCourseFormChange}
              required
            />
            <TextField
              margin="dense"
              name="duration"
              label="Duration (e.g., 4 years)"
              fullWidth
              variant="outlined"
              value={courseForm.duration}
              onChange={handleCourseFormChange}
              required
            />
            <TextField
              margin="dense"
              name="seats"
              label="Available Seats"
              type="number"
              fullWidth
              variant="outlined"
              value={courseForm.seats}
              onChange={handleCourseFormChange}
              required
            />
            <TextField
              margin="dense"
              name="requirements"
              label="Requirements"
              multiline
              rows={2}
              fullWidth
              variant="outlined"
              value={courseForm.requirements}
              onChange={handleCourseFormChange}
            />
            <TextField
              margin="dense"
              name="description"
              label="Description"
              multiline
              rows={3}
              fullWidth
              variant="outlined"
              value={courseForm.description}
              onChange={handleCourseFormChange}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddCourseDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Adding...' : 'Add Course'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Add Faculty Dialog */}
      <Dialog open={addFacultyDialog} onClose={() => setAddFacultyDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Faculty</DialogTitle>
        <form onSubmit={handleAddFaculty}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              name="name"
              label="Faculty Name"
              fullWidth
              variant="outlined"
              value={facultyForm.name}
              onChange={handleFacultyFormChange}
              required
            />
            <TextField
              margin="dense"
              name="description"
              label="Description"
              multiline
              rows={3}
              fullWidth
              variant="outlined"
              value={facultyForm.description}
              onChange={handleFacultyFormChange}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddFacultyDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Adding...' : 'Add Faculty'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default InstitutionDashboard;