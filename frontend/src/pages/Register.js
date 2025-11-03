import React, { useState } from 'react';
import {
  Box,
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  Tabs,
  Tab,
  Link
} from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

const Register = () => {
  const [tabValue, setTabValue] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [studentForm, setStudentForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    phone: '',
    address: '',
    highSchool: '',
    graduationYear: new Date().getFullYear(),
    dateOfBirth: '',
    gender: '',
    nationality: ''
  });

  const [institutionForm, setInstitutionForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    phone: '',
    address: '',
    description: '',
    website: '',
    type: 'university'
  });

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setError('');
    setSuccess('');
  };

  const handleStudentChange = (e) => {
    setStudentForm({
      ...studentForm,
      [e.target.name]: e.target.value
    });
  };

  const handleInstitutionChange = (e) => {
    setInstitutionForm({
      ...institutionForm,
      [e.target.name]: e.target.value
    });
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (studentForm.password !== studentForm.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      // Register in Firebase Auth
      await register(studentForm.email, studentForm.password);
      
      // Register in backend
      const { confirmPassword, ...studentData } = studentForm;
      await authAPI.registerStudent(studentData);
      
      setSuccess('Student account created successfully! Redirecting...');
      setTimeout(() => navigate('/student'), 2000);
    } catch (error) {
      setError('Registration failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInstitutionSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (institutionForm.password !== institutionForm.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      await register(institutionForm.email, institutionForm.password);
      
      const { confirmPassword, ...institutionData } = institutionForm;
      await authAPI.registerInstitution(institutionData);
      
      setSuccess('Institution account created successfully! Awaiting admin approval.');
      setTimeout(() => navigate('/'), 3000);
    } catch (error) {
      setError('Registration failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="md">
      <Box
        sx={{
          marginTop: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ padding: 4, width: '100%' }}>
          <Typography component="h1" variant="h4" align="center" gutterBottom>
            Create Account
          </Typography>

          <Tabs value={tabValue} onChange={handleTabChange} centered sx={{ mb: 3 }}>
            <Tab label="Student" />
            <Tab label="Institution" />
          </Tabs>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {success}
            </Alert>
          )}

          {/* Student Registration Form */}
          {tabValue === 0 && (
            <Box component="form" onSubmit={handleStudentSubmit}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                <TextField
                  required
                  fullWidth
                  name="name"
                  label="Full Name"
                  value={studentForm.name}
                  onChange={handleStudentChange}
                />
                <TextField
                  required
                  fullWidth
                  name="email"
                  label="Email Address"
                  type="email"
                  value={studentForm.email}
                  onChange={handleStudentChange}
                />
                <TextField
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type="password"
                  value={studentForm.password}
                  onChange={handleStudentChange}
                />
                <TextField
                  required
                  fullWidth
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  value={studentForm.confirmPassword}
                  onChange={handleStudentChange}
                />
                <TextField
                  required
                  fullWidth
                  name="highSchool"
                  label="High School"
                  value={studentForm.highSchool}
                  onChange={handleStudentChange}
                />
                <TextField
                  required
                  fullWidth
                  name="graduationYear"
                  label="Graduation Year"
                  type="number"
                  value={studentForm.graduationYear}
                  onChange={handleStudentChange}
                />
                <TextField
                  fullWidth
                  name="phone"
                  label="Phone Number"
                  value={studentForm.phone}
                  onChange={handleStudentChange}
                />
                <TextField
                  fullWidth
                  name="address"
                  label="Address"
                  value={studentForm.address}
                  onChange={handleStudentChange}
                />
              </Box>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3 }}
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Register as Student'}
              </Button>
            </Box>
          )}

          {/* Institution Registration Form */}
          {tabValue === 1 && (
            <Box component="form" onSubmit={handleInstitutionSubmit}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                <TextField
                  required
                  fullWidth
                  name="name"
                  label="Institution Name"
                  value={institutionForm.name}
                  onChange={handleInstitutionChange}
                />
                <TextField
                  required
                  fullWidth
                  name="email"
                  label="Email Address"
                  type="email"
                  value={institutionForm.email}
                  onChange={handleInstitutionChange}
                />
                <TextField
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type="password"
                  value={institutionForm.password}
                  onChange={handleInstitutionChange}
                />
                <TextField
                  required
                  fullWidth
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  value={institutionForm.confirmPassword}
                  onChange={handleInstitutionChange}
                />
                <TextField
                  required
                  fullWidth
                  name="phone"
                  label="Phone Number"
                  value={institutionForm.phone}
                  onChange={handleInstitutionChange}
                />
                <TextField
                  required
                  fullWidth
                  name="address"
                  label="Address"
                  value={institutionForm.address}
                  onChange={handleInstitutionChange}
                />
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  name="description"
                  label="Description"
                  value={institutionForm.description}
                  onChange={handleInstitutionChange}
                />
                <TextField
                  fullWidth
                  name="website"
                  label="Website"
                  value={institutionForm.website}
                  onChange={handleInstitutionChange}
                />
              </Box>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3 }}
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Register as Institution'}
              </Button>
            </Box>
          )}

          <Box textAlign="center" sx={{ mt: 2 }}>
            <Link component={RouterLink} to="/login" variant="body2">
              Already have an account? Sign In
            </Link>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Register;