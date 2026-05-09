const cron = require('node-cron');
const { db } = require('../config/firebase');
const { fetchWeather, fetchAQI } = require('./weatherService');
const { fetchPopulation } = require('./populationService');
const { fetchCurrency } = require('./currencyService');

const CITIES = [
  { id: 'toronto',     name: 'Toronto',      country: 'Canada',       coordinates: { lat: 43.6510, lng: -79.3470 } },
  { id: 'berlin',      name: 'Berlin',       country: 'Germany',      coordinates: { lat: 52.5200, lng: 13.4050  } },
  { id: 'rome',        name: 'Rome',         country: 'Italy',        coordinates: { lat: 41.9028, lng: 12.4964  } },
  { id: 'cairo',       name: 'Cairo',        country: 'Egypt',        coordinates: { lat: 30.0444, lng: 31.2357  } },
  { id: 'singapore',   name: 'Singapore',    country: 'Singapore',    coordinates: { lat: 1.3521,  lng: 103.8198 } },
  { id: 'seoul',       name: 'Seoul',        country: 'South Korea',  coordinates: { lat: 37.5665, lng: 126.9780 } },
  { id: 'mexicocity',  name: 'Mexico City',  country: 'Mexico',       coordinates: { lat: 19.4326, lng: -99.1332 } },
  { id: 'buenosaires', name: 'Buenos Aires', country: 'Argentina',    coordinates: { lat: -34.6037, lng: -58.3816} },
  { id: 'capetown',    name: 'Cape Town',    country: 'South Africa', coordinates: { lat: -33.9249, lng: 18.4241 } },
  { id: 'delhi',       name: 'Delhi',        country: 'India',        coordinates: { lat: 28.7041, lng: 77.1025  } },
];

const syncCity = async (city) => {
  try {
    const [weather, aqi, population, currency] = await Promise.all([
      fetchWeather(city.coordinates.lat, city.coordinates.lng),
      fetchAQI(city.coordinates.lat, city.coordinates.lng),
      fetchPopulation(city.id),
      fetchCurrency(city.id),
    ]);

    const snapshot = {
      cityId: city.id,
      name: city.name,
      country: city.country,
      coordinates: city.coordinates,
      weather,
      aqi,
      population,
      currency,
      fetchedAt: new Date().toISOString(), // Use ISO string or Firestore Timestamp
    };

    // Add to Firestore collection 'snapshots'
    await db.collection('snapshots').add(snapshot);

    console.log(`✅ Synced: ${city.name}`);
    return snapshot;
  } catch (err) {
    console.error(`❌ Sync failed for ${city.name}: ${err.message}`);
    return null;
  }
};

const syncAllCities = async () => {
  console.log(`\n🔄 Starting city data sync at ${new Date().toISOString()}`);
  const results = await Promise.allSettled(CITIES.map(syncCity));
  const succeeded = results.filter(r => r.status === 'fulfilled' && r.value).length;
  console.log(`✅ Sync complete: ${succeeded}/${CITIES.length} cities updated\n`);
  return results;
};

const startSyncJob = () => {
  // Sync every hour
  cron.schedule('0 * * * *', syncAllCities);
  console.log('⏰ City sync job scheduled (every hour)');
  // Initial sync on startup
  syncAllCities();
};

module.exports = { CITIES, syncAllCities, startSyncJob };
