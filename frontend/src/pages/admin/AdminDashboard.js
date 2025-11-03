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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert
} from '@mui/material';
import {
  CheckCircle as ApproveIcon,
  Block as RejectIcon,
  Visibility as ViewIcon,
  Pause as SuspendIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { getAdminReports, getAdminInstitutions, getAdminCompanies, adminAPI } from '../../services/api';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AdminDashboard = () => {
  const { userProfile, logout } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [institutions, setInstitutions] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedInstitution, setSelectedInstitution] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchInstitutions();
    fetchCompanies();
    fetchReports();
  }, []);

  const fetchInstitutions = async () => {
    try {
      const data = await getAdminInstitutions();
      setInstitutions(data.institutions || []);
    } catch (error) {
      console.error('Error fetching institutions:', error);
      setMessage('Error loading institutions');
    }
  };

  const fetchCompanies = async () => {
    try {
      const data = await getAdminCompanies();
      setCompanies(data.companies || []);
    } catch (error) {
      console.error('Error fetching companies:', error);
      setMessage('Error loading companies');
    }
  };

  const fetchReports = async () => {
    try {
      const data = await getAdminReports();
      setReports(data.reports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setMessage('Error loading reports');
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleInstitutionAction = async (institutionId, action) => {
    setLoading(true);
    try {
      await adminAPI.manageInstitution(institutionId, action);
      setMessage(`Institution ${action}d successfully!`);
      fetchInstitutions(); // Refresh the list
    } catch (error) {
      setMessage('Error managing institution: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyAction = async (companyId, action) => {
    setLoading(true);
    try {
      await adminAPI.manageCompany(companyId, action);
      setMessage(`Company ${action}d successfully!`);
      fetchCompanies(); // Refresh the list
    } catch (error) {
      setMessage('Error managing company: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'pending': return 'warning';
      case 'suspended': return 'error';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  const viewInstitutionDetails = (institution) => {
    setSelectedInstitution(institution);
    setDialogOpen(true);
  };

  return (
    <Box>
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Admin Dashboard - Welcome, {userProfile?.name}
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
        <Tab label="Institutions" />
        <Tab label="Companies" />
        <Tab label="Reports" />
      </Tabs>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <TabPanel value={tabValue} index={0}>
          <Typography variant="h4" gutterBottom>
            System Overview
          </Typography>
          {reports && (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <Card className="card-hover">
                  <CardContent>
                    <Typography color="text.secondary" gutterBottom>
                      Total Students
                    </Typography>
                    <Typography variant="h4">
                      {reports.totalStudents}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card className="card-hover">
                  <CardContent>
                    <Typography color="text.secondary" gutterBottom>
                      Total Institutions
                    </Typography>
                    <Typography variant="h4">
                      {reports.totalInstitutions}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card className="card-hover">
                  <CardContent>
                    <Typography color="text.secondary" gutterBottom>
                      Total Applications
                    </Typography>
                    <Typography variant="h4">
                      {reports.totalApplications}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card className="card-hover">
                  <CardContent>
                    <Typography color="text.secondary" gutterBottom>
                      Total Courses
                    </Typography>
                    <Typography variant="h4">
                      {reports.totalCourses}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography variant="h4" gutterBottom>
            Manage Institutions
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {institutions.map((institution) => (
                  <TableRow key={institution.id}>
                    <TableCell>{institution.name}</TableCell>
                    <TableCell>{institution.email}</TableCell>
                    <TableCell>{institution.type}</TableCell>
                    <TableCell>
                      <Chip 
                        label={institution.status} 
                        color={getStatusColor(institution.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton 
                        size="small" 
                        onClick={() => viewInstitutionDetails(institution)}
                        color="info"
                      >
                        <ViewIcon />
                      </IconButton>
                      {institution.status === 'pending' && (
                        <>
                          <IconButton 
                            size="small" 
                            onClick={() => handleInstitutionAction(institution.id, 'approve')}
                            color="success"
                            disabled={loading}
                          >
                            <ApproveIcon />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            onClick={() => handleInstitutionAction(institution.id, 'reject')}
                            color="error"
                            disabled={loading}
                          >
                            <RejectIcon />
                          </IconButton>
                        </>
                      )}
                      {institution.status === 'active' && (
                        <IconButton 
                          size="small" 
                          onClick={() => handleInstitutionAction(institution.id, 'suspend')}
                          color="warning"
                          disabled={loading}
                        >
                          <SuspendIcon />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography variant="h4" gutterBottom>
            Manage Companies
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Company Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Industry</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {companies.map((company) => (
                  <TableRow key={company.id}>
                    <TableCell>{company.name}</TableCell>
                    <TableCell>{company.email}</TableCell>
                    <TableCell>{company.industry}</TableCell>
                    <TableCell>
                      <Chip 
                        label={company.status} 
                        color={getStatusColor(company.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {company.status === 'pending' && (
                        <>
                          <IconButton 
                            size="small" 
                            onClick={() => handleCompanyAction(company.id, 'approve')}
                            color="success"
                            disabled={loading}
                          >
                            <ApproveIcon />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            onClick={() => handleCompanyAction(company.id, 'reject')}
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

        <TabPanel value={tabValue} index={3}>
          <Typography variant="h4" gutterBottom>
            System Reports
          </Typography>
          {reports && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Application Statistics
                    </Typography>
                    <Typography>Pending: {reports.applicationStatus?.pending || 0}</Typography>
                    <Typography>Admitted: {reports.applicationStatus?.admitted || 0}</Typography>
                    <Typography>Rejected: {reports.applicationStatus?.rejected || 0}</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Institution Statistics
                    </Typography>
                    <Typography>Active: {reports.institutionStatus?.active || 0}</Typography>
                    <Typography>Pending: {reports.institutionStatus?.pending || 0}</Typography>
                    <Typography>Suspended: {reports.institutionStatus?.suspended || 0}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </TabPanel>
      </Container>

      {/* Institution Details Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Institution Details - {selectedInstitution?.name}
        </DialogTitle>
        <DialogContent>
          {selectedInstitution && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Email
                </Typography>
                <Typography variant="body1">
                  {selectedInstitution.email}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="body2" color="text.secondary">
                  Phone
                </Typography>
                <Typography variant="body1">
                  {selectedInstitution.phone}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Address
                </Typography>
                <Typography variant="body1">
                  {selectedInstitution.address}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  Description
                </Typography>
                <Typography variant="body1">
                  {selectedInstitution.description}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDashboard;