import React from 'react';
import {
  TextField,
  Button,
  Autocomplete,
  Box,
  Typography,
  Paper,
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setTimeLoading } from '../utils/navbarSlice';
import {
  setSelectedStation,
  setInputValue,
  setOpen,
  setRecentlySelected,
} from '../utils/inputSlice';
import { stations } from '../constants/stations';
import { setFirstRender } from '../utils/stationSlice';

const SearchTrains = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const selectedStation = useSelector((state) => state.input.selectedStation);
  const inputValue = useSelector((state) => state.input.inputValue);
  const open = useSelector((state) => state.input.open);
  const recentlySelected = useSelector((state) => state.input.recentlySelected);

  const handleStationSelect = (event, newValue) => {
    dispatch(setSelectedStation(newValue));
  };

  const handleInputChange = (event, newInputValue) => {
    dispatch(setInputValue(newInputValue));
  };

  const handleSearchClick = () => {
    dispatch(setTimeLoading(true));
    if (selectedStation) {
      dispatch(setRecentlySelected(selectedStation));
      dispatch(setFirstRender(true));
      navigate(`/search/${selectedStation.crs}`);
    }
  };

  const handleRecentStationClick = (station) => {
    dispatch(setTimeLoading(true));
    dispatch(setFirstRender(true));
    dispatch(setSelectedStation(station));
    navigate(`/search/${station.crs}`);
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
      <Paper
        elevation={3}
        sx={{
          p: { xs: 3, sm: 4, md: 5 },
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          borderRadius: '16px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          width: '100%',
          maxWidth: { xs: '100%', lg: '400px' },
        }}
      >
        <Typography
          variant="h6"
          sx={{
            mb: { xs: 3, sm: 4 },
            fontSize: { xs: '1.15rem', sm: '1.35rem' },
            fontWeight: 600,
            textAlign: 'center',
            letterSpacing: '0.02rem',
            color: '#1f2937',
          }}
        >
          Search for Trains
        </Typography>

        <Autocomplete
          options={stations}
          getOptionLabel={(option) => `${option.name}`}
          sx={{
            mb: 3,
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              bgcolor: 'white',
            }
          }}
          onChange={handleStationSelect}
          onInputChange={handleInputChange}
          inputValue={inputValue}
          open={open}
          onOpen={() => {
            if (inputValue) {
              dispatch(setOpen(true));
            }
          }}
          onClose={() => dispatch(setOpen(false))}
          disableOpenOnFocus
          renderOption={(props, option) => (
            <li
              {...props}
              style={{
                padding: '12px 16px',
                cursor: 'pointer',
                backgroundColor: 'white',
                transition: 'background-color 0.2s ease-in-out',
                minHeight: '48px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <span>{option.name}</span>
            </li>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Search Station"
              variant="outlined"
              InputProps={{
                ...params.InputProps,
                endAdornment: null,
              }}
            />
          )}
        />

        {/* Recently Selected Buttons */}
        {recentlySelected.length > 0 && (
          <Box sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
            mb: 3
          }}>
            {recentlySelected.map((station, index) => (
              <Button
                key={index}
                variant="contained"
                size="small"
                onClick={() => handleRecentStationClick(station)}
                sx={{
                  py: 0.75,
                  px: 1.5,
                  fontSize: { xs: '0.7rem', sm: '0.75rem' },
                  textTransform: 'none',
                  background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                  color: '#fff',
                  borderRadius: '8px',
                  minHeight: '36px',
                  boxShadow: '0 2px 6px rgba(99, 102, 241, 0.25)',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                {station.name}
              </Button>
            ))}
          </Box>
        )}

        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={handleSearchClick}
          sx={{
            py: { xs: 1.5, sm: 1.75 },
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
          Search
        </Button>
      </Paper>
    </Box>
  );
};

export default SearchTrains;
