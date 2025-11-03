import React from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  Chip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  School as SchoolIcon,
  Work as WorkIcon,
  Business as BusinessIcon,
  AdminPanelSettings as AdminIcon
} from '@mui/icons-material';

const Home = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();

  const features = [
    {
      icon: <SchoolIcon sx={{ fontSize: 40 }} />,
      title: 'For Students',
      description: 'Discover institutions, apply for courses, and track your admissions all in one platform.',
      color: '#1976d2'
    },
    {
      icon: <BusinessIcon sx={{ fontSize: 40 }} />,
      title: 'For Institutions',
      description: 'Manage courses, process applications, and connect with qualified students.',
      color: '#2e7d32'
    },
    {
      icon: <WorkIcon sx={{ fontSize: 40 }} />,
      title: 'For Companies',
      description: 'Find qualified graduates and post job opportunities tailored to your needs.',
      color: '#ed6c02'
    },
    {
      icon: <AdminIcon sx={{ fontSize: 40 }} />,
      title: 'Admin Management',
      description: 'Oversee the entire platform and ensure smooth operations.',
      color: '#9c27b0'
    }
  ];

  return (
    <Box>
      {/* Navigation Bar */}
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            CareerGuide
          </Typography>
          {currentUser ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Chip 
                label={userProfile?.role} 
                color="secondary" 
                size="small" 
              />
              <Button 
                color="inherit" 
                onClick={() => navigate(`/${userProfile?.role}`)}
              >
                Dashboard
              </Button>
              <Button 
                color="inherit" 
                onClick={() => navigate('/explore')}
              >
                Explore
              </Button>
            </Box>
          ) : (
            <Box>
              <Button color="inherit" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button color="inherit" onClick={() => navigate('/register')}>
                Register
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: 10,
          textAlign: 'center'
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            Career Guidance Platform
          </Typography>
          <Typography variant="h5" component="p" gutterBottom sx={{ mb: 4, opacity: 0.9 }}>
            Connecting students with educational institutions and career opportunities in Lesotho
          </Typography>
          <Button
            variant="contained"
            size="large"
            sx={{
              bgcolor: 'white',
              color: '#667eea',
              '&:hover': { bgcolor: '#f5f5f5' },
              mr: 2
            }}
            onClick={() => navigate('/explore')}
          >
            Explore Institutions
          </Button>
          <Button
            variant="outlined"
            size="large"
            sx={{
              borderColor: 'white',
              color: 'white',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
            }}
            onClick={() => navigate('/register')}
          >
            Get Started
          </Button>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" component="h2" textAlign="center" gutterBottom>
          How It Works
        </Typography>
        <Typography variant="h6" component="p" textAlign="center" color="text.secondary" sx={{ mb: 6 }}>
          A comprehensive platform designed to streamline education and career pathways
        </Typography>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Card 
                className="card-hover"
                sx={{ height: '100%', border: `2px solid ${feature.color}20` }}
              >
                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                  <Box sx={{ color: feature.color, mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h5" component="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Stats Section */}
      <Box sx={{ bgcolor: 'background.paper', py: 6 }}>
        <Container maxWidth="lg">
          <Grid container spacing={3} textAlign="center">
            <Grid item xs={6} md={3}>
              <Typography variant="h3" component="div" color="primary" fontWeight="bold">
                50+
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Institutions
              </Typography>
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="h3" component="div" color="primary" fontWeight="bold">
                200+
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Courses
              </Typography>
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="h3" component="div" color="primary" fontWeight="bold">
                1000+
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Students
              </Typography>
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="h3" component="div" color="primary" fontWeight="bold">
                50+
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Companies
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box component="footer" sx={{ bgcolor: 'grey.900', color: 'white', py: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="body2" textAlign="center">
            © 2024 Career Guidance Platform. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;