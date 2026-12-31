import React, { useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import {
  CircleMarker,
  MapContainer,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';

/**
 * One finger scrolls the page past the map and two fingers move the map. A
 * mouse still drags it.
 */
const TouchScroll = () => {
  const map = useMap();
  useEffect(() => {
    const box = map.getContainer();
    const handleDown = ({ pointerType }) => {
      if (pointerType === 'touch') map.dragging.disable();
      else map.dragging.enable();
    };
    box.addEventListener('pointerdown', handleDown, true);
    return () => box.removeEventListener('pointerdown', handleDown, true);
  }, [map]);
  return null;
};

const RouteMap = ({ stops }) => {
  const positions = stops.map(({ lat, lon }) => [lat, lon]);
  const view =
    positions.length > 1
      ? { bounds: positions, boundsOptions: { padding: [30, 30] } }
      : { center: positions[0], zoom: 11 };

  return (
    <MapContainer
      {...view}
      scrollWheelZoom={false}
      className="h-80 w-full sm:h-[28rem] lg:h-[min(70vh,44rem)]"
    >
      <TouchScroll />
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <Polyline positions={positions} color="#14130f" weight={5} />
      {stops.map((stop, index) => {
        const isEnd = index === 0 || index === stops.length - 1;
        return (
          <CircleMarker
            key={`${stop.crs}-${index}`}
            center={positions[index]}
            radius={isEnd ? 9 : 6}
            pathOptions={{
              color: '#14130f',
              weight: 3,
              fillColor: isEnd ? '#ffd500' : '#ffffff',
              fillOpacity: 1,
            }}
          >
            <Tooltip>
              {index + 1}. {stop.name}
            </Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
};

export default RouteMap;
