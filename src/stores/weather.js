import axios from 'axios';
import { computed, ref } from 'vue';
import { defineStore, storeToRefs } from 'pinia';
import { useUserStore } from '@/stores/user';

const apiKey = import.meta.env.VITE_APP_API_KEY;
const api = axios.create({ baseURL: 'https://api.openweathermap.org/data/2.5' });

const round = (value) => (value == null ? null : Math.round(value));
export const iconUrl = (code) => (code ? `https://openweathermap.org/img/wn/${code}.png` : null);

export const useWeatherStore = defineStore('weather', () => {
  // State
  const user = useUserStore();
  const { measurementUnits } = storeToRefs(user);

  // Refs
  const current = ref(null);
  const forecast = ref(null);
  const uv = ref(null);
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
  const currentUvIndex = computed(() => uv.value?.value ?? null);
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
    const params = { ...query, units: measurementUnits.value, appid: apiKey };
    isLoading.value = true;
    error.value = null;
    try {
      const [weatherRes, forecastRes] = await Promise.all([
        api.get('/weather', { params }),
        api.get('/forecast', { params }),
      ]);
      if (id !== requestId) return false;
      current.value = displayName ? { ...weatherRes.data, name: displayName } : weatherRes.data;
      forecast.value = forecastRes.data;
      uv.value = null;
      fetchUvData(weatherRes.data.coord, id);
      return true;
    } catch (err) {
      if (id !== requestId) return false;
      console.error(err);
      error.value = err.response?.status === 404 ? 'City not found.' : 'Could not load weather data.';
      return false;
    } finally {
      if (id === requestId) isLoading.value = false;
    }
  };

  const fetchUvData = async (coord, id) => {
    if (!coord) return;
    try {
      const response = await api.get('/uvi', { params: { lat: coord.lat, lon: coord.lon, appid: apiKey } });
      if (id === requestId) uv.value = response.data;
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
    forecast,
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
