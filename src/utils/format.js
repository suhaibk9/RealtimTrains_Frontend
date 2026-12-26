// The API writes times as "1435".
export const formatTime = (time) =>
  /^\d{4}/.test(time || '') ? `${time.slice(0, 2)}:${time.slice(2, 4)}` : '';

const toMinutes = (time) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(2, 4));

// Minutes late (negative when early). Handles trains that cross midnight.
export const getDelay = (booked, realtime) => {
  if (!formatTime(booked) || !formatTime(realtime)) return 0;
  const difference = toMinutes(realtime) - toMinutes(booked);
  if (difference < -720) return difference + 1440;
  if (difference > 720) return difference - 1440;
  return difference;
};

export const formatDate = (year, month, day) =>
  new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString(
    'en-GB',
    { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
  );

export const joinPlaces = (places) =>
  (places || []).map((place) => place.description).join(' and ') || 'Unknown';

// The date in the UK, whatever time zone the visitor is in.
export const getUkDate = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
