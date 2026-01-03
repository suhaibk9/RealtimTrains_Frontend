// API Configuration
// Change this to 'http://localhost:3000' for local development
// or use environment variable REACT_APP_API_URL

// const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://realtimtrains-backend.onrender.com';
const API_BASE_URL = 'http://localhost:3000';

export const API = {
    BASE_URL: API_BASE_URL,

    // Station search endpoint
    getStationUrl: (stationCode) => `${API_BASE_URL}/search/${stationCode}`,

    // Service details endpoint
    getServiceUrl: (serviceUid, year, month, day) =>
        `${API_BASE_URL}/service/${serviceUid}/${year}/${month}/${day}`,

    // Nominatim geocoding (external)
    NOMINATIM_URL: 'https://nominatim.openstreetmap.org/search',
    getGeocodingUrl: (query) =>
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`,
};

export default API;
