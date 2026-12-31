import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getStation } from '../utils/stations';

const BackLink = ({ to, children, onClick }) => (
  <Link to={to} onClick={onClick} className="text-button mb-4 inline-flex items-center gap-2">
    <span aria-hidden="true">←</span>
    {children}
  </Link>
);

// Departure boards pass on their station code. A train opened from a shared
// link has no board to go back to, so it offers the home page instead.
export const BackToBoard = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const station = getStation(state?.fromStation);

  if (!station) return <BackLink to="/">Find a station</BackLink>;

  // A plain click goes back in history. Opening in a new tab uses the link.
  const goBack = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(-1);
  };

  return (
    <BackLink to={`/search/${station.crs}`} onClick={goBack}>
      Back to {station.name} departures
    </BackLink>
  );
};

export default BackLink;
