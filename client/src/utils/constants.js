export const CITIES = [
  { id: 'toronto', name: 'Toronto', country: 'Canada', emoji: '🇨🇦', coordinates: [43.6510, -79.3470] },
  { id: 'berlin', name: 'Berlin', country: 'Germany', emoji: '🇩🇪', coordinates: [52.5200, 13.4050] },
  { id: 'rome', name: 'Rome', country: 'Italy', emoji: '🇮🇹', coordinates: [41.9028, 12.4964] },
  { id: 'cairo', name: 'Cairo', country: 'Egypt', emoji: '🇪🇬', coordinates: [30.0444, 31.2357] },
  { id: 'singapore', name: 'Singapore', country: 'Singapore', emoji: '🇸🇬', coordinates: [1.3521, 103.8198] },
  { id: 'seoul', name: 'Seoul', country: 'South Korea', emoji: '🇰🇷', coordinates: [37.5665, 126.9780] },
  { id: 'mexicocity', name: 'Mexico City', country: 'Mexico', emoji: '🇲🇽', coordinates: [19.4326, -99.1332] },
  { id: 'buenosaires', name: 'Buenos Aires', country: 'Argentina', emoji: '🇦🇷', coordinates: [-34.6037, -58.3816] },
  { id: 'capetown', name: 'Cape Town', country: 'South Africa', emoji: '🇿🇦', coordinates: [-33.9249, 18.4241] },
  { id: 'delhi', name: 'Delhi', country: 'India', emoji: '🇮🇳', coordinates: [28.7041, 77.1025] },
];

export const AQI_CONFIG = {
  1: { label: 'Good', color: '#00e400', bg: 'rgba(0,228,0,0.15)', desc: 'Air quality is satisfactory.' },
  2: { label: 'Fair', color: '#ffff00', bg: 'rgba(255,255,0,0.15)', desc: 'Acceptable air quality.' },
  3: { label: 'Moderate', color: '#ff7e00', bg: 'rgba(255,126,0,0.15)', desc: 'Sensitive groups affected.' },
  4: { label: 'Poor', color: '#ff0000', bg: 'rgba(255,0,0,0.15)', desc: 'Everyone may be affected.' },
  5: { label: 'Very Poor', color: '#8f3f97', bg: 'rgba(143,63,151,0.15)', 'desc': 'Health emergency conditions.' },
};

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const POLL_INTERVAL = 30000; // 30 seconds
