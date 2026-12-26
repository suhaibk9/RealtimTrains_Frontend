import React from 'react';
import { Link, useRouteError } from 'react-router-dom';
import Navbar from '../components/Navbar';

const ErrorComponent = () => {
  const notFound = useRouteError()?.status === 404;

  return (
    <>
      <Navbar />
      <main className="page">
        <div className="panel mx-auto max-w-lg p-6 text-center sm:p-10">
          <h1 className="page-title">
            {notFound ? 'Page not found' : 'Something went wrong'}
          </h1>
          <p className="mt-2 text-slate-600">
            {notFound
              ? 'There is nothing at this address.'
              : 'The page hit an unexpected error. Reloading may fix it.'}
          </p>
          <Link to="/" className="btn-primary mt-6">
            Go to home
          </Link>
        </div>
      </main>
    </>
  );
};

export default ErrorComponent;
