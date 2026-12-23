import { defineStore } from 'pinia';
import { useStorage } from '@vueuse/core';

export const useUserStore = defineStore('user', () => {
    // Reactive localStorage state
    const userGeoCoords = useStorage('cloud9-location', { lat: null, lon: null });
    const searchHistory = useStorage('cloud9-history', []);
    const measurementUnits = useStorage('cloud9-unit', 'metric');

    // Methods
    const setUserGeoCoords = (lat, lon) => {
        userGeoCoords.value = { lat, lon };
    };

    const addToSearchHistory = (id, name, temp = null, units = null) => {
        const filteredHistory = searchHistory.value.filter(item =>
            item.id !== id
        );
        searchHistory.value = [{ id, name, temp, units }, ...filteredHistory].slice(0, 10);
    };

    const clearSearchHistory = (keepId = null) => {
        searchHistory.value = searchHistory.value.filter(item => item.id === keepId);
    };

    // History temps are cached in the units they were fetched in
    const historyTemp = (item) => {
        if (item.temp == null) return null;
        if (item.units === measurementUnits.value) return Math.round(item.temp);
        return Math.round(measurementUnits.value === 'metric' ? (item.temp - 32) * 5 / 9 : item.temp * 9 / 5 + 32);
    };

    const toggleMeasurementUnits = () => {
        measurementUnits.value = measurementUnits.value === 'metric' ? 'imperial' : 'metric';
    };

    return {
        userGeoCoords,
        searchHistory,
        measurementUnits,
        setUserGeoCoords,
        addToSearchHistory,
        clearSearchHistory,
        historyTemp,
        toggleMeasurementUnits,
    };
});