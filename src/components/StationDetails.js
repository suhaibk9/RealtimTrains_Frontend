import React, { useEffect } from 'react';
import { Box, Typography, Paper, Container } from '@mui/material';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import TrainLoader from '../customComponents/TrainLoader';
import API from '../utils/api';
import { stations } from '../constants/stations';
import {
  setTrainData,
  setLoading,
  setStationName,
  setTimeLoaded,
  setFirstRender,
} from '../utils/stationSlice';
import {
  setSelectedStation,
  setInputValue,
  setOpen,
} from '../utils/inputSlice';
import { setTime } from '../utils/navbarSlice';
import SearchTrains from './SearchTrains';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const StationDetails = () => {
  const { stationCode } = useParams();
  const dispatch = useDispatch();
  const trainData = useSelector((state) => state.station.trainData);
  const loading = useSelector((state) => state.station.loading);
  const stationName = useSelector((state) => state.station.stationName);
  const firstLoad = useSelector((state) => state.station.firstRender);

  useEffect(() => {
    const station = stations.find((st) => st.crs === stationCode);
    const stationName = station ? station.name : 'Unknown Station';
    dispatch(setStationName(stationName));
  }, [stationCode, dispatch]);

  const fetchTrainData = () => {
    if (stationCode) {
      dispatch(setLoading(true));
      axios
        .get(API.getStationUrl(stationCode))
        .then((response) => {
          dispatch(setTrainData(response.data.services));
          dispatch(setLoading(false));
          dispatch(setSelectedStation(null));
          dispatch(setTimeLoaded(new Date()));
          dispatch(setTime(new Date().toISOString()));
        })
        .catch((error) => {
          console.error('Error fetching train data:', error);
          dispatch(setLoading(false));
        });
    }
  };

  const fetchTrainDataSuccessive = () => {
    if (stationCode) {
      dispatch(setLoading(true));
      axios
        .get(API.getStationUrl(stationCode))
        .then((response) => {
          dispatch(setTrainData(response.data.services));
          dispatch(setLoading(false));
          dispatch(setSelectedStation(null));
          dispatch(setTimeLoaded(new Date()));
          dispatch(setTime(new Date().toISOString()));
          toast.success('Trains Updated');
        })
        .catch((error) => {
          console.error('Error fetching train data:', error);
          dispatch(setLoading(false));
        });
    }
  };

  useEffect(() => {
    fetchTrainData();
    if (firstLoad) dispatch(setFirstRender(false));
    const intervalId = setInterval(fetchTrainDataSuccessive, 60000);
    return () => clearInterval(intervalId);
  }, [stationCode, dispatch]);

  const renderTrainBox = (service) => {
    const { gbttBookedDeparture, realtimeDeparture, platform, displayAs } =
      service.locationDetail;
    const { atocName, serviceUid } = service;
    const isCancelled = displayAs === 'CANCELLED_CALL';
    const platformInfo = isCancelled
      ? 'Cancelled'
      : `Platform ${platform || 'TBD'}`;
    const expectedTime = realtimeDeparture
      ? `Expected at ${realtimeDeparture}`
      : '';

    const currentDate = new Date();
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');

    return (
      <Link
        to={`/service/${serviceUid}/${year}/${month}/${day}`}
        key={serviceUid}
        style={{ textDecoration: 'none' }}
      >
        <Paper
          elevation={2}
          sx={{
            borderRadius: '12px',
            p: { xs: 2, sm: 2.5 },
            mb: 2,
            backgroundColor: isCancelled ? '#fee2e2' : '#eff6ff',
            display: 'block',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            border: isCancelled ? '1px solid #fecaca' : '1px solid #dbeafe',
            '&:hover': {
              backgroundColor: isCancelled ? '#fecaca' : '#dbeafe',
              transform: 'translateY(-2px)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            },
          }}
        >
          {/* Mobile Layout */}
          <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: '#1e40af' }}>
                {gbttBookedDeparture}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: isCancelled ? '#dc2626' : '#1d4ed8',
                  bgcolor: isCancelled ? '#fef2f2' : '#eff6ff',
                  px: 1.5,
                  py: 0.5,
                  borderRadius: '6px',
                  fontSize: '0.8rem'
                }}
              >
                {platformInfo}
              </Typography>
            </Box>
            <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5, color: '#1f2937' }}>
              to {service.locationDetail.destination[0].description}
            </Typography>
            {expectedTime && (
              <Typography variant="body2" sx={{ color: '#059669', fontWeight: 500, mb: 0.5 }}>
                {expectedTime}
              </Typography>
            )}
            <Typography variant="body2" sx={{ color: '#6b7280' }}>
              {atocName} service
            </Typography>
          </Box>

          {/* Desktop Layout */}
          <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center' }}>
            <Box sx={{ width: '80px', flexShrink: 0 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, textAlign: 'center', color: '#1e40af' }}>
                {gbttBookedDeparture}
              </Typography>
            </Box>
            <Box sx={{ flex: 1, px: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#1f2937' }}>
                to {service.locationDetail.destination[0].description}
              </Typography>
              {expectedTime && (
                <Typography variant="body2" sx={{ color: '#059669', fontWeight: 500 }}>
                  {expectedTime}
                </Typography>
              )}
              <Typography variant="body2" sx={{ color: '#6b7280' }}>
                {atocName} service
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: isCancelled ? '#dc2626' : '#1d4ed8'
                }}
              >
                {platformInfo}
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Link>
    );
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(to bottom right, #eff6ff, #f3e8ff)',
      }}
    >
      <ToastContainer />
      <Container
        maxWidth="lg"
        sx={{
          py: { xs: 2, sm: 3, md: 4 },
          px: { xs: 2, sm: 3 },
        }}
      >
        {/* Mobile: Stack vertically, Desktop: Side by side */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', lg: 'row' },
            gap: { xs: 3, lg: 4 },
          }}
        >
          {/* Train List */}
          <Box sx={{ flex: 1, order: { xs: 2, lg: 1 } }}>
            <Paper
              elevation={3}
              sx={{
                p: { xs: 2, sm: 3 },
                mb: 3,
                textAlign: 'center',
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                borderRadius: '16px',
              }}
            >
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: '1.25rem', sm: '1.5rem', md: '1.75rem' },
                  color: '#1f2937'
                }}
              >
                Trains from {stationName}
              </Typography>
            </Paper>

            {loading ? (
              <TrainLoader />
            ) : trainData.length > 0 ? (
              <Box>{trainData.map((service) => renderTrainBox(service))}</Box>
            ) : (
              <Paper
                elevation={2}
                sx={{
                  p: 4,
                  textAlign: 'center',
                  borderRadius: '12px',
                  bgcolor: '#fef3c7'
                }}
              >
                <Typography sx={{ color: '#92400e' }}>No train data available</Typography>
              </Paper>
            )}
          </Box>

          {/* Search Component */}
          <Box
            sx={{
              width: { xs: '100%', lg: '360px' },
              flexShrink: 0,
              order: { xs: 1, lg: 2 }
            }}
          >
            <SearchTrains />
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default StationDetails;
