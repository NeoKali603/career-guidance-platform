import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  InputAdornment,
  Chip,
  AppBar,
  Toolbar
} from '@mui/material';
import { Search as SearchIcon, School as SchoolIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { publicAPI } from '../services/api';

const ExploreInstitutions = () => {
  const { userProfile, logout } = useAuth();
  const [institutions, setInstitutions] = useState([]);
  const [filteredInstitutions, setFilteredInstitutions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInstitutions();
  }, []);

  useEffect(() => {
    const filtered = institutions.filter(institution =>
      institution.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      institution.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      institution.location?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredInstitutions(filtered);
  }, [searchTerm, institutions]);

  const fetchInstitutions = async () => {
    try {
      const response = await publicAPI.getInstitutions();
      setInstitutions(response.data.institutions || []);
      setFilteredInstitutions(response.data.institutions || []);
    } catch (error) {
      console.error('Error fetching institutions:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewInstitution = (institutionId) => {
    // Navigate to institution details page
    alert(`View institution: ${institutionId}`);
  };

  return (
    <Box>
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Explore Institutions
          </Typography>
          {userProfile ? (
            <Button 
              color="inherit" 
              onClick={() => window.location.href = `/${userProfile.role}`}
            >
              Dashboard
            </Button>
          ) : (
            <Button color="inherit" onClick={() => window.location.href = '/login'}>
              Login
            </Button>
          )}
          <Button color="inherit" onClick={() => window.location.href = '/'}>
            Home
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom textAlign="center">
          Higher Learning Institutions in Lesotho
        </Typography>
        
        <Typography variant="h6" component="p" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
          Discover universities, colleges, and vocational schools offering various programs
        </Typography>

        {/* Search Bar */}
        <Box sx={{ mb: 4 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search institutions by name, type, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{
              maxWidth: 600,
              margin: '0 auto',
              display: 'block'
            }}
          />
        </Box>

        {loading ? (
          <Typography textAlign="center">Loading institutions...</Typography>
        ) : (
          <Grid container spacing={3}>
            {filteredInstitutions.map((institution) => (
              <Grid item xs={12} md={6} key={institution.id}>
                <Card className="card-hover" sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                      <SchoolIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                      <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" gutterBottom>
                          {institution.name}
                        </Typography>
                        <Chip 
                          label={institution.type} 
                          size="small" 
                          color="primary" 
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {institution.email}
                    </Typography>
                    
                    <Typography variant="body2" sx={{ mb: 2 }}>
                      {institution.phone}
                    </Typography>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      {institution.description || 'No description available.'}
                    </Typography>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        {institution.courses?.length || 0} courses available
                      </Typography>
                      <Button 
                        variant="contained" 
                        size="small"
                        onClick={() => viewInstitution(institution.id)}
                      >
                        View Details
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {!loading && filteredInstitutions.length === 0 && (
          <Typography variant="h6" textAlign="center" color="text.secondary" sx={{ mt: 4 }}>
            No institutions found matching your search criteria.
          </Typography>
        )}
      </Container>
    </Box>
  );
};

export default ExploreInstitutions;