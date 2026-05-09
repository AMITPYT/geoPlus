const axios = require('axios');

const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const API_KEY = process.env.OPENWEATHER_API_KEY;

const AQI_CATEGORIES = {
  1: 'Good',
  2: 'Fair',
  3: 'Moderate',
  4: 'Poor',
  5: 'Very Poor',
};

const fetchWeather = async (lat, lng) => {
  try {
    const { data } = await axios.get(`${BASE_URL}/weather`, {
      params: { lat, lon: lng, appid: API_KEY, units: 'metric' },
      timeout: 8000,
    });
    return {
      temperature: data.main.temp,
      feelsLike: data.main.feels_like,
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: data.wind.speed,
      windDirection: data.wind.deg,
      visibility: data.visibility,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      cloudiness: data.clouds.all,
    };
  } catch (err) {
    console.error(`Weather fetch failed: ${err.message}`);
    return null;
  }
};

const fetchAQI = async (lat, lng) => {
  try {
    const { data } = await axios.get(`${BASE_URL}/air_pollution`, {
      params: { lat, lon: lng, appid: API_KEY },
      timeout: 8000,
    });
    const item = data.list[0];
    const comp = item.components;
    return {
      index: item.main.aqi,
      category: AQI_CATEGORIES[item.main.aqi] || 'Unknown',
      pm25: comp.pm2_5,
      pm10: comp.pm10,
      o3: comp.o3,
      no2: comp.no2,
      so2: comp.so2,
      co: comp.co,
    };
  } catch (err) {
    console.error(`AQI fetch failed: ${err.message}`);
    return null;
  }
};

const reverseGeocode = async (lat, lng) => {
  try {
    const { data } = await axios.get(`https://api.openweathermap.org/geo/1.0/reverse`, {
      params: { lat, lon: lng, limit: 1, appid: API_KEY },
      timeout: 8000,
    });
    if (data && data.length > 0) {
      return {
        name: data[0].name,
        country: data[0].country,
      };
    }
    return null;
  } catch (err) {
    console.error(`Reverse geocode failed: ${err.message}`);
    return null;
  }
};

module.exports = { fetchWeather, fetchAQI, reverseGeocode };
