import React from 'react';
import { useParams } from 'react-router-dom';
import ServiceView from './ServiceView';
import { BackToBoard } from '../customComponents/BackLink';
import { LoadError, Skeleton, SlowNotice, UpdateBar } from '../customComponents/Status';
import { getServiceUrl } from '../utils/api';
import { formatDate } from '../utils/format';
import usePolling from '../utils/usePolling';

const ServiceDetails = () => {
  const { serviceUid, year, month, day } = useParams();
  const { data, error, loading, refreshing, slow, updatedAt, canRefreshAt, refresh } =
    usePolling(getServiceUrl(serviceUid, year, month, day));

  if (loading) {
    return (
      <main className="page">
        <BackToBoard />
        {slow && <SlowNotice />}
        <Skeleton label="Loading train" />
      </main>
    );
  }

  if (!data?.locations?.length) {
    return (
      <main className="page">
        <BackToBoard />
        <LoadError what="this train" onRetry={refresh} />
      </main>
    );
  }

  return (
    <ServiceView
      service={data}
      subtitle={formatDate(year, month, day)}
      back={<BackToBoard />}
    >
      <UpdateBar {...{ updatedAt, refreshing, error, canRefreshAt }} onRefresh={refresh} />
    </ServiceView>
  );
};

export default ServiceDetails;
