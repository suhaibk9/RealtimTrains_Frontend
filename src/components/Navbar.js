import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, Typography, Box, IconButton } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import {
  resetTime,
  updateSeconds,
  setTime,
  resetSeconds,
} from '../utils/navbarSlice';

const Navbar = () => {
  const dispatch = useDispatch();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const seconds = useSelector((state) => state.navbar.seconds);
  const timeLoaded = useSelector((state) => state.navbar.timeLoaded);
  const location = useLocation();
  const loadingPhase = useSelector((state) => state.navbar.timeLoading);
  const trainData = useSelector((state) => state.station.trainData);
  const serviceData = useSelector((state) => state.details.serviceData);
  const pathArr = location.pathname.split('/');

  let dataName = '';
  let shortDataName = '';
  if (pathArr[1] === 'search') {
    dataName = 'Train Data will be updated in ' + seconds + ' seconds';
    shortDataName = `${seconds}s`;
  } else if (pathArr[1] === 'service') {
    dataName = 'Service Data will be updated in ' + seconds + ' seconds';
    shortDataName = `${seconds}s`;
  }

  useEffect(() => {
    if (location.pathname === '/') {
      dispatch(resetTime());
    } else {
      if (!timeLoaded) {
        dispatch(setTime(new Date().toISOString()));
      }
      dispatch(resetSeconds());
      const intervalId = setInterval(() => {
        dispatch(updateSeconds());
      }, 1000);

      return () => clearInterval(intervalId);
    }
  }, [location.pathname, timeLoaded, dispatch]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const showCountdown = location.pathname !== '/' &&
    ((pathArr[1] === 'search' && trainData && trainData.length > 0) ||
      (pathArr[1] === 'service' &&
        serviceData &&
        serviceData.locations &&
        serviceData.locations.length > 0));

  return (
    <>
      <AppBar position="sticky" sx={{
        background: 'linear-gradient(to right, #1976d2, #1565c0)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <Toolbar sx={{
          minHeight: { xs: '56px', sm: '64px' },
          px: { xs: 1.5, sm: 2, md: 3 }
        }}>
          {/* Logo */}
          <Typography
            variant="h6"
            sx={{
              flexGrow: 1,
              fontSize: { xs: '1rem', sm: '1.25rem' },
              fontWeight: 600
            }}
          >
            <Link to="/" style={{
              color: 'white',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              🚂 Train Radar
            </Link>
          </Typography>

          {/* Countdown - Desktop */}
          {showCountdown && (
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <Typography variant="body2" sx={{
                bgcolor: 'rgba(255,255,255,0.1)',
                px: 2,
                py: 0.5,
                borderRadius: 1,
                fontSize: '0.875rem'
              }}>
                {dataName}
              </Typography>
            </Box>
          )}

          {/* Countdown - Mobile (compact) */}
          {showCountdown && (
            <Box sx={{
              display: { xs: 'flex', md: 'none' },
              alignItems: 'center',
              gap: 1,
              mr: 1
            }}>
              <Typography variant="body2" sx={{
                bgcolor: 'rgba(255,255,255,0.15)',
                px: 1.5,
                py: 0.5,
                borderRadius: 1,
                fontSize: '0.75rem',
                fontWeight: 500
              }}>
                ⏱️ {shortDataName}
              </Typography>
            </Box>
          )}

          {/* Mobile Menu Button */}
          <Box
            className={`mobile-menu-btn ${mobileMenuOpen ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            sx={{ display: { xs: 'flex', md: 'none' } }}
          >
            <span></span>
            <span></span>
            <span></span>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile Menu Overlay */}
      <div
        className={`mobile-menu-overlay ${mobileMenuOpen ? 'active' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Mobile Menu */}
      <div className={`mobile-menu ${mobileMenuOpen ? 'active' : ''}`}>
        <Box sx={{ p: 2 }}>
          <Link
            to="/"
            style={{
              color: 'white',
              textDecoration: 'none',
              display: 'block',
              padding: '12px 16px',
              borderRadius: '8px',
              backgroundColor: location.pathname === '/' ? 'rgba(255,255,255,0.15)' : 'transparent'
            }}
            onClick={() => setMobileMenuOpen(false)}
          >
            🏠 Home
          </Link>
          {showCountdown && (
            <Box sx={{
              mt: 2,
              p: 2,
              bgcolor: 'rgba(255,255,255,0.1)',
              borderRadius: 1,
              textAlign: 'center'
            }}>
              <Typography variant="body2" sx={{ color: 'white', fontSize: '0.875rem' }}>
                {dataName}
              </Typography>
            </Box>
          )}
        </Box>
      </div>
    </>
  );
};

export default Navbar;
