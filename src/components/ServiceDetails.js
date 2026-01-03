import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../utils/api';
import {
  Box,
  Typography,
  Paper,
  Container,
  CircularProgress,
} from '@mui/material';
import axios from 'axios';
import TrainLoader from '../customComponents/TrainLoader';
import 'leaflet/dist/leaflet.css';
import {
  MapContainer,
  TileLayer,
  Marker,
  Tooltip,
  Polyline,
} from 'react-leaflet';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { useDispatch, useSelector } from 'react-redux';
import { setCoordinates } from '../utils/mapSlice';
import { setTime } from '../utils/navbarSlice';
import stationData from '../constants/station_coords.json';
import 'leaflet-arrowheads';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { setServiceData, setLocationsCoords } from '../utils/detailsSlice';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

L.Marker.prototype.options.icon = DefaultIcon;

const ServiceDetails = () => {
  const { serviceUid, year, month, day } = useParams();
  const [locationsCoords, setLocationsCoords] = useState([]);
  const serviceData = useSelector((state) => state.details.serviceData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const dispatch = useDispatch();
  const coordinatesMap = useSelector((state) => state.map.coordinatesMap);

  const fetchServiceData = async () => {
    try {
      const response = await axios.get(
        API.getServiceUrl(serviceUid, year, month, day)
      );
      dispatch(setServiceData(response.data));
      dispatch(setTime(new Date().toISOString()));
    } catch (error) {
      console.error('Error fetching service data:', error);
      setError('Failed to fetch service data.');
    } finally {
      setLoading(false);
    }
  };

  const fetchServiceDataSuccessive = async () => {
    try {
      const response = await axios.get(
        API.getServiceUrl(serviceUid, year, month, day)
      );
      dispatch(setServiceData(response.data));
      dispatch(setTime(new Date().toISOString()));
      toast.success('Services Updated');
    } catch (error) {
      console.error('Error fetching service data:', error);
      setError('Failed to fetch service data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServiceData();
    const intervalId = setInterval(() => {
      fetchServiceDataSuccessive();
    }, 60000);
    return () => clearInterval(intervalId);
  }, []);

  const fetchCoordinatesWithRetry = async (location, retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await axios.get(
          API.getGeocodingUrl(location.description),
          { timeout: 10000 }
        );
        if (response) {
          if (response.data.length > 0) {
            const { lat, lon } = response.data[0];
            dispatch(
              setCoordinates({ locationName: location.description, lat, lon })
            );
            return { lat, lon, name: location.description };
          }
        }
        return null;
      } catch (error) {
        if (i < retries - 1) {
          console.warn(`Retrying (${i + 1}/${retries})...`);
          continue;
        } else {
          console.error('Error fetching coordinates:', error);
          return null;
        }
      }
    }
  };

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  useEffect(() => {
    if (serviceData) {
      const fetchCoordinates = async () => {
        const coords = [];
        let originCoord = null;
        let destinationCoord = null;

        for (let location of serviceData.locations) {
          let coord = stationData.find(
            (station) =>
              station.stationName.toLowerCase() ===
              location.description.toLowerCase()
          );

          if (coord) {
            coord = {
              lat: coord.lat,
              lon: coord.long,
              name: location.description,
            };
          } else if (coordinatesMap[location.description]) {
            coord = {
              ...coordinatesMap[location.description],
              name: location.description,
            };
          } else {
            coord = await fetchCoordinatesWithRetry(location);
          }

          if (location.displayAs === 'ORIGIN') {
            originCoord = coord;
          } else if (location.displayAs === 'DESTINATION') {
            destinationCoord = coord;
          } else if (coord) {
            coords.push(coord);
          }

          await delay(500);
        }

        if (originCoord) coords.unshift(originCoord);
        if (destinationCoord) coords.push(destinationCoord);
        setLocationsCoords(coords);
      };

      fetchCoordinates();
    }
  }, [serviceData, coordinatesMap, dispatch]);

  const getLocationStatus = (serviceLocation) => {
    switch (serviceLocation) {
      case 'APPR_STAT':
        return 'Approaching';
      case 'APPR_PLAT':
        return 'Arriving';
      case 'AT_PLAT':
        return 'At Platform';
      case 'DEP_PREP':
        return 'Preparing';
      case 'DEP_READY':
        return 'Ready';
      default:
        return '';
    }
  };

  // Mobile Card Layout for each location
  const renderMobileCard = (location, index) => {
    const {
      crs,
      description,
      platform,
      gbttBookedArrival,
      gbttBookedDeparture,
      realtimeArrival,
      realtimeDeparture,
      realtimeGbttArrivalLateness,
      realtimeGbttDepartureLateness,
      displayAs,
      serviceLocation,
    } = location;

    const statusText =
      displayAs === 'ORIGIN' || displayAs === 'DESTINATION'
        ? displayAs
        : getLocationStatus(serviceLocation);

    const delayMins = Math.max(
      realtimeGbttArrivalLateness || 0,
      realtimeGbttDepartureLateness || 0
    );

    return (
      <Paper
        key={`${crs}-${index}`}
        elevation={1}
        sx={{
          p: 2,
          mb: 2,
          borderRadius: '12px',
          bgcolor: displayAs === 'ORIGIN' ? '#ecfdf5' : displayAs === 'DESTINATION' ? '#fef3c7' : '#ffffff',
          border: '1px solid',
          borderColor: displayAs === 'ORIGIN' ? '#a7f3d0' : displayAs === 'DESTINATION' ? '#fde68a' : '#e5e7eb',
        }}
      >
        {/* Header: Station Name + Status */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: '#1f2937' }}>
              {description}
            </Typography>
            <Typography sx={{ fontSize: '0.75rem', color: '#6b7280' }}>
              {crs}
            </Typography>
          </Box>
          {statusText && (
            <Box
              sx={{
                bgcolor: displayAs === 'ORIGIN' ? '#10b981' : displayAs === 'DESTINATION' ? '#f59e0b' : '#6366f1',
                color: 'white',
                px: 1.5,
                py: 0.5,
                borderRadius: '6px',
                fontSize: '0.7rem',
                fontWeight: 600,
                textTransform: 'uppercase',
              }}
            >
              {statusText}
            </Box>
          )}
        </Box>

        {/* Time Grid */}
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
          <Box>
            <Typography sx={{ fontSize: '0.7rem', color: '#9ca3af', mb: 0.25 }}>Planned Arr</Typography>
            <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>{gbttBookedArrival || '-'}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: '0.7rem', color: '#9ca3af', mb: 0.25 }}>Planned Dep</Typography>
            <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>{gbttBookedDeparture || '-'}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: '0.7rem', color: '#9ca3af', mb: 0.25 }}>Actual Arr</Typography>
            <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', color: '#059669' }}>{realtimeArrival || '-'}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: '0.7rem', color: '#9ca3af', mb: 0.25 }}>Actual Dep</Typography>
            <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', color: '#059669' }}>{realtimeDeparture || '-'}</Typography>
          </Box>
        </Box>

        {/* Footer: Platform + Delay */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.5, pt: 1.5, borderTop: '1px solid #e5e7eb' }}>
          <Typography sx={{ fontSize: '0.8rem', color: '#4b5563' }}>
            {platform ? `Platform ${platform}` : 'Platform TBD'}
          </Typography>
          {delayMins > 0 && (
            <Typography sx={{ fontSize: '0.8rem', color: '#dc2626', fontWeight: 600 }}>
              +{delayMins} min
            </Typography>
          )}
        </Box>
      </Paper>
    );
  };

  // Desktop Row Layout
  const renderDesktopRow = (location, index) => {
    const {
      crs,
      description,
      platform,
      gbttBookedArrival,
      gbttBookedDeparture,
      realtimeArrival,
      realtimeDeparture,
      realtimeGbttArrivalLateness,
      realtimeGbttDepartureLateness,
      displayAs,
      serviceLocation,
    } = location;

    const statusText =
      displayAs === 'ORIGIN' || displayAs === 'DESTINATION'
        ? displayAs
        : getLocationStatus(serviceLocation);

    const delayMins = Math.max(
      realtimeGbttArrivalLateness || 0,
      realtimeGbttDepartureLateness || 0
    );

    return (
      <Box
        key={`${crs}-${index}`}
        sx={{
          display: 'grid',
          gridTemplateColumns: '60px 1fr 80px 70px 70px 70px 70px 60px',
          gap: 1,
          py: 1.5,
          px: 2,
          borderBottom: '1px solid #e5e7eb',
          alignItems: 'center',
          bgcolor: displayAs === 'ORIGIN' ? '#f0fdf4' : displayAs === 'DESTINATION' ? '#fefce8' : 'transparent',
          '&:hover': { bgcolor: '#f9fafb' },
        }}
      >
        <Typography sx={{ fontSize: '0.8rem', fontWeight: 500, textAlign: 'center' }}>{crs}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography sx={{ fontSize: '0.85rem', fontWeight: 500 }}>{description}</Typography>
          {statusText && (
            <Box
              sx={{
                bgcolor: displayAs === 'ORIGIN' ? '#10b981' : displayAs === 'DESTINATION' ? '#f59e0b' : '#e5e7eb',
                color: displayAs === 'ORIGIN' || displayAs === 'DESTINATION' ? 'white' : '#4b5563',
                px: 1,
                py: 0.25,
                borderRadius: '4px',
                fontSize: '0.65rem',
                fontWeight: 500,
              }}
            >
              {statusText}
            </Box>
          )}
        </Box>
        <Typography sx={{ fontSize: '0.8rem', textAlign: 'center' }}>{platform ? `Plat ${platform}` : 'TBD'}</Typography>
        <Typography sx={{ fontSize: '0.8rem', textAlign: 'center' }}>{gbttBookedArrival || '-'}</Typography>
        <Typography sx={{ fontSize: '0.8rem', textAlign: 'center' }}>{gbttBookedDeparture || '-'}</Typography>
        <Typography sx={{ fontSize: '0.8rem', textAlign: 'center', color: '#059669' }}>{realtimeArrival || '-'}</Typography>
        <Typography sx={{ fontSize: '0.8rem', textAlign: 'center', color: '#059669' }}>{realtimeDeparture || '-'}</Typography>
        <Typography sx={{ fontSize: '0.8rem', textAlign: 'center', color: delayMins > 0 ? '#dc2626' : '#6b7280', fontWeight: delayMins > 0 ? 600 : 400 }}>
          {delayMins > 0 ? `+${delayMins}` : '-'}
        </Typography>
      </Box>
    );
  };

  if (loading) {
    return <TrainLoader />;
  }

  if (error) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (!serviceData) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography>No service data available.</Typography>
      </Box>
    );
  }

  const { trainIdentity, origin, destination, locations } = serviceData;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(to bottom right, #eff6ff, #f3e8ff)',
        py: { xs: 2, sm: 3, md: 4 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <ToastContainer />
      <Container maxWidth="lg" disableGutters>
        {/* Header Card */}
        <Paper
          elevation={3}
          sx={{
            p: { xs: 3, sm: 4 },
            mb: 3,
            textAlign: 'center',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            borderRadius: '16px',
          }}
        >
          <Typography
            sx={{
              fontWeight: 700,
              mb: 1,
              fontSize: { xs: '1.1rem', sm: '1.5rem', md: '1.75rem' },
              color: '#1f2937',
            }}
          >
            {trainIdentity} - {origin[0].description} to {destination[0].description}
          </Typography>
          <Typography sx={{ color: '#6b7280', fontSize: { xs: '0.85rem', sm: '1rem' } }}>
            Departing {year}-{month}-{day}
          </Typography>
        </Paper>

        {/* Schedule Table/Cards */}
        <Paper
          elevation={3}
          sx={{
            mb: 3,
            borderRadius: '16px',
            overflow: 'hidden',
            background: '#ffffff',
          }}
        >
          {/* Desktop Header */}
          <Box
            sx={{
              display: { xs: 'none', md: 'grid' },
              gridTemplateColumns: '60px 1fr 80px 70px 70px 70px 70px 60px',
              gap: 1,
              p: 2,
              bgcolor: '#f1f5f9',
              fontWeight: 600,
              fontSize: '0.75rem',
              color: '#475569',
              textTransform: 'uppercase',
            }}
          >
            <Typography sx={{ fontSize: 'inherit', fontWeight: 'inherit', textAlign: 'center' }}>CRS</Typography>
            <Typography sx={{ fontSize: 'inherit', fontWeight: 'inherit' }}>Location</Typography>
            <Typography sx={{ fontSize: 'inherit', fontWeight: 'inherit', textAlign: 'center' }}>Platform</Typography>
            <Typography sx={{ fontSize: 'inherit', fontWeight: 'inherit', textAlign: 'center' }}>Pln Arr</Typography>
            <Typography sx={{ fontSize: 'inherit', fontWeight: 'inherit', textAlign: 'center' }}>Pln Dep</Typography>
            <Typography sx={{ fontSize: 'inherit', fontWeight: 'inherit', textAlign: 'center' }}>Act Arr</Typography>
            <Typography sx={{ fontSize: 'inherit', fontWeight: 'inherit', textAlign: 'center' }}>Act Dep</Typography>
            <Typography sx={{ fontSize: 'inherit', fontWeight: 'inherit', textAlign: 'center' }}>Delay</Typography>
          </Box>

          {/* Desktop Rows */}
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            {locations.map((location, index) => renderDesktopRow(location, index))}
          </Box>

          {/* Mobile Cards */}
          <Box sx={{ display: { xs: 'block', md: 'none' }, p: 2 }}>
            {locations.map((location, index) => renderMobileCard(location, index))}
          </Box>
        </Paper>

        {/* Route Map */}
        <Paper
          elevation={3}
          sx={{
            borderRadius: '16px',
            overflow: 'hidden',
            background: '#ffffff',
          }}
        >
          <Box sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography
              sx={{
                fontWeight: 600,
                mb: 2,
                textAlign: 'center',
                fontSize: { xs: '1rem', sm: '1.25rem' },
                color: '#1f2937',
              }}
            >
              Route Map
            </Typography>
          </Box>
          <Box sx={{
            width: '100%',
            height: { xs: '250px', sm: '350px', md: '450px' },
            position: 'relative'
          }}>
            {locationsCoords && locationsCoords.length > 0 && locationsCoords[0]?.lat ? (
              <MapContainer
                center={[locationsCoords[0].lat, locationsCoords[0].lon]}
                zoom={10}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <Polyline
                  positions={locationsCoords.map((coord) => [coord.lat, coord.lon])}
                  color="#4f46e5"
                  weight={4}
                  opacity={0.7}
                  arrowheads={{ frequency: '200m', size: '15px' }}
                />
                {locationsCoords.map(
                  (coord, index) =>
                    coord.lat && (
                      <Marker key={index} position={[coord.lat, coord.lon]}>
                        <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                          {`${index + 1}. ${coord.name}`}
                        </Tooltip>
                      </Marker>
                    )
                )}
              </MapContainer>
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: '100%',
                  bgcolor: '#f8fafc',
                }}
              >
                <CircularProgress />
              </Box>
            )}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default ServiceDetails;
