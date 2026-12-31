import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { useCountdown, useNextUpdate } from '../utils/nextUpdate';

const NextUpdate = () => {
  const { at, updating } = useNextUpdate();
  const seconds = useCountdown(at);
  if (!at && !updating) return null;

  return (
    <p role="timer" className="whitespace-nowrap text-sm font-semibold tabular-nums min-[360px]:text-base">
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
    <header className="sticky top-0 z-[1100] bg-signal text-ink">
      <div className="shell flex items-center justify-between">
        <Link to="/" className="nav-link -ml-2 gap-2.5 whitespace-nowrap text-xl !font-black tracking-tight [font-stretch:78%]">
          <Logo className="h-8 w-8 flex-none" />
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
