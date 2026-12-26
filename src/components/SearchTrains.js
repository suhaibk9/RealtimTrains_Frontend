import React, { useState } from 'react';
import { Autocomplete, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { addRecentStation } from '../utils/inputSlice';
import { searchStations } from '../utils/stations';

const SearchTrains = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const recentlySelected = useSelector((state) => state.input.recentlySelected);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const options = searchStations(text);

  const goTo = (station) => {
    dispatch(addRecentStation(station));
    setText('');
    setOpen(false);
    navigate(`/search/${station.crs}`);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (options.length > 0) goTo(options[0]);
    else setNotFound(true);
  };

  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="search-title">
      <h2 id="search-title" className="mb-4 text-lg font-bold">
        Find a station
      </h2>
      <form onSubmit={handleSubmit}>
        <Autocomplete
          options={options}
          // searchStations has already filtered and ranked the options.
          filterOptions={(list) => list}
          getOptionLabel={(option) => option.name}
          getOptionKey={(option) => option.crs}
          value={null}
          inputValue={text}
          onInputChange={(event, value, reason) => {
            if (reason === 'reset') return;
            setText(value);
            setNotFound(false);
            setOpen(true);
          }}
          onChange={(event, station) => station && goTo(station)}
          open={open && Boolean(text.trim())}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          forcePopupIcon={false}
          noOptionsText="No station matches"
          renderOption={({ key, ...props }, option) => (
            <li key={option.crs} {...props}>
              <span className="flex min-h-[36px] w-full items-center justify-between gap-4">
                {option.name}
                <span className="text-sm text-slate-500">{option.crs}</span>
              </span>
            </li>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Station name or code"
              error={notFound}
              helperText={
                notFound ? 'Enter the name or 3-letter code of a UK station.' : ''
              }
            />
          )}
        />
        <button type="submit" className="btn-primary mt-3 w-full">
          Show departures
        </button>
      </form>

      {recentlySelected.length > 0 && (
        <div className="mt-6">
          <h3 className="mb-2 text-sm font-semibold text-slate-600">Recent</h3>
          <ul className="flex flex-wrap gap-2">
            {recentlySelected.map((station) => (
              <li key={station.crs}>
                <Link
                  to={`/search/${station.crs}`}
                  className="chip"
                  onClick={() => dispatch(addRecentStation(station))}
                >
                  {station.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default SearchTrains;
