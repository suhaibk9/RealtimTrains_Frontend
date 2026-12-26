import React from 'react';
import { useParams } from 'react-router-dom';
import DepartureBoard from './DepartureBoard';
import ServiceView from './ServiceView';
import BackLink from '../customComponents/BackLink';
import { SampleNotice } from '../customComponents/Status';
import { SAMPLE_BOARD, getSampleService } from '../constants/sampleData';

export const SampleBoard = () => (
  <main className="page">
    <div className="mx-auto max-w-3xl">
      <h1 className="page-title mb-3">
        Departures from {SAMPLE_BOARD.location.name}
      </h1>
      <SampleNotice />
      <DepartureBoard services={SAMPLE_BOARD.services} linkBase="/sample" />
    </div>
  </main>
);

export const SampleService = () => {
  const { serviceUid } = useParams();
  const service = getSampleService(serviceUid);
  if (!service) return <SampleBoard />;

  return (
    <ServiceView
      service={service}
      back={<BackLink to="/sample">Back to the sample board</BackLink>}
    >
      <SampleNotice />
    </ServiceView>
  );
};
