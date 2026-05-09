import { getAQIConfig } from '../utils/helpers';

export default function AQIIndicator({ aqi }) {
  if (!aqi) return null;

  const cfg = getAQIConfig(aqi.index);
  const pct = ((aqi.index - 1) / 4) * 100; // 1-5 → 0-100%
  const arrowLeft = Math.min(Math.max(pct, 3), 97);

  const segments = [
    { color: '#00e400', label: 'Good' },
    { color: '#ffff00', label: 'Fair' },
    { color: '#ff7e00', label: 'Moderate' },
    { color: '#ff0000', label: 'Poor' },
    { color: '#8f3f97', label: 'Very Poor' },
  ];

  const pollutants = [
    { name: 'PM2.5',  value: aqi.pm25, unit: 'μg/m³' },
    { name: 'PM10',   value: aqi.pm10, unit: 'μg/m³' },
    { name: 'O₃',     value: aqi.o3,   unit: 'μg/m³' },
    { name: 'NO₂',    value: aqi.no2,  unit: 'μg/m³' },
    { name: 'SO₂',    value: aqi.so2,  unit: 'μg/m³' },
    { name: 'CO',     value: aqi.co,   unit: 'μg/m³' },
  ];

  const fmt = (v) => v != null ? Number(v).toFixed(1) : 'N/A';

  return (
    <div className="aqi-bar-wrapper">
      <div className="aqi-header">
        <div>
          <div className="section-title" style={{ marginBottom: 4 }}>Air Quality Index</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{cfg.desc}</div>
        </div>
        <div
          className="aqi-badge"
          style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}40` }}
        >
          AQI {aqi.index} · {cfg.label}
        </div>
      </div>

      {/* Scale bar */}
      <div className="aqi-scale" style={{ marginBottom: 4 }}>
        {segments.map(s => (
          <div key={s.label} className="aqi-scale-segment" style={{ background: s.color }} />
        ))}
      </div>

      {/* Arrow indicator */}
      <div className="aqi-indicator-line" style={{ marginBottom: 12 }}>
        <div
          className="aqi-indicator-arrow"
          style={{ left: `${arrowLeft}%`, borderBottomColor: cfg.color }}
        />
      </div>

      {/* Pollutant breakdown */}
      <div className="aqi-pollutants">
        {pollutants.map(p => (
          <div className="pollutant-item" key={p.name}>
            <div className="pollutant-name">{p.name}</div>
            <div className="pollutant-value" style={{ color: cfg.color }}>
              {fmt(p.value)}
            </div>
            <div className="pollutant-unit">{p.unit}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
