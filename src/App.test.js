import axios from 'axios';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { routes } from './App';
import inputReducer from './utils/inputSlice';
import { SAMPLE_BOARD, getSampleService } from './constants/sampleData';
import { getDelay, formatTime, getUkDate } from './utils/format';
import { getStation, searchStations } from './utils/stations';
import { COOLDOWN_MS, REFRESH_MS } from './utils/usePolling';

jest.mock('axios');
// Leaflet needs a real browser; the map is covered by checks in Chrome.
jest.mock('./components/RouteMap', () => ({ stops }) => (
  <div>Map with {stops.length} stops</div>
));

const renderAt = (path) => {
  window.scrollTo = jest.fn();
  const store = configureStore({ reducer: { input: inputReducer } });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  );
  return router;
};

beforeEach(() => axios.get.mockReset());
afterEach(() => jest.useRealTimers());

test('formats times and works out delays across midnight', () => {
  expect(formatTime('0905')).toBe('09:05');
  expect(formatTime(undefined)).toBe('');
  expect(getDelay('1153', '1159')).toBe(6);
  expect(getDelay('2358', '0004')).toBe(6);
  expect(getDelay('0001', '2359')).toBe(-2);
  expect(getUkDate(new Date('2026-07-01T23:30:00Z'))).toBe('2026-07-02');
});

test('finds stations by code, name and without apostrophes', () => {
  expect(searchStations('kgx')[0].crs).toBe('KGX');
  expect(searchStations("king's cross")[0].crs).toBe('KGX');
  expect(searchStations('leeds')[0].crs).toBe('LDS');
  expect(searchStations('zzzz')).toEqual([]);
  expect(getStation('yrk').name).toBe('York');
});

test('goes from a search to the departure board', async () => {
  axios.get.mockResolvedValue({ data: SAMPLE_BOARD });
  const router = renderAt('/');
  fireEvent.change(screen.getByLabelText('Station name or code'), {
    target: { value: 'york' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Show departures' }));
  expect(await screen.findAllByTestId('departure')).toHaveLength(3);
  expect(router.state.location.pathname).toBe('/search/YRK');
  expect(screen.getByText('Expected 11:59 (6 min late)')).toBeInTheDocument();
  expect(screen.getByText('Cancelled')).toBeInTheDocument();
});

test('suggests stations from the first text entered', async () => {
  axios.get.mockResolvedValue({ data: SAMPLE_BOARD });
  const router = renderAt('/');
  const input = screen.getByLabelText('Station name or code');
  input.focus();
  fireEvent.change(input, { target: { value: 'york' } });
  fireEvent.click(await screen.findByRole('option', { name: /^York YRK|^YorkYRK/ }));
  expect(await screen.findAllByTestId('departure')).toHaveLength(3);
  expect(router.state.location.pathname).toBe('/search/YRK');
});

test('links to the date the train started on', async () => {
  const [service] = SAMPLE_BOARD.services;
  axios.get.mockResolvedValue({
    data: { services: [{ ...service, runDate: '2026-12-25' }] },
  });
  renderAt('/search/YRK');
  expect(await screen.findByTestId('departure')).toHaveAttribute(
    'href',
    '/service/SAMPLE1/2026/12/25'
  );
});

test('handles a station with no trains', async () => {
  axios.get.mockResolvedValue({ data: { services: null } });
  renderAt('/search/YRK');
  expect(await screen.findByText(/No departures are listed/)).toBeInTheDocument();
});

test('shows an error, then recovers on retry', async () => {
  axios.get.mockRejectedValueOnce(new Error('500'));
  axios.get.mockResolvedValueOnce({ data: SAMPLE_BOARD });
  renderAt('/search/YRK');
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not load departures'
  );
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findAllByTestId('departure')).toHaveLength(3);
});

test('keeps the board on screen when a refresh fails', async () => {
  jest.useFakeTimers();
  axios.get.mockResolvedValueOnce({ data: SAMPLE_BOARD });
  axios.get.mockRejectedValueOnce(new Error('500'));
  renderAt('/search/YRK');
  await act(async () => {});
  await act(async () => jest.advanceTimersByTime(REFRESH_MS));
  expect(axios.get).toHaveBeenCalledTimes(2);
  expect(screen.getAllByTestId('departure')).toHaveLength(3);
  expect(screen.getByText(/last refresh failed/)).toBeInTheDocument();
});

test('shows the stops and map of a train', async () => {
  axios.get.mockResolvedValue({ data: getSampleService('SAMPLE1') });
  renderAt('/service/SAMPLE1/2026/12/26');
  expect(
    await screen.findByRole('heading', {
      name: 'London Kings Cross to Edinburgh Waverley',
    })
  ).toBeInTheDocument();
  expect(screen.getByText('Approaching')).toBeInTheDocument();
  expect(await screen.findByText('Map with 5 stops')).toBeInTheDocument();
});

test('explains an unknown station code without calling the API', () => {
  renderAt('/search/ZZZ');
  expect(screen.getByText('Station not found')).toBeInTheDocument();
  expect(axios.get).not.toHaveBeenCalled();
});

test('labels sample data', () => {
  renderAt('/sample');
  expect(screen.getByText('Sample data.')).toBeInTheDocument();
  expect(axios.get).not.toHaveBeenCalled();
});

test('links to the sample board from the home page only', async () => {
  axios.get.mockResolvedValue({ data: SAMPLE_BOARD });
  const router = renderAt('/');
  expect(screen.getByRole('link', { name: 'Sample board' })).toBeInTheDocument();
  await act(() => router.navigate('/search/YRK'));
  expect(await screen.findAllByTestId('departure')).toHaveLength(3);
  expect(screen.queryByRole('link', { name: 'Sample board' })).toBeNull();
});

test('shows when the backend got the data, not when it was sent', async () => {
  const fetchedAt = '2026-12-26T09:41:07.000Z';
  axios.get.mockResolvedValue({ data: { ...SAMPLE_BOARD, fetchedAt } });
  renderAt('/search/YRK');
  const time = new Date(fetchedAt).toLocaleTimeString('en-GB');
  expect(await screen.findByText(new RegExp(`Updated at ${time}`))).toBeInTheDocument();
});

test('shows the next trains, by day, when none leave within the hour', async () => {
  const [service] = SAMPLE_BOARD.services;
  const locationDetail = {
    ...service.locationDetail,
    realtimeDeparture: undefined,
    departureDate: '2099-12-27',
  };
  axios.get.mockResolvedValue({
    data: { later: true, services: [{ ...service, locationDetail }] },
  });
  renderAt('/search/YRK');
  expect(await screen.findByText(/These are the next trains/)).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Sunday, 27 December 2099' })
  ).toBeInTheDocument();
  expect(screen.getByText('Scheduled')).toBeInTheDocument();
});

test('counts down to the next update and limits manual refreshes', async () => {
  jest.useFakeTimers();
  axios.get.mockResolvedValue({ data: SAMPLE_BOARD });
  renderAt('/search/YRK');
  await act(async () => {});
  const pass = (ms) => act(async () => jest.advanceTimersByTime(ms));
  const button = () => screen.getByRole('button', { name: /^Refresh/ });

  expect(screen.getByText('Next update in 120 seconds')).toBeInTheDocument();
  expect(button()).toBeDisabled();
  await pass(1000);
  expect(screen.getByText('Next update in 119 seconds')).toBeInTheDocument();
  expect(button()).toHaveTextContent('Refresh in 59s');
  await pass(COOLDOWN_MS - 1000);
  expect(screen.getByText('Next update in 60 seconds')).toBeInTheDocument();

  expect(button()).toHaveTextContent('Refresh now');
  await act(async () => fireEvent.click(button()));
  expect(axios.get).toHaveBeenCalledTimes(2);
  expect(axios.get.mock.calls[1][1].params).toEqual({ fresh: 1 });
  expect(screen.getByText('Next update in 120 seconds')).toBeInTheDocument();
  expect(button()).toBeDisabled();

  await pass(REFRESH_MS);
  expect(axios.get).toHaveBeenCalledTimes(3);
  expect(axios.get.mock.calls[2][1].params).toBeUndefined();
});

test('shows no countdown on the sample board', () => {
  renderAt('/sample');
  expect(screen.queryByText(/Next update/)).toBeNull();
});

test('credits Realtime Trains on every page', () => {
  renderAt('/sample');
  expect(screen.getByRole('link', { name: 'Realtime Trains' })).toHaveAttribute(
    'href',
    'https://www.realtimetrains.co.uk'
  );
});

test('goes back from a train to the board it was opened from', async () => {
  axios.get.mockImplementation((url) =>
    Promise.resolve({
      data: url.includes('/search/') ? SAMPLE_BOARD : getSampleService('SAMPLE1'),
    })
  );
  const router = renderAt('/search/KGX');
  fireEvent.click((await screen.findAllByTestId('departure'))[0]);
  const back = await screen.findByRole('link', {
    name: 'Back to London Kings Cross departures',
  });
  expect(back).toHaveAttribute('href', '/search/KGX');
  await act(async () => fireEvent.click(back));
  expect(router.state.location.pathname).toBe('/search/KGX');
  expect(router.state.historyAction).toBe('POP');
});

test('offers the home page on a train opened from a shared link', async () => {
  axios.get.mockRejectedValue(new Error('500'));
  renderAt('/service/SAMPLE1/2026/12/26');
  expect(await screen.findByRole('alert')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Find a station' })).toHaveAttribute('href', '/');
});
