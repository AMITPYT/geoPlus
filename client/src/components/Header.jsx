import { formatTime } from '../utils/helpers';

export default function Header({ lastUpdated, isPolling }) {
  return (
    <header className="header">
      <div className="header-brand">
        <div className="header-logo">🌍</div>
        <div>
          <div className="header-title">GeoPulse</div>
          <div className="header-subtitle">Global City Insights</div>
        </div>
      </div>

      <div className="header-right">
        <div className="poll-badge">
          <div className={`poll-dot ${isPolling ? 'syncing' : ''}`} />
          {isPolling ? 'Syncing…' : 'Live'}
        </div>
        {lastUpdated && (
          <div className="last-updated">
            Updated {formatTime(lastUpdated)}
          </div>
        )}
      </div>
    </header>
  );
}
