import React from 'react';
import { Link, useParams } from 'react-router-dom';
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
    return { text: 'Cancelled', className: 'text-red-700' };
  }
  if (!realtime) return { text: 'Scheduled', className: 'text-slate-600' };
  const delay = getDelay(booked, realtime);
  return delay > 0
    ? {
        text: `Expected ${formatTime(realtime)} (${delay} min late)`,
        className: 'text-amber-800',
      }
    : { text: 'On time', className: 'text-green-800' };
};

const Departure = ({ service, linkBase }) => {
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
    <li>
      <Link
        to={to}
        state={{ fromStation: stationCode }}
        className="departure"
        data-testid="departure"
      >
        <span
          className={`text-xl font-bold tabular-nums ${
            cancelled ? 'text-slate-500 line-through' : 'text-blue-900'
          }`}
        >
          {formatTime(detail.gbttBookedDeparture || detail.realtimeDeparture) ||
            '--:--'}
        </span>
        <span className="min-w-0">
          <span className="block font-bold">{joinPlaces(detail.destination)}</span>
          <span className={`block text-sm font-semibold ${status.className}`}>
            {status.text}
          </span>
          <span className="block text-sm text-slate-600">{service.atocName}</span>
        </span>
        <span className="text-right text-sm">
          {!cancelled && (
            <>
              <span className="block text-slate-600">Platform</span>
              <span className="text-lg font-bold">{detail.platform || 'TBC'}</span>
            </>
          )}
        </span>
      </Link>
    </li>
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
        <section key={day} className="mt-4">
          <h2 className="mb-2 text-lg font-bold">
            {day === getUkDate() ? 'Later today' : formatDate(...day.split('-'))}
          </h2>
          <DepartureBoard services={trains} />
        </section>
      ))}
    </>
  );
};

const DepartureBoard = ({ services, linkBase }) => (
  <ul className="panel divide-y divide-slate-200 overflow-hidden">
    {services.map((service) => (
      <Departure
        key={`${service.serviceUid}-${service.runDate || ''}`}
        service={service}
        linkBase={linkBase}
      />
    ))}
  </ul>
);

export default DepartureBoard;
