import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { Row } from '../motion';
import {
  formatDate,
  formatTime,
  getDelay,
  getUkDate,
  joinPlaces,
} from '../utils/format';

const getStatus = ({
  displayAs,
  gbttBookedDeparture: booked,
  realtimeDeparture: realtime,
}) => {
  if (displayAs === 'CANCELLED_CALL') {
    return { text: 'Cancelled', className: 'text-stop' };
  }
  if (!realtime) return { text: 'Scheduled', className: 'text-soft' };
  const delay = getDelay(booked, realtime);
  return delay > 0
    ? {
        text: `Expected ${formatTime(realtime)} (${delay} min late)`,
        className: 'text-late',
      }
    : { text: 'On time', className: 'text-go' };
};

const Departure = ({ service, linkBase, index }) => {
  const { stationCode } = useParams();
  const detail = service.locationDetail;
  const cancelled = detail.displayAs === 'CANCELLED_CALL';
  const status = getStatus(detail);
  // A train that left before midnight keeps the date it started on.
  const date = (service.runDate || getUkDate()).replace(/-/g, '/');
  const to = linkBase
    ? `${linkBase}/${service.serviceUid}`
    : `/service/${service.serviceUid}/${date}`;

  return (
    <Row index={index}>
      <Link
        to={to}
        state={{ fromStation: stationCode }}
        className="departure"
        data-testid="departure"
      >
        <span
          className={`departure-time ${
            cancelled ? 'text-soft line-through decoration-2' : ''
          }`}
        >
          {formatTime(detail.gbttBookedDeparture || detail.realtimeDeparture) ||
            '--:--'}
        </span>
        <span className="min-w-0">
          <span className="departure-place">{joinPlaces(detail.destination)}</span>
          <span className={`mt-0.5 block font-semibold ${status.className}`}>
            {status.text}
          </span>
          <span className="departure-operator block text-soft">{service.atocName}</span>
        </span>
        {!cancelled && (
          <span className="platform">
            <span>Platform</span>
            <strong>{detail.platform || 'TBC'}</strong>
          </span>
        )}
      </Link>
    </Row>
  );
};

// Trains more than an hour away, with a heading for each day.
export const LaterDepartures = ({ services }) => {
  const days = new Map();
  services.forEach((service) => {
    const day = service.locationDetail.departureDate || getUkDate();
    days.set(day, [...(days.get(day) || []), service]);
  });

  return (
    <>
      <p className="notice">
        Nothing leaves in the next hour. These are the next trains.
      </p>
      {[...days].map(([day, trains]) => (
        <section key={day} className="mt-8">
          <h2 className="section-title mb-4">
            {day === getUkDate() ? 'Later today' : formatDate(...day.split('-'))}
          </h2>
          <DepartureBoard services={trains} />
        </section>
      ))}
    </>
  );
};

const DepartureBoard = ({ services, linkBase }) => (
  <ul className="board">
    {services.map((service, index) => (
      <Departure
        index={index}
        key={`${service.serviceUid}-${service.runDate || ''}`}
        service={service}
        linkBase={linkBase}
      />
    ))}
  </ul>
);

export default DepartureBoard;
