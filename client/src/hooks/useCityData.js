import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { API_BASE, POLL_INTERVAL } from '../utils/constants';

export const useCityData = () => {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isPolling, setIsPolling] = useState(false);
  const intervalRef = useRef(null);

  const fetchLatest = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setIsPolling(true);
    try {
      const { data } = await axios.get(`${API_BASE}/cities/latest`, { timeout: 10000 });
      if (data.success) {
        setCities(data.data);
        setLastUpdated(new Date());
        setError(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch city data');
    } finally {
      setLoading(false);
      setIsPolling(false);
    }
  }, []);

  useEffect(() => {
    fetchLatest();
    intervalRef.current = setInterval(() => fetchLatest(true), POLL_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [fetchLatest]);

  const getCityById = useCallback(
    (id) => cities.find(c => c.cityId === id),
    [cities]
  );

  const addDynamicCity = useCallback(async (lat, lng) => {
    try {
      setIsPolling(true);
      const { data } = await axios.post(`${API_BASE}/cities/fetch-dynamic`, { lat, lng });
      if (data.success) {
        setCities(prev => {
          // Replace if already exists, else append
          const exists = prev.findIndex(c => c.cityId === data.data.cityId);
          if (exists >= 0) {
            const next = [...prev];
            next[exists] = data.data;
            return next;
          }
          return [...prev, data.data];
        });
        return data.data.cityId;
      }
    } catch (err) {
      console.error('Failed to fetch dynamic city', err);
    } finally {
      setIsPolling(false);
    }
    return null;
  }, []);

  return { cities, loading, error, lastUpdated, isPolling, refetch: fetchLatest, getCityById, addDynamicCity };
};

export const useCityHistory = (cityId, days = 7) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!cityId) return;
    setLoading(true);
    setError(null);
    axios
      .get(`${API_BASE}/history/${cityId}?days=${days}`, { timeout: 10000 })
      .then(({ data }) => {
        if (data.success) setHistory(data.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [cityId, days]);

  return { history, loading, error };
};
