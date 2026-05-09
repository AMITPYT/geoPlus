import { AQI_CONFIG } from './constants';

export const formatNumber = (n, decimals = 0) => {
  if (n == null) return 'N/A';
  return Number(n).toLocaleString('en-IN', { maximumFractionDigits: decimals });
};

export const formatPopulation = (n) => {
  if (n == null) return 'N/A';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
};

export const formatTime = (iso) => {
  if (!iso) return 'N/A';
  return new Date(iso).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
  });
};

export const formatDateTime = (iso) => {
  if (!iso) return 'N/A';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
};

export const getAQIConfig = (index) => AQI_CONFIG[index] || {
  label: 'Unknown', color: '#888', bg: 'rgba(136,136,136,0.15)', desc: 'No data available.',
};

export const getWeatherIconUrl = (icon) =>
  icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : null;

export const windDirection = (deg) => {
  if (deg == null) return 'N/A';
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
};

export const tempToColor = (temp) => {
  if (temp == null) return '#888';
  if (temp <= 0)  return '#4fc3f7';
  if (temp <= 15) return '#81d4fa';
  if (temp <= 25) return '#aed581';
  if (temp <= 35) return '#ffb74d';
  return '#ef5350';
};

export const secondsAgo = (iso) => {
  if (!iso) return null;
  return Math.round((Date.now() - new Date(iso).getTime()) / 1000);
};
