# Train Radar

Live UK train departures, built with React. Pick a station to see its departures, then open a train to see its stops, platforms, delays and route on a map.

**Live demo:** https://realtim-trains-frontend.vercel.app

## Features

- Search all 2,622 stations in the bundled list by name or three-letter code
- Departure board and train pages that refresh every two minutes, without hiding the data already on screen
- Route map drawn from bundled station coordinates
- Recently viewed stations, saved in the browser
- A clearly labelled sample board at `/sample`, for when the live data is unavailable

## Tech

React 18, React Router, Redux Toolkit, Tailwind CSS, Material UI (station search) and Leaflet. Train data comes from a separate backend.

## Running locally

```bash
npm install
npm start
npm test
npm run build
```

Set `REACT_APP_API_URL` to use another backend, for example `http://localhost:3000`. The backend needs two routes:

- `GET /search/:crs` for a station's departures
- `GET /service/:uid/:year/:month/:day` for one train

The hosted backend runs on a free tier that sleeps, so the first request can take up to a minute.
