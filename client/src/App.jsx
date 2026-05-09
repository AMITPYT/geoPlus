import { useState, useMemo } from 'react';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header';
import MapView from './components/MapView';
import Sidebar from './components/Sidebar';
import CityModal from './components/CityModal';
import { useCityData } from './hooks/useCityData';

function App() {
  const { cities, loading, error, lastUpdated, isPolling, addDynamicCity } = useCityData();
  const [selectedCityId, setSelectedCityId] = useState(null);

  // Transform array to map for O(1) lookup
  const cityDataMap = useMemo(() => {
    return cities.reduce((acc, city) => {
      acc[city.cityId] = city;
      return acc;
    }, {});
  }, [cities]);

  const selectedCityData = selectedCityId ? cityDataMap[selectedCityId] : null;

  const handleMapClick = async (lat, lng) => {
    const newId = await addDynamicCity(lat, lng);
    if (newId) setSelectedCityId(newId);
  };

  if (loading && cities.length === 0) {
    return (
      <div className="spinner-overlay">
        <div className="spinner-ring" />
        <div className="spinner-text">
          Initializing GeoPulse<span className="spinner-dots">...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster 
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#0f1628',
            color: '#e8f0fe',
            border: '1px solid rgba(255,255,255,0.08)',
            fontSize: '13px'
          }
        }}
      />
      
      <Header lastUpdated={lastUpdated} isPolling={isPolling} />
      
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar 
          dataMap={cityDataMap} 
          activeCityId={selectedCityId}
          onCityClick={(id) => setSelectedCityId(id)}
        />
        
        <main className="map-wrapper">
          {error && (
            <div className="error-banner">
              <span>⚠️</span>
              {error}
            </div>
          )}
          
          <MapView 
            dataMap={cityDataMap} 
            onCityClick={(id) => setSelectedCityId(id)} 
            onMapClick={handleMapClick}
          />
        </main>
      </div>

      {selectedCityId && selectedCityData && (
        <CityModal 
          cityId={selectedCityId} 
          cityData={selectedCityData}
          onClose={() => setSelectedCityId(null)} 
        />
      )}
    </>
  );
}

export default App;
