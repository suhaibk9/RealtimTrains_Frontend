import React from 'react';
import { Link } from 'react-router-dom';
import { useCountdown } from '../utils/nextUpdate';

export const SlowNotice = () => (
  <p role="status" className="notice">
    The demo server sleeps when nobody is using it. It is starting now, which
    can take up to a minute.
  </p>
);

export const SampleNotice = () => (
  <p className="notice">
    <strong>Sample data.</strong> These trains are made up to show how the page
    works.
  </p>
);

export const LoadError = ({ what, onRetry, showSample = true }) => (
  <div role="alert" className="panel p-6 sm:p-10">
    <h2 className="section-title">Could not load {what}</h2>
    <p className="mt-3 max-w-md text-soft">
      Live train data is not available right now.
      {showSample && ' You can look at an example with sample data instead.'}
    </p>
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      <button type="button" className="btn-primary" onClick={onRetry}>
        Try again
      </button>
      {showSample && (
        <Link to="/sample" className="btn-secondary">
          See a sample board
        </Link>
      )}
    </div>
  </div>
);

export const Skeleton = ({ label, rows = 6 }) => (
  <div>
    <p className="sr-only" role="status">
      {label}
    </p>
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="skeleton-row" />
    ))}
  </div>
);

const RefreshButton = ({ canRefreshAt, refreshing, onRefresh }) => {
  const wait = useCountdown(canRefreshAt);
  let label = 'Refresh now';
  if (refreshing) label = 'Refreshing…';
  else if (wait > 0) label = `Refresh in ${wait}s`;

  return (
    <button
      type="button"
      className="text-button tabular-nums"
      onClick={onRefresh}
      disabled={refreshing || wait > 0}
    >
      {label}
    </button>
  );
};

export const UpdateBar = ({ updatedAt, error, ...button }) => (
  <div className="flex flex-wrap items-center gap-x-4 text-soft">
    <p role="status">
      {error ? (
        <span className="font-semibold text-stop">
          The last refresh failed. Showing trains from{' '}
          {updatedAt.toLocaleTimeString('en-GB')}.
        </span>
      ) : (
        <>Updated at {updatedAt.toLocaleTimeString('en-GB')}</>
      )}
    </p>
    <RefreshButton {...button} />
  </div>
);
