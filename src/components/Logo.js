import React from 'react';

/** A T on one flap of a departure board. Takes the colour of the text. */
const Logo = ({ className }) => (
  <svg viewBox="16 16 224 224" className={className} aria-hidden="true">
    <path
      fill="currentColor"
      d="M48 16H208C225.67 16 240 30.33 240 48V121H149V102H196V60H60V102H107V121H16V48C16 30.33 30.33 16 48 16ZM16 135H107V200H149V135H240V208C240 225.67 225.67 240 208 240H48C30.33 240 16 225.67 16 208Z"
    />
  </svg>
);

export default Logo;
