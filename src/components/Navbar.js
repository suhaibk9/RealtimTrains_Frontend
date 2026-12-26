import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCountdown, useNextUpdate } from '../utils/nextUpdate';

const NextUpdate = () => {
  const { at, updating } = useNextUpdate();
  const seconds = useCountdown(at);
  if (!at && !updating) return null;

  return (
    <p role="timer" className="whitespace-nowrap text-xs font-medium tabular-nums min-[360px]:text-sm">
      {updating || seconds === 0
        ? 'Updating…'
        : `Next update in ${seconds} second${seconds === 1 ? '' : 's'}`}
    </p>
  );
};

const Navbar = () => {
  const { pathname } = useLocation();

  // The home page offers the sample board. Live pages show the countdown.
  return (
    <header className="sticky top-0 z-[1100] bg-blue-800 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="nav-link -ml-2 whitespace-nowrap text-lg font-bold">
          Train Radar
        </Link>
        {pathname === '/' ? (
          <nav aria-label="Main">
            <Link to="/sample" className="nav-link -mr-2">
              Sample board
            </Link>
          </nav>
        ) : (
          <NextUpdate />
        )}
      </div>
    </header>
  );
};

export default Navbar;
