import axios from 'axios';
import { computed, ref } from 'vue';
import { defineStore, storeToRefs } from 'pinia';
import { useUserStore } from '@/stores/user';

const api = axios.create({ baseURL: '/api' });
const openMeteoUrl = 'https://api.open-meteo.com/v1/forecast';

const errorMessages = {
  404: 'City not found.',
  429: 'Too many requests, try again in a minute.',
};

const round = (value) => (value == null ? null : Math.round(value));
export const iconUrl = (code) => (code ? `https://openweathermap.org/img/wn/${code}.png` : null);

// Open-Meteo returns WMO weather codes; map them to OpenWeather icons so both sources look the same
const wmoIcon = (code, isDay) => {
  const base =
    code === 0 ? '01' :
    code === 1 ? '02' :
    code === 2 ? '03' :
    code === 3 ? '04' :
    code <= 48 ? '50' :
    code <= 57 ? '09' :
    code <= 65 ? '10' :
    code <= 77 ? '13' :
    code <= 82 ? '09' :
    code <= 86 ? '13' : '11';
  return `${base}${isDay ? 'd' : 'n'}`;
};

const wmoLabels = {
  0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Freezing fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Light showers', 81: 'Showers', 82: 'Heavy showers', 85: 'Snow showers', 86: 'Snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm, hail', 99: 'Thunderstorm, hail',
};

export const useWeatherStore = defineStore('weather', () => {
  // State
  const user = useUserStore();
  const { measurementUnits } = storeToRefs(user);

  // Refs
  const current = ref(null);
  const uv = ref(null);
  const hourly = ref(null);
  const daily = ref(null);
  const error = ref(null);
  const isLoading = ref(false);
  let requestId = 0;

  // Computed
  const isMetric = computed(() => measurementUnits.value === 'metric');
  const temperatureUnitSymbol = computed(() => (isMetric.value ? '°C' : '°F'));
  const currentCityName = computed(() => current.value?.name || null);
  const currentCityId = computed(() => current.value?.id || null);
  const currentDescription = computed(() => current.value?.weather?.[0]?.description || null);
  const currentHumidity = computed(() => {
    const humidity = current.value?.main?.humidity;
    return humidity == null ? null : `${humidity}%`;
  });
  const currentIconUrl = computed(() => iconUrl(current.value?.weather?.[0]?.icon));
  const currentWindSpeed = computed(() => formatSpeed(current.value?.wind?.speed));
  const currentTemperature = computed(() => round(current.value?.main?.temp));
  const currentMaxTemperature = computed(() => round(current.value?.main?.temp_max));
  const currentMinTemperature = computed(() => round(current.value?.main?.temp_min));
  const currentUvIndex = computed(() => round(uv.value));
  const hourlyForecast = computed(() => {
    if (!hourly.value) return [];
    const { time, temperature_2m, precipitation_probability, weather_code, is_day } = hourly.value;
    return time.map((localTime, i) => ({
      localTime,
      temp: round(temperature_2m[i]),
      pop: precipitation_probability[i],
      iconUrl: iconUrl(wmoIcon(weather_code[i], is_day[i])),
      description: wmoLabels[weather_code[i]] ?? '',
    }));
  });
  const dailyForecast = computed(() => {
    if (!daily.value) return [];
    const { time, weather_code, temperature_2m_max, temperature_2m_min, precipitation_probability_max, wind_speed_10m_max, relative_humidity_2m_mean } = daily.value;
    // Index 0 is today, which the current and hourly panels already cover
    return time.slice(1).map((date, i) => ({
      date,
      high: round(temperature_2m_max[i + 1]),
      low: round(temperature_2m_min[i + 1]),
      pop: precipitation_probability_max[i + 1],
      wind: round(wind_speed_10m_max[i + 1]),
      humidity: round(relative_humidity_2m_mean[i + 1]),
      iconUrl: iconUrl(wmoIcon(weather_code[i + 1], true)),
      description: wmoLabels[weather_code[i + 1]] ?? '',
    }));
  });
  const speedUnit = computed(() => (isMetric.value ? 'km/h' : 'mph'));
  const uvColorClass = computed(() => {
    const index = currentUvIndex.value;
    if (index == null) return '';
    return {
      'bg-green-400': index < 4,
      'bg-yellow-400': index >= 4 && index <= 8,
      'bg-red-400': index > 8,
    };
  });
  const bgColorClass = computed(() => {
    const condition = current.value?.weather?.[0];
    if (!condition) return [];
    const isNight = condition.icon?.endsWith('n');
    switch (condition.main) {
      case 'Clear': return [isNight ? 'clear-night' : 'clear'];
      case 'Clouds': return ['clouds', isNight && 'night'];
      case 'Drizzle':
      case 'Rain': return ['rain', isNight && 'night'];
      case 'Thunderstorm': return ['storm'];
      case 'Snow': return ['snow', isNight && 'night'];
      default: return ['fog', isNight && 'night'];
    }
  });

  // OWM returns m/s for metric, mph for imperial
  const formatSpeed = (value) => {
    if (value == null) return null;
    return isMetric.value ? `${Math.round(value * 3.6)} km/h` : `${Math.round(value)} mph`;
  };

  // API Calls
  const load = async (query, displayName = null) => {
    const id = ++requestId;
    const params = { ...query, units: measurementUnits.value };
    isLoading.value = true;
    error.value = null;
    try {
      const weatherRes = await api.get('/weather', { params });
      if (id !== requestId) return false;
      current.value = displayName ? { ...weatherRes.data, name: displayName } : weatherRes.data;
      uv.value = null;
      hourly.value = null;
      daily.value = null;
      fetchForecast(weatherRes.data.coord, id);
      return true;
    } catch (err) {
      if (id !== requestId) return false;
      console.error(err);
      error.value = errorMessages[err.response?.status] || 'Could not load weather data.';
      return false;
    } finally {
      if (id === requestId) isLoading.value = false;
    }
  };

  const fetchForecast = async (coord, id) => {
    if (!coord) return;
    try {
      const { data } = await axios.get(openMeteoUrl, {
        params: {
          latitude: coord.lat,
          longitude: coord.lon,
          current: 'uv_index',
          hourly: 'temperature_2m,precipitation_probability,weather_code,is_day',
          forecast_hours: 24,
          daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_mean',
          forecast_days: 11,
          timezone: 'auto',
          temperature_unit: isMetric.value ? 'celsius' : 'fahrenheit',
          wind_speed_unit: isMetric.value ? 'kmh' : 'mph',
        },
      });
      if (id !== requestId) return;
      uv.value = data.current?.uv_index ?? null;
      hourly.value = data.hourly;
      daily.value = data.daily;
    } catch (err) {
      console.error(err);
    }
  };

  // Coordinates can resolve to a neighbourhood (São Paulo → Liberdade), so keep the name the user picked
  const fetchData = (id, city) => (id ? load({ id }, city) : load({ q: city }));
  const fetchDataByCoords = (lat, lon, name = null) => load({ lat, lon }, name);

  return {
    current,
    currentCityName,
    currentCityId,
    currentDescription,
    currentHumidity,
    currentIconUrl,
    currentWindSpeed,
    currentTemperature,
    currentMaxTemperature,
    currentMinTemperature,
    currentUvIndex,
    uvColorClass,
    hourlyForecast,
    dailyForecast,
    speedUnit,
    temperatureUnitSymbol,
    uv,
    error,
    isLoading,
    isMetric,
    bgColorClass,
    formatSpeed,
    fetchData,
    fetchDataByCoords,
  };
});
