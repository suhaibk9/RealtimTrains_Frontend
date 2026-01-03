// API Configuration
// Uncomment the localhost line for local development
// const API_BASE_URL = 'http://localhost:3000';

const API_BASE_URL = 'https://realtimtrains-backend.onrender.com';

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
