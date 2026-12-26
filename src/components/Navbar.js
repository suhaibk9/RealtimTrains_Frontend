import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => (
  <header className="sticky top-0 z-[1100] bg-blue-800 text-white">
    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6">
      <Link to="/" className="nav-link -ml-2 text-lg font-bold">
        Train Radar
      </Link>
      <nav aria-label="Main">
        <Link to="/sample" className="nav-link -mr-2">
          Sample board
        </Link>
      </nav>
    </div>
  </header>
);

export default Navbar;
