const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');

// GET /api/history/:cityId?days=7
// Returns historical snapshots for trend charts
router.get('/:cityId', async (req, res) => {
  try {
    const cityId = req.params.cityId.toLowerCase();
    const days = Math.min(parseInt(req.query.days) || 7, 15);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    // Query by cityId only to avoid needing a composite index in Firestore
    const snapshotQuery = await db.collection('snapshots')
      .where('cityId', '==', cityId)
      .get();

    // Filter by date and sort in memory
    const snapshots = snapshotQuery.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(doc => doc.fetchedAt >= since)
      .sort((a, b) => new Date(a.fetchedAt) - new Date(b.fetchedAt));

    // Aggregate into hourly buckets for cleaner charts
    const buckets = {};
    snapshots.forEach(snap => {
      const hour = new Date(snap.fetchedAt);
      hour.setMinutes(0, 0, 0);
      const key = hour.toISOString();
      if (!buckets[key]) {
        buckets[key] = {
          timestamp: key,
          temperature: [],
          humidity: [],
          aqiIndex: [],
          pm25: [],
          rateToINR: [],
        };
      }
      if (snap.weather?.temperature != null) buckets[key].temperature.push(snap.weather.temperature);
      if (snap.weather?.humidity != null)    buckets[key].humidity.push(snap.weather.humidity);
      if (snap.aqi?.index != null)           buckets[key].aqiIndex.push(snap.aqi.index);
      if (snap.aqi?.pm25 != null)            buckets[key].pm25.push(snap.aqi.pm25);
      if (snap.currency?.rateToINR != null)  buckets[key].rateToINR.push(snap.currency.rateToINR);
    });

    const avg = arr => arr.length ? parseFloat((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : null;

    const history = Object.values(buckets).map(b => ({
      timestamp: b.timestamp,
      temperature: avg(b.temperature),
      humidity: avg(b.humidity),
      aqiIndex: avg(b.aqiIndex),
      pm25: avg(b.pm25),
      rateToINR: avg(b.rateToINR),
    }));

    res.json({ success: true, cityId, days, count: history.length, data: history });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/history/:cityId/stats - summary stats for the past N days
router.get('/:cityId/stats/summary', async (req, res) => {
  try {
    const cityId = req.params.cityId.toLowerCase();
    const days = Math.min(parseInt(req.query.days) || 7, 15);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    const snapshotQuery = await db.collection('snapshots')
      .where('cityId', '==', cityId)
      .get();
      
    const docs = snapshotQuery.docs
      .map(doc => doc.data())
      .filter(doc => doc.fetchedAt >= since);

    if (docs.length === 0) {
      return res.json({ success: true, cityId, days, data: null });
    }

    const temps = docs.map(d => d.weather?.temperature).filter(v => v != null);
    const hums = docs.map(d => d.weather?.humidity).filter(v => v != null);
    const aqis = docs.map(d => d.aqi?.index).filter(v => v != null);
    const pm25s = docs.map(d => d.aqi?.pm25).filter(v => v != null);

    const avg = arr => arr.length ? parseFloat((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : null;
    const max = arr => arr.length ? Math.max(...arr) : null;
    const min = arr => arr.length ? Math.min(...arr) : null;

    const stats = {
      _id: cityId,
      avgTemp: avg(temps),
      minTemp: min(temps),
      maxTemp: max(temps),
      avgHumidity: avg(hums),
      avgAQI: avg(aqis),
      maxAQI: max(aqis),
      avgPM25: avg(pm25s),
      count: docs.length,
    };

    res.json({ success: true, cityId, days, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
