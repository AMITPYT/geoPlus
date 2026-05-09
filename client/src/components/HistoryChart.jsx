import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, BarElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useCityHistory } from '../hooks/useCityData';

ChartJS.register(CategoryScale, LinearScale, PointElement, BarElement, Title, Tooltip, Legend, Filler);

const TABS = [
  { key: 'temperature', label: '🌡 Temp',   color: '#63b3ed', unit: '°C' },
  { key: 'humidity',    label: '💧 Humidity', color: '#7f5af0', unit: '%' },
  { key: 'aqiIndex',    label: '🌫 AQI',     color: '#ed8936', unit: 'idx' },
  { key: 'pm25',        label: '💨 PM2.5',   color: '#fc5c65', unit: 'μg/m³' },
  { key: 'rateToINR',   label: '💱 Rate/₹',  color: '#48bb78', unit: 'INR' },
];

const DAY_OPTIONS = [3, 7, 15];

export default function HistoryChart({ cityId }) {
  const [activeTab, setActiveTab] = useState('temperature');
  const [days, setDays] = useState(7);
  const { history, loading } = useCityHistory(cityId, days);

  const tab = TABS.find(t => t.key === activeTab);

  const labels = history.map(h => {
    const d = new Date(h.timestamp);
    return `${d.getDate()}/${d.getMonth() + 1} ${d.getHours()}:00`;
  });

  const values = history.map(h => h[activeTab]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(10, 14, 26, 0.95)',
        borderColor: 'rgba(99,179,237,0.3)',
        borderWidth: 1,
        titleColor: '#94a3b8',
        bodyColor: '#e8f0fe',
        callbacks: {
          label: (ctx) => `${ctx.parsed.y?.toFixed(2)} ${tab.unit}`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#4a5568',
          font: { size: 9 },
          maxRotation: 0,
          maxTicksLimit: 8,
        },
        grid: { color: 'rgba(255,255,255,0.03)' },
      },
      y: {
        ticks: { color: '#4a5568', font: { size: 10 } },
        grid: { color: 'rgba(255,255,255,0.05)' },
      },
    },
  };

  const data = {
    labels,
    datasets: [
      {
        data: values,
        borderColor: tab.color,
        backgroundColor: `${tab.color}80`,
        borderWidth: 1,
        borderRadius: 4,
        hoverBackgroundColor: tab.color,
      },
    ],
  };

  return (
    <div className="chart-section">
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <div className="chart-tabs" style={{ margin: 0, flex: 1, flexWrap: 'wrap' }}>
          {TABS.map(t => (
            <button
              key={t.key}
              className={`chart-tab ${activeTab === t.key ? 'active' : ''}`}
              style={activeTab === t.key ? { background: t.color, borderColor: t.color, color: '#0a0e1a' } : {}}
              onClick={() => setActiveTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="chart-days-toggle">
          {DAY_OPTIONS.map(d => (
            <button
              key={d}
              className={`chart-day-btn ${days === d ? 'active' : ''}`}
              onClick={() => setDays(d)}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      <div className="chart-container">
        {loading ? (
          <div className="chart-empty">
            <div className="spinner-ring" style={{ width: 30, height: 30, borderWidth: 2 }} />
            <span>Loading history…</span>
          </div>
        ) : history.length === 0 ? (
          <div className="chart-empty">
            <span style={{ fontSize: 28 }}>📊</span>
            <span>Collecting data — check back soon</span>
          </div>
        ) : (
          <Bar options={options} data={data} />
        )}
      </div>
    </div>
  );
}
