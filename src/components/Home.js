import React from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import SearchTrains from './SearchTrains';
import StationMap from './StationMap';
import { POPULAR_STATIONS } from '../constants/popularStations';
import { ScrollWords } from '../motion';
import { addRecentStation } from '../utils/inputSlice';

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const openStation = (station) => {
    dispatch(addRecentStation(station));
    navigate(`/search/${station.crs}`);
  };

  return (
    <main>
      <div className="home-hero">
        <div className="shell home-grid">
          <div className="home-copy">
            <h1 className="home-title">Live train departures across the UK</h1>
            <p className="mb-8 mt-6 max-w-[40ch] text-xl leading-snug">
              Train Radar shows each station's departures as they change.
            </p>
            <SearchTrains />
            <p className="map-hint mt-8">
              Every dot is a station. Click one to open its board.
            </p>
          </div>
          <StationMap onSelect={openStation} />
        </div>
      </div>

      <section className="shell py-16 sm:py-24" aria-labelledby="popular-title">
        <h2 id="popular-title" className="section-title mb-6">
          Popular stations
        </h2>
        <ul className="station-index">
          {POPULAR_STATIONS.map((station) => (
            <li key={station.crs}>
              <Link
                to={`/search/${station.crs}`}
                className="station-link"
                onClick={() => dispatch(addRecentStation(station))}
              >
                {station.name}
                <span className="station-code">{station.crs}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="statement">
        <div className="shell">
          <ScrollWords>
            Open a train to see its stops, platforms, delays and route on a map.
          </ScrollWords>
        </div>
      </div>
    </main>
  );
};

export default Home;
