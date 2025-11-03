import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  AppBar,
  Toolbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { publicAPI, studentAPI } from '../services/api';

const CourseDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      const response = await publicAPI.getCourse(courseId);
      setCourse(response.data.course);
    } catch (error) {
      console.error('Error fetching course details:', error);
      setMessage('Error loading course details');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyClick = () => {
    if (!userProfile) {
      navigate('/login');
      return;
    }
    setApplyDialogOpen(true);
  };

  const handleApplySubmit = async () => {
    if (!userProfile || userProfile.role !== 'student') {
      setMessage('Only students can apply for courses');
      return;
    }

    setApplying(true);
    try {
      await studentAPI.applyForCourse({
        institutionId: course.institutionId,
        courseId: course.id,
        facultyId: course.facultyId
      });
      setMessage('Application submitted successfully!');
      setApplyDialogOpen(false);
    } catch (error) {
      setMessage('Error submitting application: ' + (error.response?.data?.error || error.message));
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <Container>
        <Typography>Loading course details...</Typography>
      </Container>
    );
  }

  if (!course) {
    return (
      <Container>
        <Typography>Course not found</Typography>
      </Container>
    );
  }

  return (
    <Box>
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Course Details
          </Typography>
          <Button color="inherit" onClick={() => navigate('/explore')}>
            Back to Explore
          </Button>
          <Button color="inherit" onClick={() => navigate('/')}>
            Home
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {message && (
          <Alert severity={message.includes('Error') ? 'error' : 'success'} sx={{ mb: 2 }}>
            {message}
          </Alert>
        )}

        <Grid container spacing={4}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h4" gutterBottom>
                  {course.name}
                </Typography>
                
                <Box sx={{ mb: 3 }}>
                  <Chip 
                    label={course.institution?.name} 
                    color="primary" 
                    variant="outlined"
                    sx={{ mr: 1, mb: 1 }}
                  />
                  <Chip 
                    label={course.duration} 
                    variant="outlined"
                    sx={{ mr: 1, mb: 1 }}
                  />
                  <Chip 
                    label={`${course.seats} seats`} 
                    variant="outlined"
                    sx={{ mr: 1, mb: 1 }}
                  />
                  <Chip 
                    label={`${course.applied || 0} applied`} 
                    color="info"
                    sx={{ mb: 1 }}
                  />
                </Box>

                <Typography variant="h6" gutterBottom>
                  Course Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {course.description || 'No description available for this course.'}
                </Typography>

                {course.requirements && (
                  <>
                    <Typography variant="h6" gutterBottom>
                      Requirements
                    </Typography>
                    <Typography variant="body1" paragraph>
                      {course.requirements}
                    </Typography>
                  </>
                )}

                <Box sx={{ mt: 3 }}>
                  <Button 
                    variant="contained" 
                    size="large"
                    onClick={handleApplyClick}
                    disabled={userProfile?.role !== 'student'}
                  >
                    {userProfile?.role === 'student' ? 'Apply Now' : 'Login as Student to Apply'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Institution Information
                </Typography>
                
                {course.institution && (
                  <>
                    <Typography variant="body1" gutterBottom>
                      <strong>Name:</strong> {course.institution.name}
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      <strong>Email:</strong> {course.institution.email}
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      <strong>Phone:</strong> {course.institution.phone}
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      <strong>Address:</strong> {course.institution.address}
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      <strong>Type:</strong> {course.institution.type}
                    </Typography>
                    
                    {course.institution.website && (
                      <Button 
                        variant="outlined" 
                        fullWidth 
                        sx={{ mt: 2 }}
                        onClick={() => window.open(course.institution.website, '_blank')}
                      >
                        Visit Website
                      </Button>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Apply Dialog */}
      <Dialog open={applyDialogOpen} onClose={() => setApplyDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Apply for {course.name}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            You are about to apply for <strong>{course.name}</strong> at <strong>{course.institution?.name}</strong>.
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
            disabled={applying}
          >
            {applying ? 'Applying...' : 'Confirm Application'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CourseDetails;