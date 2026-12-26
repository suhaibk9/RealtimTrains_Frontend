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
  if (!booked && !realtime) return <span className="text-slate-500">–</span>;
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
        className={`block text-xs font-medium sm:whitespace-nowrap ${
          delay > 0 ? 'text-amber-800' : 'text-green-800'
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
    <tr className="border-t border-slate-200 align-top">
      <th scope="row" className="table-cell-pad text-left font-semibold">
        <span className={cancelled ? 'text-slate-500 line-through' : ''}>
          {location.description}
        </span>
        {position && !cancelled && (
          <span className="mt-1 block w-fit rounded bg-blue-800 px-2 py-0.5 text-xs text-white">
            {position}
          </span>
        )}
        {cancelled && (
          <span className="block text-sm text-red-700">Cancelled</span>
        )}
        {!cancelled && delay > 0 && (
          <span className="block text-sm text-amber-800">{delay} min late</span>
        )}
      </th>
      <td className="table-cell-pad">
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
      <td className="table-cell-pad">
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
      <td className="table-cell-pad text-center font-semibold">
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
      <p className="mb-3 mt-1 text-slate-600">
        {[service.atocName, service.trainIdentity, subtitle]
          .filter(Boolean)
          .join(' · ')}
      </p>
      {children}

      <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="panel min-w-0 flex-1 overflow-hidden">
          <table className="w-full text-sm min-[360px]:text-base">
            <caption className="sr-only">Stops, times and platforms</caption>
            <thead className="bg-slate-100 text-left text-sm text-slate-700">
              <tr>
                <th scope="col" className="table-cell-pad">Station</th>
                <th scope="col" className="table-cell-pad">Arrives</th>
                <th scope="col" className="table-cell-pad">Departs</th>
                <th scope="col" className="table-cell-pad text-center">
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

        <section className="panel min-w-0 flex-1 overflow-hidden" aria-label="Route map">
          {mapStops.length > 0 ? (
            <Suspense
              fallback={<div className="h-72 animate-pulse bg-blue-100 sm:h-96" />}
            >
              <RouteMap stops={mapStops} />
            </Suspense>
          ) : (
            <p className="p-8 text-center text-slate-700">
              There is no map for this route.
            </p>
          )}
          {mapStops.length > 0 && missing > 0 && (
            <p className="p-3 text-sm text-slate-600">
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
