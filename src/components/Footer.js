import React from 'react';

// Realtime Trains requires a visible credit and link wherever its data is used.
const Footer = () => (
  <footer className="mx-auto max-w-6xl px-4 pb-6 text-sm text-slate-600 sm:px-6">
    Train data from{' '}
    <a
      href="https://www.realtimetrains.co.uk"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-[44px] items-center font-semibold text-blue-800 underline"
    >
      Realtime Trains
    </a>
  </footer>
);

export default Footer;
