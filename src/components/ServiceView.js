import React, { lazy, Suspense, useMemo } from 'react';
import { formatTime, getDelay, joinPlaces } from '../utils/format';
import { getStation } from '../utils/stations';

const RouteMap = lazy(() => import('./RouteMap'));

const LIVE_POSITION = {
  APPR_STAT: 'Approaching',
  APPR_PLAT: 'Arriving',
  AT_PLAT: 'At platform',
  DEP_PREP: 'Preparing to depart',
  DEP_READY: 'Ready to depart',
};

const Time = ({ booked, realtime, actual }) => {
  if (!booked && !realtime) return <span className="text-soft">–</span>;
  const delay = getDelay(booked, realtime);
  let note = '';
  if (realtime && delay > 0) {
    note = `${actual ? '' : 'exp. '}${formatTime(realtime)}`;
  } else if (realtime) {
    note = actual ? 'on time' : 'exp. on time';
  }
  return (
    <>
      <span className="block font-semibold tabular-nums">
        {formatTime(booked || realtime)}
      </span>
      <span
        className={`block text-sm font-medium sm:whitespace-nowrap ${
          delay > 0 ? 'text-late' : 'text-go'
        }`}
      >
        {note}
      </span>
    </>
  );
};

const Stop = ({ location }) => {
  const cancelled = location.displayAs === 'CANCELLED_CALL';
  const position = LIVE_POSITION[location.serviceLocation];
  const delay = Math.max(
    getDelay(location.gbttBookedArrival, location.realtimeArrival),
    getDelay(location.gbttBookedDeparture, location.realtimeDeparture)
  );

  return (
    <tr
      className={`stop align-top ${cancelled ? 'is-cancelled' : ''} ${
        position && !cancelled ? 'is-here' : ''
      }`}
    >
      <th scope="row" className="stop-name font-bold">
        <span className={cancelled ? 'text-soft line-through' : ''}>
          {location.description}
        </span>
        {position && !cancelled && (
          <span className="mt-1 block w-fit bg-signal px-2 py-0.5 text-sm">
            {position}
          </span>
        )}
        {cancelled && (
          <span className="block font-semibold text-stop">Cancelled</span>
        )}
        {!cancelled && delay > 0 && (
          <span className="block font-semibold text-late">{delay} min late</span>
        )}
      </th>
      <td className="stop-cell">
        {cancelled ? (
          formatTime(location.gbttBookedArrival) || '–'
        ) : (
          <Time
            booked={location.gbttBookedArrival}
            realtime={location.realtimeArrival}
            actual={location.realtimeArrivalActual}
          />
        )}
      </td>
      <td className="stop-cell">
        {cancelled ? (
          formatTime(location.gbttBookedDeparture) || '–'
        ) : (
          <Time
            booked={location.gbttBookedDeparture}
            realtime={location.realtimeDeparture}
            actual={location.realtimeDepartureActual}
          />
        )}
      </td>
      <td className="stop-cell text-center text-lg font-extrabold">
        {(!cancelled && location.platform) || '–'}
      </td>
    </tr>
  );
};

const ServiceView = ({ service, subtitle, back, children }) => {
  const locations = useMemo(() => service.locations || [], [service]);
  const mapStops = useMemo(
    () => locations.map(({ crs }) => getStation(crs)).filter(Boolean),
    [locations]
  );
  const missing = locations.length - mapStops.length;

  return (
    <main className="page">
      {back}
      <h1 className="page-title">
        {joinPlaces(service.origin)} to {joinPlaces(service.destination)}
      </h1>
      <p className="mb-4 mt-3 text-lg text-soft">
        {[service.atocName, service.trainIdentity, subtitle]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {children}

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="min-w-0">
          <table className="w-full">
            <caption className="sr-only">Stops, times and platforms</caption>
            <thead className="border-b-[3px] border-ink text-left">
              <tr>
                <th scope="col" className="stop-cell">Station</th>
                <th scope="col" className="stop-cell">Arrives</th>
                <th scope="col" className="stop-cell">Departs</th>
                <th scope="col" className="stop-cell text-center">
                  <abbr title="Platform" className="no-underline">Plat.</abbr>
                </th>
              </tr>
            </thead>
            <tbody>
              {locations.map((location, index) => (
                <Stop key={`${location.crs}-${index}`} location={location} />
              ))}
            </tbody>
          </table>
        </div>

        <section className="route-map min-w-0 lg:sticky lg:top-20 lg:self-start" aria-label="Route map">
          {mapStops.length > 0 ? (
            <Suspense
              fallback={<div className="skeleton-row !h-80" />}
            >
              <RouteMap stops={mapStops} />
            </Suspense>
          ) : (
            <p className="panel p-8">
              There is no map for this route.
            </p>
          )}
          {mapStops.length > 0 && missing > 0 && (
            <p className="pt-3 text-soft">
              {missing} {missing === 1 ? 'stop is' : 'stops are'} not shown on
              the map.
            </p>
          )}
        </section>
      </div>
    </main>
  );
};

export default ServiceView;
