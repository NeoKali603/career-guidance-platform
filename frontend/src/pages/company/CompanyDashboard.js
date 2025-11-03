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
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  MenuItem,
  Alert
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { companyAPI } from '../../services/api';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const CompanyDashboard = () => {
  const { userProfile, logout } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [addJobDialog, setAddJobDialog] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [jobForm, setJobForm] = useState({
    title: '',
    department: '',
    location: '',
    type: 'full-time',
    description: '',
    requirements: '',
    salary: '',
    deadline: ''
  });

  useEffect(() => {
    fetchJobs();
    fetchApplicants();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await companyAPI.getJobs();
      setJobs(response.data.jobs || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setMessage('Error loading jobs');
    }
  };

  const fetchApplicants = async () => {
    try {
      const response = await companyAPI.getApplicants();
      setApplicants(response.data.applicants || []);
    } catch (error) {
      console.error('Error fetching applicants:', error);
      setMessage('Error loading applicants');
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleJobFormChange = (e) => {
    setJobForm({
      ...jobForm,
      [e.target.name]: e.target.value
    });
  };

  const handleAddJob = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await companyAPI.postJob(jobForm);
      setMessage('Job posted successfully!');
      setAddJobDialog(false);
      setJobForm({
        title: '',
        department: '',
        location: '',
        type: 'full-time',
        description: '',
        requirements: '',
        salary: '',
        deadline: ''
      });
      fetchJobs(); // Refresh jobs list
    } catch (error) {
      setMessage('Error posting job: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'closed': return 'error';
      case 'under review': return 'warning';
      case 'interview': return 'info';
      case 'hired': return 'success';
      default: return 'default';
    }
  };

  const getMatchScoreColor = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'error';
  };

  return (
    <Box>
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Company Dashboard - Welcome, {userProfile?.name}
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
        <Tab label="Job Postings" />
        <Tab label="Applicants" />
        <Tab label="Profile" />
      </Tabs>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <TabPanel value={tabValue} index={0}>
          <Typography variant="h4" gutterBottom>
            Company Overview
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Card className="card-hover">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Active Jobs
                  </Typography>
                  <Typography variant="h4">
                    {jobs.filter(job => job.status === 'active').length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card className="card-hover">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Total Applicants
                  </Typography>
                  <Typography variant="h4">
                    {applicants.length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card className="card-hover">
                <CardContent>
                  <Typography color="text.secondary" gutterBottom>
                    Interview Stage
                  </Typography>
                  <Typography variant="h4">
                    {applicants.filter(app => app.status === 'interview').length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">
              Job Postings
            </Typography>
            <Button 
              variant="contained" 
              startIcon={<AddIcon />}
              onClick={() => setAddJobDialog(true)}
            >
              Post New Job
            </Button>
          </Box>

          <Grid container spacing={3}>
            {jobs.map((job) => (
              <Grid item xs={12} md={6} key={job.id}>
                <Card className="card-hover">
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Typography variant="h6">
                        {job.title}
                      </Typography>
                      <Chip 
                        label={job.status} 
                        color={getStatusColor(job.status)}
                        size="small"
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {job.department} • {job.location} • {job.type}
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      Posted: {new Date(job.postedDate).toLocaleDateString()}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Chip 
                        label={`${job.applications} applicants`} 
                        size="small" 
                        variant="outlined" 
                      />
                      <Button size="small" variant="outlined">
                        View Details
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
            Job Applicants
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Applicant Name</TableCell>
                  <TableCell>Position</TableCell>
                  <TableCell>Applied Date</TableCell>
                  <TableCell>Match Score</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {applicants.map((applicant) => (
                  <TableRow key={applicant.id}>
                    <TableCell>{applicant.name}</TableCell>
                    <TableCell>{applicant.position}</TableCell>
                    <TableCell>
                      {new Date(applicant.appliedDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={`${applicant.matchScore}%`} 
                        color={getMatchScoreColor(applicant.matchScore)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={applicant.status} 
                        color={getStatusColor(applicant.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Button size="small" variant="outlined">
                        View Profile
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Typography variant="h4" gutterBottom>
            Company Profile
          </Typography>
          <Card>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Company Name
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
                    Industry
                  </Typography>
                  <Typography variant="body1">
                    Technology
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">
                    Company Size
                  </Typography>
                  <Typography variant="body1">
                    50-200 employees
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="body2" color="text.secondary">
                    Description
                  </Typography>
                  <Typography variant="body1">
                    Leading technology company specializing in software development and digital solutions.
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </TabPanel>
      </Container>

      {/* Add Job Dialog */}
      <Dialog open={addJobDialog} onClose={() => setAddJobDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Post New Job</DialogTitle>
        <form onSubmit={handleAddJob}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  autoFocus
                  name="title"
                  label="Job Title"
                  fullWidth
                  variant="outlined"
                  value={jobForm.title}
                  onChange={handleJobFormChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="department"
                  label="Department"
                  fullWidth
                  variant="outlined"
                  value={jobForm.department}
                  onChange={handleJobFormChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="location"
                  label="Location"
                  fullWidth
                  variant="outlined"
                  value={jobForm.location}
                  onChange={handleJobFormChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="type"
                  label="Job Type"
                  select
                  fullWidth
                  variant="outlined"
                  value={jobForm.type}
                  onChange={handleJobFormChange}
                  required
                >
                  <MenuItem value="full-time">Full Time</MenuItem>
                  <MenuItem value="part-time">Part Time</MenuItem>
                  <MenuItem value="contract">Contract</MenuItem>
                  <MenuItem value="internship">Internship</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="salary"
                  label="Salary Range"
                  fullWidth
                  variant="outlined"
                  value={jobForm.salary}
                  onChange={handleJobFormChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  name="deadline"
                  label="Application Deadline"
                  type="date"
                  fullWidth
                  variant="outlined"
                  InputLabelProps={{ shrink: true }}
                  value={jobForm.deadline}
                  onChange={handleJobFormChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  name="description"
                  label="Job Description"
                  multiline
                  rows={3}
                  fullWidth
                  variant="outlined"
                  value={jobForm.description}
                  onChange={handleJobFormChange}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  name="requirements"
                  label="Requirements"
                  multiline
                  rows={3}
                  fullWidth
                  variant="outlined"
                  value={jobForm.requirements}
                  onChange={handleJobFormChange}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddJobDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? 'Posting...' : 'Post Job'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default CompanyDashboard;