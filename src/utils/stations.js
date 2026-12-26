import stationCoords from '../constants/station_coords.json';

export const STATIONS = stationCoords
  .map(({ stationName, crsCode, lat, long }) => ({
    name: stationName,
    crs: crsCode,
    lat,
    lon: long,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

const byCrs = new Map(STATIONS.map((station) => [station.crs, station]));

export const getStation = (crs) => byCrs.get(crs?.toUpperCase());

// Ignores apostrophes, so "King's Cross" and "Kings Cross" both match. Codes
// that match exactly come first, then names that start with the text.
const normalise = (text) => text.toLowerCase().replace(/['’.]/g, '');

export const searchStations = (text, limit = 30) => {
  const query = normalise(text.trim());
  if (!query) return [];
  const rank = ({ name, crs }) => {
    const target = normalise(name);
    if (crs.toLowerCase() === query) return 0;
    if (target.startsWith(query)) return 1;
    if (target.includes(` ${query}`)) return 2;
    return target.includes(query) ? 3 : -1;
  };
  return STATIONS.map((station) => ({ station, score: rank(station) }))
    .filter(({ score }) => score >= 0)
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(({ station }) => station);
};
