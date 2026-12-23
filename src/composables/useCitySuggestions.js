import { computed, ref, watch } from 'vue';
import axios from 'axios';
import debounce from 'lodash/debounce';

// Open-Meteo matches partial names ("Lond" → London); OpenWeather geocoding only matches whole names
const geocodingUrl = 'https://geocoding-api.open-meteo.com/v1/search';

export const useCitySuggestions = (query) => {
    const suggestions = ref([]);
    const activeIndex = ref(-1);
    const isListVisible = ref(false);
    let requestId = 0;

    const isOpen = computed(() => isListVisible.value && suggestions.value.length > 0);

    const fetchSuggestions = debounce(async (name) => {
        const id = ++requestId;
        try {
            const { data } = await axios.get(geocodingUrl, { params: { name, count: 6, language: 'en', format: 'json' } });
            if (id !== requestId) return;
            suggestions.value = (data.results || []).map(result => ({
                id: result.id,
                name: result.name,
                region: result.admin1,
                country: result.country,
                lat: result.latitude,
                lon: result.longitude,
            }));
            activeIndex.value = -1;
        } catch (err) {
            if (id !== requestId) return;
            console.error(err);
            suggestions.value = [];
        }
    }, 250);

    const close = () => {
        isListVisible.value = false;
        activeIndex.value = -1;
    };

    const move = (step) => {
        if (!isOpen.value) return;
        const count = suggestions.value.length;
        activeIndex.value = (activeIndex.value + step + count) % count;
    };

    watch(query, (value) => {
        const name = value.trim();
        isListVisible.value = true;
        if (name.length < 2) {
            requestId++;
            fetchSuggestions.cancel();
            suggestions.value = [];
            activeIndex.value = -1;
            return;
        }
        fetchSuggestions(name);
    });

    return { suggestions, activeIndex, isOpen, close, move };
};
