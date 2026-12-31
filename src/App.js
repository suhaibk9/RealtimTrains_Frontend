import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
  ScrollRestoration,
} from 'react-router-dom';
import Footer from './components/Footer';
import Home from './components/Home';
import Navbar from './components/Navbar';
import { SampleBoard, SampleService } from './components/Sample';
import ServiceDetails from './components/ServiceDetails';
import StationDetails from './components/StationDetails';
import { MotionProvider } from './motion';
import ErrorComponent from './customComponents/ErrorComponent';

export const routes = [
  {
    path: '/',
    element: (
      <MotionProvider>
        <Navbar />
        <Outlet />
        <Footer />
        <ScrollRestoration />
      </MotionProvider>
    ),
    children: [
      { path: '/', element: <Home /> },
      { path: '/search/:stationCode', element: <StationDetails /> },
      {
        path: '/service/:serviceUid/:year/:month/:day',
        element: <ServiceDetails />,
      },
      { path: '/sample', element: <SampleBoard /> },
      { path: '/sample/:serviceUid', element: <SampleService /> },
    ],
    errorElement: <ErrorComponent />,
  },
];

const appRouter = createBrowserRouter(routes);

const App = () => <RouterProvider router={appRouter} />;

export default App;
