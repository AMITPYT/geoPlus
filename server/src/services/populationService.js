const axios = require('axios');

// City population data - GeoDB is rate-limited on free tier,
// so we use a curated static dataset supplemented with GeoDB for live calls
const STATIC_POPULATION = {
  tokyo: { total: 13960000, source: 'World Bank 2024' },
  delhi: { total: 32941000, source: 'World Bank 2024' },
  shanghai: { total: 24870000, source: 'World Bank 2024' },
  london: { total: 9541000, source: 'World Bank 2024' },
  newyork: { total: 8336817, source: 'World Bank 2024' },
  paris: { total: 2161000, source: 'World Bank 2024' },
  dubai: { total: 3604000, source: 'World Bank 2024' },
  sydney: { total: 5312000, source: 'World Bank 2024' },
  mumbai: { total: 20667656, source: 'World Bank 2024' },
  saopaulo: { total: 12325000, source: 'World Bank 2024' },
};

const fetchPopulation = async (cityId) => {
  const key = cityId.toLowerCase().replace(/\s+/g, '');
  const data = STATIC_POPULATION[key];
  if (data) return data;

  // Try GeoDB Cities API (RapidAPI) as fallback
  try {
    const { data: geoData } = await axios.get(
      'https://wft-geo-db.p.rapidapi.com/v1/geo/cities',
      {
        params: { namePrefix: cityId, limit: 1, sort: '-population' },
        headers: {
          'X-RapidAPI-Key': process.env.GEODB_API_KEY,
          'X-RapidAPI-Host': 'wft-geo-db.p.rapidapi.com',
        },
        timeout: 8000,
      }
    );
    const city = geoData?.data?.[0];
    if (city?.population) {
      return { total: city.population, source: 'GeoDB Cities' };
    }
  } catch (err) {
    console.error(`GeoDB fetch failed: ${err.message}`);
  }

  return { total: null, source: 'N/A' };
};

module.exports = { fetchPopulation };
