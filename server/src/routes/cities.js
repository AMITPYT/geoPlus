const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const { CITIES, syncAllCities } = require('../services/dataSync');
const { fetchWeather, fetchAQI, reverseGeocode } = require('../services/weatherService');
const { fetchPopulation } = require('../services/populationService');
const { fetchCurrency } = require('../services/currencyService');

// GET /api/cities - list of all cities with metadata
router.get('/', (req, res) => {
  res.json({ success: true, data: CITIES });
});

// GET /api/cities/latest - latest snapshot for all cities
router.get('/latest', async (req, res) => {
  try {
    const latestSnapshots = [];
    
    // We need the latest snapshot for each city. 
    // In Firestore, we iterate or use a more complex aggregation.
    // For 10 cities, simple loop is fine.
    for (const city of CITIES) {
      const snap = await db.collection('snapshots')
        .where('cityId', '==', city.id)
        .get();
      
      if (!snap.empty) {
        const docs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        docs.sort((a, b) => new Date(b.fetchedAt) - new Date(a.fetchedAt));
        latestSnapshots.push(docs[0]);
      }
    }

    res.json({ success: true, count: latestSnapshots.length, data: latestSnapshots });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/cities/:cityId - latest snapshot for one city
router.get('/:cityId', async (req, res) => {
  try {
    const cityId = req.params.cityId.toLowerCase();
    const snap = await db.collection('snapshots')
      .where('cityId', '==', cityId)
      .get();

    if (snap.empty) {
      return res.status(404).json({ success: false, message: 'City not found' });
    }
    
    const docs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    docs.sort((a, b) => new Date(b.fetchedAt) - new Date(a.fetchedAt));

    res.json({ success: true, data: docs[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/cities/:cityId/refresh - force refresh a single city
router.post('/:cityId/refresh', async (req, res) => {
  try {
    const cityId = req.params.cityId.toLowerCase();
    const cityMeta = CITIES.find(c => c.id === cityId);
    if (!cityMeta) {
      return res.status(404).json({ success: false, message: 'City not found' });
    }

    const [weather, aqi, population, currency] = await Promise.all([
      fetchWeather(cityMeta.coordinates.lat, cityMeta.coordinates.lng),
      fetchAQI(cityMeta.coordinates.lat, cityMeta.coordinates.lng),
      fetchPopulation(cityId),
      fetchCurrency(cityId),
    ]);

    const snapshot = {
      cityId,
      name: cityMeta.name,
      country: cityMeta.country,
      coordinates: cityMeta.coordinates,
      weather,
      aqi,
      population,
      currency,
      fetchedAt: new Date().toISOString(),
    };

    const docRef = await db.collection('snapshots').add(snapshot);

    res.json({ success: true, data: { id: docRef.id, ...snapshot } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/cities/sync/all - force sync all cities
router.post('/sync/all', async (req, res) => {
  try {
    syncAllCities(); // fire and forget
    res.json({ success: true, message: 'Sync initiated for all cities' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/cities/fetch-dynamic - fetch data for any lat/lng
router.post('/fetch-dynamic', async (req, res) => {
  try {
    const { lat, lng } = req.body;
    if (!lat || !lng) return res.status(400).json({ success: false, message: 'Missing lat/lng' });

    const geo = await reverseGeocode(lat, lng);
    const name = geo ? geo.name : 'Unknown Location';
    const country = geo ? geo.country : 'Unknown';
    const cityId = `dynamic_${lat}_${lng}`.replace(/\./g, '_');

    const [weather, aqi, population, currency] = await Promise.all([
      fetchWeather(lat, lng),
      fetchAQI(lat, lng),
      fetchPopulation(name),
      fetchCurrency(country), // Best effort since we don't know the exact country code mapping perfectly here, but works for most
    ]);

    const snapshot = {
      cityId,
      name,
      country,
      coordinates: { lat, lng },
      weather,
      aqi,
      population,
      currency,
      fetchedAt: new Date().toISOString(),
      isDynamic: true,
    };

    const docRef = await db.collection('snapshots').add(snapshot);

    res.json({ success: true, data: { id: docRef.id, ...snapshot } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
