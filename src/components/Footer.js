import React from 'react';

// Realtime Trains requires a visible credit and link wherever its data is used.
const Footer = () => (
  <footer className="shell border-t border-rule py-4 text-soft">
    Train data from{' '}
    <a
      href="https://www.realtimetrains.co.uk"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-[44px] items-center font-bold text-ink underline"
    >
      Realtime Trains
    </a>
  </footer>
);

export default Footer;
