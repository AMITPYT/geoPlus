import { CITIES } from '../utils/constants';
import { getAQIConfig } from '../utils/helpers';

export default function Sidebar({ dataMap, activeCityId, onCityClick }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-label">Cities Overview</div>
      {CITIES.map((city) => {
        const data = dataMap[city.id];
        const temp = data?.weather?.temperature;
        const aqiIdx = data?.aqi?.index;
        const aqiCfg = getAQIConfig(aqiIdx);

        return (
          <div
            key={city.id}
            className={`sidebar-item ${activeCityId === city.id ? 'active' : ''}`}
            onClick={() => onCityClick(city.id)}
          >
            <span className="sidebar-emoji">{city.emoji}</span>
            <span className="sidebar-city-name">{city.name}</span>
            {temp != null && (
              <span className="sidebar-temp">{Math.round(temp)}°</span>
            )}
            {aqiIdx != null && (
              <div 
                className="sidebar-aqi-dot" 
                style={{ backgroundColor: aqiCfg.color }}
                title={`AQI: ${aqiCfg.label}`}
              />
            )}
          </div>
        );
      })}
    </aside>
  );
}
