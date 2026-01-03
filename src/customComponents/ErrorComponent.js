import React from 'react';
import { Box, Typography, Paper, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const ErrorComponent = ({
  message = 'An error occurred. Please try again later.',
}) => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <>
      <Navbar />
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 'calc(100vh - 56px)',
          background: 'linear-gradient(to bottom right, #eff6ff, #f3e8ff)',
          p: { xs: 2, sm: 3 },
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: { xs: 4, sm: 5, md: 6 },
            textAlign: 'center',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: { xs: '100%', sm: '400px' },
            mx: 2,
          }}
        >
          <Typography
            sx={{
              fontWeight: 700,
              mb: 2,
              fontSize: { xs: '1.75rem', sm: '2rem' },
              color: '#1f2937',
            }}
          >
            Oops!
          </Typography>
          <Typography
            sx={{
              color: '#4b5563',
              mb: 4,
              fontSize: { xs: '0.95rem', sm: '1rem' },
              lineHeight: 1.6,
            }}
          >
            {message}
          </Typography>
          <Button
            variant="contained"
            onClick={handleGoHome}
            sx={{
              py: 1.5,
              px: 4,
              fontSize: { xs: '0.95rem', sm: '1rem' },
              fontWeight: 600,
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
              minHeight: '48px',
              transition: 'all 0.2s ease',
              '&:hover': {
                background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
                transform: 'translateY(-1px)',
                boxShadow: '0 6px 20px rgba(37, 99, 235, 0.4)',
              },
            }}
          >
            Go To Home
          </Button>
        </Paper>
      </Box>
    </>
  );
};

export default ErrorComponent;
