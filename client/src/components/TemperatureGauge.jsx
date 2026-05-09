import { tempToColor } from '../utils/helpers';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const toRad = (deg) => (deg * Math.PI) / 180;

function Arc({ cx, cy, r, startDeg, endDeg, color, strokeWidth = 10 }) {
  const start = toRad(startDeg - 90);
  const end   = toRad(endDeg - 90);
  const x1 = cx + r * Math.cos(start);
  const y1 = cy + r * Math.sin(start);
  const x2 = cx + r * Math.cos(end);
  const y2 = cy + r * Math.sin(end);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return (
    <path
      d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  );
}

export default function TemperatureGauge({ temperature, feelsLike }) {
  const minTemp = -20, maxTemp = 55;
  const pct = clamp((temperature - minTemp) / (maxTemp - minTemp), 0, 1);
  const angleDeg = -135 + pct * 270; // -135 → 135 degrees

  const cx = 80, cy = 80, r = 56;
  const nx = cx + r * Math.cos(toRad(angleDeg - 90));
  const ny = cy + r * Math.sin(toRad(angleDeg - 90));

  const arcColor = tempToColor(temperature);

  return (
    <svg viewBox="0 0 160 130" className="gauge-svg" aria-label={`Temperature: ${temperature}°C`}>
      {/* Track */}
      <Arc cx={cx} cy={cy} r={r} startDeg={-135} endDeg={135}
        color="rgba(255,255,255,0.06)" strokeWidth={10} />

      {/* Colored fill */}
      <Arc cx={cx} cy={cy} r={r}
        startDeg={-135} endDeg={-135 + pct * 270}
        color={arcColor} strokeWidth={10} />

      {/* Needle dot */}
      {temperature != null && (
        <circle cx={nx} cy={ny} r={5} fill={arcColor}
          style={{ filter: `drop-shadow(0 0 6px ${arcColor})` }} />
      )}

      {/* Center text */}
      <text x={cx} y={cy - 6} textAnchor="middle" className="gauge-value-text"
        fill="var(--text-primary)" fontSize={28} fontWeight={800} fontFamily="Inter, sans-serif">
        {temperature != null ? Math.round(temperature) : '--'}
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle"
        fill="var(--text-secondary)" fontSize={13} fontFamily="Inter, sans-serif">
        °C
      </text>
      <text x={cx} y={cy + 30} textAnchor="middle"
        fill="var(--text-muted)" fontSize={10} fontFamily="Inter, sans-serif">
        {feelsLike != null ? `Feels ${Math.round(feelsLike)}°C` : 'Temperature'}
      </text>

      {/* Min / Max labels */}
      <text x={16} y={118} textAnchor="middle" fill="var(--text-muted)" fontSize={9} fontFamily="Inter">
        {minTemp}°
      </text>
      <text x={144} y={118} textAnchor="middle" fill="var(--text-muted)" fontSize={9} fontFamily="Inter">
        {maxTemp}°
      </text>
    </svg>
  );
}
