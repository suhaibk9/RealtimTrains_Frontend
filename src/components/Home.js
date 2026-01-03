import React, { useEffect } from 'react';
import { Typography, Box, Button, Divider } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setPopularStations } from '../utils/inputSlice';
import { stations } from '../constants/stations';
import SearchTrains from './SearchTrains';

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const popularStations = useSelector((state) => state.input.popularStations);

  useEffect(() => {
    dispatch(setPopularStations(stations.slice(0, 12)));
  }, [dispatch]);

  const handlePopularStationClick = (station) => {
    navigate(`/search/${station.crs}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 p-responsive">
      <div className="max-w-6xl mx-auto">
        {/* Mobile: Stack vertically, Desktop: Side by side */}
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-10">

          {/* Left Side - Welcome and Popular Stations */}
          <div className="flex-1 lg:flex-[1.4]">
            {/* Welcome Section */}
            <Box textAlign="center" sx={{ mb: { xs: 6, md: 10 } }}>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #1d4ed8 0%, #7c3aed 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem', lg: '3.5rem' },
                  mb: 2
                }}
              >
                WELCOME
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: '#374151',
                  fontSize: { xs: '0.95rem', sm: '1rem', md: '1.15rem' },
                  fontWeight: 500,
                  maxWidth: '600px',
                  margin: '0 auto',
                  lineHeight: 1.6,
                  px: { xs: 1, sm: 2 }
                }}
              >
                <strong>Train Radar</strong> provides real-time tracking of trains
                across the UK, offering detailed journey information, status
                updates, and route visualization on an interactive map.
              </Typography>
            </Box>

            <Divider sx={{ mb: 3, bgcolor: 'rgba(0, 0, 0, 0.1)' }} />

            {/* Popular Stations */}
            <Box>
              <Typography
                variant="h6"
                sx={{
                  textTransform: 'uppercase',
                  mb: { xs: 2, md: 3 },
                  fontSize: { xs: '1rem', sm: '1.15rem', md: '1.35rem' },
                  fontWeight: 600,
                  color: '#1f2937',
                  letterSpacing: '0.03rem'
                }}
              >
                Popular Departure Boards
              </Typography>

              {/* Responsive Grid: 2 cols mobile, 3 tablet, 4 desktop */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3 mb-4">
                {popularStations.map((station) => (
                  <Button
                    key={station.crs}
                    variant="contained"
                    fullWidth
                    size="small"
                    onClick={() => handlePopularStationClick(station)}
                    sx={{
                      py: { xs: 1, sm: 1.25 },
                      px: { xs: 1.5, sm: 2 },
                      fontSize: { xs: '0.75rem', sm: '0.8rem', md: '0.875rem' },
                      textTransform: 'none',
                      background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                      color: '#fff',
                      borderRadius: '8px',
                      fontWeight: 500,
                      boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)',
                      transition: 'all 0.2s ease',
                      minHeight: '44px',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                        transform: 'translateY(-1px)',
                        boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
                      },
                    }}
                  >
                    {station.name}
                  </Button>
                ))}
              </div>

              <Divider sx={{ mt: 3, mb: 4, bgcolor: 'rgba(0, 0, 0, 0.1)' }} />
            </Box>
          </div>

          {/* Right Side - Search Section */}
          <div className="w-full lg:w-auto lg:min-w-[320px] lg:max-w-[400px]">
            <SearchTrains />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
