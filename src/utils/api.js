// Set REACT_APP_API_URL to use another backend, e.g. http://localhost:3000
const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'https://realtimtrains-backend.onrender.com';

export const getStationUrl = (stationCode) =>
  `${API_BASE_URL}/search/${encodeURIComponent(stationCode)}`;

export const getServiceUrl = (serviceUid, year, month, day) =>
  `${API_BASE_URL}/service/${[serviceUid, year, month, day]
    .map(encodeURIComponent)
    .join('/')}`;
