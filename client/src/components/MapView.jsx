import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { CITIES } from '../utils/constants';
import { getAQIConfig, tempToColor } from '../utils/helpers';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon path issue with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const createCityIcon = (cityMeta, data) => {
  const temp = data?.weather?.temperature;
  const aqiIdx = data?.aqi?.index;
  const aqiCfg = getAQIConfig(aqiIdx);
  const tempColor = tempToColor(temp);
  const emoji = cityMeta.emoji || '📍';

  const html = `
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer;">
      <div style="
        width:42px;height:42px;border-radius:50%;
        background:linear-gradient(135deg,${tempColor}33,${tempColor}55);
        border:2px solid ${tempColor}99;
        display:flex;align-items:center;justify-content:center;
        font-size:19px;
        box-shadow:0 0 0 4px ${tempColor}22,0 4px 16px rgba(0,0,0,0.6);
        transition:all 0.25s ease;
        position:relative;z-index:2;
      ">
        ${emoji}
      </div>
      <div style="
        position:absolute;top:0;left:0;
        width:42px;height:42px;border-radius:50%;
        border:2px solid ${aqiCfg.color}55;
        animation:marker-pulse 2.5s ease-out infinite;
        pointer-events:none;
      "></div>
      <div style="
        margin-top:5px;
        background:rgba(10,14,26,0.92);
        backdrop-filter:blur(8px);
        border:1px solid rgba(255,255,255,0.1);
        border-radius:6px;padding:2px 7px;
        font-size:10px;font-weight:700;
        color:#e8f0fe;white-space:nowrap;
        box-shadow:0 2px 8px rgba(0,0,0,0.5);
        font-family:Inter,sans-serif;
      ">
        ${cityMeta.name}${temp != null ? ` · ${Math.round(temp)}°C` : ''}
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: '',
    iconSize: [60, 66],
    iconAnchor: [30, 14],
    popupAnchor: [0, -14],
  });
};

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function AnimatedMarkers({ dataMap, onCityClick }) {
  // Use dataMap to construct the cities list so dynamic cities are included
  const dynamicCities = Object.values(dataMap).map(data => {
    // If it's one of the base 10 cities, use its metadata. Otherwise construct basic meta.
    const baseMeta = CITIES.find(c => c.id === data.cityId);
    return {
      id: data.cityId,
      name: data.name,
      country: data.country,
      coordinates: data.coordinates.lat ? [data.coordinates.lat, data.coordinates.lng] : data.coordinates,
      emoji: baseMeta ? baseMeta.emoji : '📍',
      ...baseMeta,
    };
  });

  return dynamicCities.map(city => {
    const data = dataMap[city.id];
    const icon = createCityIcon(city, data);
    return (
      <Marker
        key={city.id}
        position={city.coordinates}
        icon={icon}
        eventHandlers={{ click: () => onCityClick(city.id) }}
        zIndexOffset={1000}
      />
    );
  });
}

export default function MapView({ dataMap, onCityClick, onMapClick }) {
  return (
    <MapContainer
      center={[20, 10]}
      zoom={2.4}
      minZoom={2}
      maxZoom={10}
      scrollWheelZoom={true}
      style={{ width: '100%', height: '100%' }}
      zoomControl={true}
      worldCopyJump={true}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        subdomains="abcd"
        maxZoom={20}
      />
      <MapClickHandler onMapClick={onMapClick} />
      <AnimatedMarkers dataMap={dataMap} onCityClick={onCityClick} />
    </MapContainer>
  );
}
