import React from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import SearchTrains from './SearchTrains';
import { POPULAR_STATIONS } from '../constants/popularStations';
import { addRecentStation } from '../utils/inputSlice';

const Home = () => {
  const dispatch = useDispatch();

  return (
    <main className="page">
      <div className="page-columns">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl text-balance font-extrabold tracking-tight text-blue-900 sm:text-5xl">
            Live train departures across the UK
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-700">
            Train Radar shows each station's departures as they change. Open a
            train to see its stops, platforms, delays and route on a map.
          </p>

          <h2 className="mb-3 mt-10 text-lg font-bold">Popular stations</h2>
          <ul className="grid grid-cols-1 gap-2 xs:grid-cols-2 sm:grid-cols-3">
            {POPULAR_STATIONS.map((station) => (
              <li key={station.crs}>
                <Link
                  to={`/search/${station.crs}`}
                  className="station-link"
                  onClick={() => dispatch(addRecentStation(station))}
                >
                  {station.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <aside className="page-aside order-first lg:order-none">
          <SearchTrains />
        </aside>
      </div>
    </main>
  );
};

export default Home;
