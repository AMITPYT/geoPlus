import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TemperatureGauge from './TemperatureGauge';
import AQIIndicator from './AQIIndicator';
import HistoryChart from './HistoryChart';
import {
  formatNumber, formatPopulation, formatDateTime,
  getAQIConfig, getWeatherIconUrl, windDirection, secondsAgo,
} from '../utils/helpers';
import { CITIES } from '../utils/constants';

const Row = ({ label, value, unit = '', mono = false }) => (
  <tr>
    <td>{label}</td>
    <td style={{ color: 'var(--text-primary)', fontFamily: mono ? 'var(--font-mono)' : 'inherit' }}>
      {value ?? 'N/A'}{value != null && unit ? ` ${unit}` : ''}
    </td>
  </tr>
);

export default function CityModal({ cityId, cityData, onClose }) {
  const cityMeta = CITIES.find(c => c.id === cityId);
  const { weather, aqi, population, currency, fetchedAt } = cityData || {};
  const aqiCfg = getAQIConfig(aqi?.index);
  const secs = secondsAgo(fetchedAt);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!cityData) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="modal"
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${cityMeta?.name} city insights`}
        >
          {/* ── Header ── */}
          <div className="modal-header">
            <div className="modal-city-info">
              <div className="modal-flag">{cityMeta?.emoji}</div>
              <div>
                <div className="modal-city-name">{cityMeta?.name}</div>
                <div className="modal-city-country">
                  {cityMeta?.country}
                  <span className="modal-coords">
                    {cityData.coordinates?.lat?.toFixed(4)}°, {cityData.coordinates?.lng?.toFixed(4)}°
                  </span>
                </div>
              </div>
            </div>
            <button className="modal-close" onClick={onClose} aria-label="Close modal">✕</button>
          </div>

          {/* ── Body ── */}
          <div className="modal-body">

            {/* Quick Stats */}
            <div className="stat-grid">
              <div className="stat-card">
                <div className="stat-card-label">🌡 Temperature</div>
                <div className="stat-card-value" style={{ color: 'var(--accent)' }}>
                  {weather?.temperature != null ? Math.round(weather.temperature) : '--'}
                  <span className="stat-card-unit">°C</span>
                </div>
                <div className="stat-card-sub">Feels {weather?.feelsLike != null ? Math.round(weather.feelsLike) : '--'}°C</div>
              </div>

              <div className="stat-card">
                <div className="stat-card-label">💧 Humidity</div>
                <div className="stat-card-value">{weather?.humidity ?? '--'}<span className="stat-card-unit">%</span></div>
                <div className="stat-card-sub">Pressure {weather?.pressure ?? '--'} hPa</div>
              </div>

              <div className="stat-card">
                <div className="stat-card-label">🌫 AQI</div>
                <div className="stat-card-value" style={{ color: aqiCfg.color }}>
                  {aqi?.index ?? '--'}
                  <span className="stat-card-unit" style={{ color: aqiCfg.color }}>{aqi?.category}</span>
                </div>
                <div className="stat-card-sub">PM2.5 · {aqi?.pm25?.toFixed(1) ?? 'N/A'} μg/m³</div>
              </div>

              <div className="stat-card">
                <div className="stat-card-label">👥 Population</div>
                <div className="stat-card-value" style={{ fontSize: 20 }}>
                  {formatPopulation(population?.total)}
                </div>
                <div className="stat-card-sub">{population?.source}</div>
              </div>

              <div className="stat-card">
                <div className="stat-card-label">💨 Wind</div>
                <div className="stat-card-value" style={{ fontSize: 20 }}>
                  {weather?.windSpeed?.toFixed(1) ?? '--'}
                  <span className="stat-card-unit">m/s</span>
                </div>
                <div className="stat-card-sub">{windDirection(weather?.windDirection)} · {weather?.windDirection ?? '--'}°</div>
              </div>

              <div className="stat-card">
                <div className="stat-card-label">👁 Visibility</div>
                <div className="stat-card-value" style={{ fontSize: 20 }}>
                  {weather?.visibility != null ? (weather.visibility / 1000).toFixed(1) : '--'}
                  <span className="stat-card-unit">km</span>
                </div>
                <div className="stat-card-sub">Clouds {weather?.cloudiness ?? '--'}%</div>
              </div>
            </div>

            {/* Gauges Row */}
            <div className="gauge-section">
              <div className="gauge-card">
                <div className="gauge-title">🌡 Temperature Gauge</div>
                <TemperatureGauge
                  temperature={weather?.temperature}
                  feelsLike={weather?.feelsLike}
                />
                {weather?.icon && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                    <img src={getWeatherIconUrl(weather.icon)} alt={weather.description} style={{ width: 36, height: 36 }} />
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                      {weather.description}
                    </span>
                  </div>
                )}
              </div>

              <div className="gauge-card">
                <div className="gauge-title">💱 Currency vs ₹ (INR)</div>
                {currency ? (
                  <div className="currency-card" style={{ width: '100%', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="currency-symbol">{currency.symbol}</div>
                      <div>
                        <div className="currency-name">{currency.name}</div>
                        <div className="currency-code">{currency.code}</div>
                      </div>
                    </div>
                    <div style={{ width: '100%', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                      <div className="rate-value">
                        ₹ {currency.rateToINR != null ? formatNumber(currency.rateToINR, 2) : 'N/A'}
                      </div>
                      <div className="rate-label">= 1 {currency.code}</div>
                      <div className="rate-inverse">
                        1 ₹ = {currency.rateFromINR != null ? currency.rateFromINR : 'N/A'} {currency.code}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 20 }}>No currency data</div>
                )}
              </div>
            </div>

            {/* AQI Section */}
            <div className="aqi-section">
              <AQIIndicator aqi={aqi} />
            </div>

            {/* Full Data Table */}
            <div className="data-table-section">
              <div className="section-title">📋 Complete Metrics</div>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Value</th>
                  </tr>
                </thead>
                <tbody>
                  <Row label="Temperature"      value={weather?.temperature != null ? `${weather.temperature.toFixed(1)}°C` : 'N/A'} mono />
                  <Row label="Feels Like"        value={weather?.feelsLike != null ? `${weather.feelsLike.toFixed(1)}°C` : 'N/A'} mono />
                  <Row label="Humidity"          value={weather?.humidity != null ? `${weather.humidity}%` : 'N/A'} mono />
                  <Row label="Pressure"          value={weather?.pressure != null ? `${weather.pressure} hPa` : 'N/A'} mono />
                  <Row label="Wind Speed"        value={weather?.windSpeed != null ? `${weather.windSpeed.toFixed(1)} m/s` : 'N/A'} mono />
                  <Row label="Wind Direction"    value={windDirection(weather?.windDirection)} mono />
                  <Row label="Visibility"        value={weather?.visibility != null ? `${(weather.visibility/1000).toFixed(1)} km` : 'N/A'} mono />
                  <Row label="Cloudiness"        value={weather?.cloudiness != null ? `${weather.cloudiness}%` : 'N/A'} mono />
                  <Row label="Condition"         value={weather?.description} />
                  <Row label="AQI Index"         value={aqi?.index != null ? `${aqi.index} (${aqi.category})` : 'N/A'} mono />
                  <Row label="PM2.5"             value={aqi?.pm25 != null ? `${aqi.pm25.toFixed(2)} μg/m³` : 'N/A'} mono />
                  <Row label="PM10"              value={aqi?.pm10 != null ? `${aqi.pm10.toFixed(2)} μg/m³` : 'N/A'} mono />
                  <Row label="Ozone (O₃)"        value={aqi?.o3 != null ? `${aqi.o3.toFixed(2)} μg/m³` : 'N/A'} mono />
                  <Row label="NO₂"               value={aqi?.no2 != null ? `${aqi.no2.toFixed(2)} μg/m³` : 'N/A'} mono />
                  <Row label="SO₂"               value={aqi?.so2 != null ? `${aqi.so2.toFixed(2)} μg/m³` : 'N/A'} mono />
                  <Row label="CO"                value={aqi?.co != null ? `${aqi.co.toFixed(2)} μg/m³` : 'N/A'} mono />
                  <Row label="Population"        value={formatPopulation(population?.total)} />
                  <Row label="Currency"          value={currency ? `${currency.name} (${currency.code})` : 'N/A'} />
                  <Row label="1 INR ="           value={currency?.rateFromINR != null ? `${currency.rateFromINR} ${currency.code}` : 'N/A'} mono />
                  <Row label={`1 ${currency?.code || 'curr'} =`} value={currency?.rateToINR != null ? `₹ ${formatNumber(currency.rateToINR, 4)}` : 'N/A'} mono />
                </tbody>
              </table>
            </div>

            {/* History Chart */}
            <div className="chart-section">
              <div className="section-title">📈 Historical Trends</div>
              <HistoryChart cityId={cityId} />
            </div>
          </div>

          {/* ── Footer ── */}
          <div className="modal-footer">
            <span>🕐 Last updated: {formatDateTime(fetchedAt)}</span>
            <span>{secs != null ? `${secs}s ago` : ''}</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
