# Train Radar

Train Radar shows live departures for UK railway stations. Pick a station to get its board, then open a train to see how late it's running at each stop, with the route drawn on a map.

[Live site](https://realtim-trains-frontend.vercel.app) · [My portfolio](https://suhaibk9.in)

![Train Radar home page with a search box and a dot map of Britain's stations, Retford highlighted](docs/screenshots/home-desktop.webp)

The backend is hosted on a free tier that sleeps, so the first board of the day can take up to a minute to load. If you only want to see how the pages look, [`/sample`](https://realtim-trains-frontend.vercel.app/sample) has made-up trains and needs no backend at all.

## Boards and trains

![Departures from London Kings Cross with times and platforms](docs/screenshots/departures-desktop.webp)

This is King's Cross at 04:29 on 1 January 2027, with nothing leaving for more than an hour. When that happens, the board lists the next trains under a heading for each day.

![A Kings Cross to Edinburgh train with its timetable beside a route map](docs/screenshots/train-desktop.webp)

<p>
  <img src="docs/screenshots/home-mobile.webp" width="32%" alt="Home page on a phone">
  <img src="docs/screenshots/departures-mobile.webp" width="32%" alt="Kings Cross departures on a phone">
  <img src="docs/screenshots/train-mobile.webp" width="32%" alt="End of a timetable and the route map on a phone">
</p>

## How it works

`src/utils/usePolling.js` does most of the work. It reloads the open page every two minutes, skips hidden tabs until you come back to them, and never has two requests running at once. When a refresh fails, the last good data stays on screen next to an error message. "Refresh now" has a one-minute cooldown because the train API has a request limit.

The dot map on the home page is a single canvas with all 2,622 stations from `station_coords.json`. Dots near the mouse swell, and clicking or tapping opens the closest station. The code scales longitude by 0.58, because Britain comes out far too wide without it.

Search runs in the browser against the same list. An exact three-letter code always comes first, and apostrophes don't count, so "Kings Cross" and "King's Cross" find the same place. Your last five stations are kept in `localStorage`.

Route maps use Leaflet, which loads only when you open a train. Lines between stops are straight because the bundled data has station coordinates but no track geometry.

## Stack

React 18 (Create React App), React Router 6, Redux Toolkit for recent stations, Tailwind CSS 3, Framer Motion, React Leaflet, and Material UI for the station autocomplete. Axios makes the requests.

## Running it

You need Node 24.

```bash
npm install
npm start
```

`npm start` sends API calls through the proxy in `src/setupProxy.js`, since the hosted backend only accepts requests from the deployed site. To use your own backend, put its address in `.env.local`:

```bash
REACT_APP_API_URL=http://localhost:3000
```

It has to answer `GET /search/:crs` for a board and `GET /service/:uid/:year/:month/:day` for one train.

`npm test` covers delays across midnight, station search, failed refreshes and the refresh cooldown. `npm run build` makes the production build.

Train data comes from [Realtime Trains](https://www.realtimetrains.co.uk), and map tiles from [OpenStreetMap](https://www.openstreetmap.org/copyright).
