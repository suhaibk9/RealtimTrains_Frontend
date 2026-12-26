// Made-up services, used only when a visitor chooses to see an example.
const call = (crs, description, arrive, depart, platform, extra = {}) => ({
  crs,
  description,
  gbttBookedArrival: arrive,
  gbttBookedDeparture: depart,
  realtimeArrival: extra.late ? extra.realArrive : arrive,
  realtimeDeparture: extra.late ? extra.realDepart : depart,
  platform,
  displayAs: 'CALL',
  ...extra,
});

const SERVICES = [
  {
    serviceUid: 'SAMPLE1',
    trainIdentity: '1A01',
    atocName: 'LNER',
    locations: [
      call('KGX', 'London Kings Cross', undefined, '1000', '4', {
        displayAs: 'ORIGIN',
        realtimeDepartureActual: true,
      }),
      call('PBO', 'Peterborough', '1046', '1047', '4', {
        realtimeArrivalActual: true,
        realtimeDepartureActual: true,
      }),
      call('YRK', 'York', '1150', '1153', '5', {
        late: true,
        realArrive: '1156',
        realDepart: '1159',
        serviceLocation: 'APPR_STAT',
      }),
      call('NCL', 'Newcastle', '1250', '1252', '2', {
        late: true,
        realArrive: '1255',
        realDepart: '1257',
      }),
      call('EDB', 'Edinburgh Waverley', '1422', undefined, '7', {
        displayAs: 'DESTINATION',
      }),
    ],
  },
  {
    serviceUid: 'SAMPLE2',
    trainIdentity: '1P02',
    atocName: 'TransPennine Express',
    locations: [
      call('NCL', 'Newcastle', undefined, '1100', '8', {
        displayAs: 'ORIGIN',
        realtimeDepartureActual: true,
      }),
      call('YRK', 'York', '1158', '1201', '4'),
      call('LDS', 'Leeds', '1225', '1228', '16'),
      call('HUD', 'Huddersfield', '1246', '1247', '4'),
      call('MAN', 'Manchester Piccadilly', '1318', undefined, '1', {
        displayAs: 'DESTINATION',
      }),
    ],
  },
  {
    serviceUid: 'SAMPLE3',
    trainIdentity: '2C03',
    atocName: 'Northern',
    locations: [
      call('YRK', 'York', undefined, '1210', '8', {
        displayAs: 'CANCELLED_CALL',
        isOrigin: true,
      }),
      call('HGT', 'Harrogate', '1247', '1248', '2', {
        displayAs: 'CANCELLED_CALL',
      }),
      call('LDS', 'Leeds', '1326', undefined, '9', {
        displayAs: 'CANCELLED_CALL',
      }),
    ],
  },
];

const toService = (service) => ({
  ...service,
  origin: [{ description: service.locations[0].description }],
  destination: [
    { description: service.locations[service.locations.length - 1].description },
  ],
});

export const SAMPLE_BOARD = {
  location: { name: 'York', crs: 'YRK' },
  services: SERVICES.map((service) => ({
    ...toService(service),
    locationDetail: {
      ...service.locations.find((location) => location.crs === 'YRK'),
      destination: toService(service).destination,
    },
  })),
};

export const getSampleService = (uid) => {
  const service = SERVICES.find((item) => item.serviceUid === uid);
  return service ? toService(service) : null;
};
