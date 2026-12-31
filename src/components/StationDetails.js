import React from 'react';
import { useParams } from 'react-router-dom';
import DepartureBoard, { LaterDepartures } from './DepartureBoard';
import SearchTrains from './SearchTrains';
import { LoadError, Skeleton, SlowNotice, UpdateBar } from '../customComponents/Status';
import { getStationUrl } from '../utils/api';
import { getStation } from '../utils/stations';
import usePolling from '../utils/usePolling';

const LiveBoard = ({ crs }) => {
  const { data, error, loading, refreshing, slow, updatedAt, canRefreshAt, refresh } =
    usePolling(getStationUrl(crs));

  if (loading) {
    return (
      <>
        {slow && <SlowNotice />}
        <Skeleton label="Loading departures" />
      </>
    );
  }
  if (!data) return <LoadError what="departures" onRetry={refresh} />;

  // The API sends null, not an empty list, when there are no trains.
  const services = (data.services || []).filter(
    (service) => service.locationDetail && service.serviceUid
  );

  return (
    <>
      <div className="mb-3">
        <UpdateBar {...{ updatedAt, refreshing, error, canRefreshAt }} onRefresh={refresh} />
      </div>
      {services.length > 0 && data.later && (
        <LaterDepartures services={services} />
      )}
      {services.length > 0 && !data.later && (
        <DepartureBoard services={services} />
      )}
      {services.length === 0 && (
        <p className="panel p-8">
          No departures are listed for this station in the next{' '}
          {data.later === false ? 'two days' : 'hour'}.
        </p>
      )}
    </>
  );
};

const StationDetails = () => {
  const { stationCode } = useParams();
  const station = getStation(stationCode);

  return (
    <main className="page">
      <div className="page-columns lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <h1 className="page-title mb-5">
            {station ? `Departures from ${station.name}` : 'Station not found'}
          </h1>
          {station ? (
            <LiveBoard key={station.crs} crs={station.crs} />
          ) : (
            <p className="panel p-8">
              No UK station has the code “{stationCode}”. Try a search instead.
            </p>
          )}
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <SearchTrains />
        </aside>
      </div>
    </main>
  );
};

export default StationDetails;
