const axios = require('axios');

// Currency codes for each city
const CITY_CURRENCY = {
  tokyo: { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  delhi: { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  mumbai: { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  shanghai: { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  london: { code: 'GBP', name: 'British Pound', symbol: '£' },
  newyork: { code: 'USD', name: 'US Dollar', symbol: '$' },
  paris: { code: 'EUR', name: 'Euro', symbol: '€' },
  dubai: { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  sydney: { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  saopaulo: { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
};

let ratesCache = { rates: null, fetchedAt: null };

const getRates = async () => {
  const now = Date.now();
  // Cache rates for 10 minutes to avoid burning free API limits
  if (ratesCache.rates && ratesCache.fetchedAt && now - ratesCache.fetchedAt < 10 * 60 * 1000) {
    return ratesCache.rates;
  }

  try {
    const apiKey = process.env.EXCHANGERATE_API_KEY;
    const { data } = await axios.get(
      `https://v6.exchangerate-api.com/v6/${apiKey}/latest/INR`,
      { timeout: 8000 }
    );
    if (data.result === 'success') {
      ratesCache = { rates: data.conversion_rates, fetchedAt: now };
      return data.conversion_rates;
    }
  } catch (err) {
    console.error(`ExchangeRate fetch failed: ${err.message}`);
  }
  return ratesCache.rates; // return stale cache on failure
};

const fetchCurrency = async (cityId) => {
  const key = cityId.toLowerCase().replace(/\s+/g, '');
  const cityMeta = CITY_CURRENCY[key];
  if (!cityMeta) return null;

  if (cityMeta.code === 'INR') {
    return { ...cityMeta, rateToINR: 1, rateFromINR: 1 };
  }

  const rates = await getRates();
  if (!rates) return { ...cityMeta, rateToINR: null, rateFromINR: null };

  // rates are: 1 INR = X [currency]
  const rateFromINR = rates[cityMeta.code];
  const rateToINR = rateFromINR ? parseFloat((1 / rateFromINR).toFixed(4)) : null;

  return { ...cityMeta, rateToINR, rateFromINR: parseFloat(rateFromINR?.toFixed(6)) };
};

module.exports = { fetchCurrency, CITY_CURRENCY };
