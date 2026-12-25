<template>
    <form @submit.prevent="handleSubmit" class="flex flex-col gap-2">
        <div class="flex items-center gap-2 border-b-2 border-white/60 focus-within:border-white focus-within:shadow-[0_2px_0_white] pb-1.5 transition">
            <input type="text" ref="input" v-model="searchQuery"
                aria-label="Search for a city" placeholder="Search a city…" enterkeyhint="search" autocomplete="off"
                role="combobox" aria-autocomplete="list" aria-controls="city-suggestions" :aria-expanded="isOpen"
                :aria-activedescendant="activeIndex >= 0 ? `city-suggestion-${activeIndex}` : undefined"
                @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter="handleEnter"
                @keydown.esc="close" @blur="close"
                class="flex-1 min-w-0 bg-transparent outline-none font-garamond text-[2.25rem] placeholder:italic placeholder:text-white">
            <LocationBtn :disabled="isLocating" @click="handleLocate" class="w-11 h-11 flex items-center justify-center">
                <IconLocation class="h-6 w-6" aria-hidden="true" />
            </LocationBtn>
            <button type="submit" class="sr-only">Search</button>
        </div>
        <ul v-show="isOpen" id="city-suggestions" role="listbox" aria-label="Suggested cities" class="border-b border-white/30">
            <li v-for="(city, index) in suggestions" :key="city.id" :id="`city-suggestion-${index}`" role="option"
                :aria-selected="index === activeIndex" @mousedown.prevent @click="selectCity(city)"
                @mousemove="activeIndex = index"
                :class="['border-t border-white/30 px-2 py-2.5 cursor-pointer transition-colors', index === activeIndex && 'bg-black/15']">
                <p class="font-garamond font-bold text-[1.75rem] leading-[1.15]">{{ city.name }}</p>
                <p class="label-text text-[0.75rem]">{{ [city.region, city.country].filter(Boolean).join(', ') }}</p>
            </li>
        </ul>
        <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    </form>
</template>
<script setup>
import { computed, onMounted, ref } from 'vue';
import { useWeatherStore } from '@/stores/weather';
import { useUiStore } from '@/stores/ui';
import { useLocate } from '@/composables/useLocate';
import { useCitySuggestions } from '@/composables/useCitySuggestions';

import IconLocation from '@/components/icons/IconLocation.vue';
import LocationBtn from '@/components/LocationBtn.vue';

const weather = useWeatherStore();
const ui = useUiStore();
const { isLocating, locationError, locate: handleLocate } = useLocate();

const searchQuery = ref('');
const input = ref(null);

const { suggestions, activeIndex, isOpen, close, move } = useCitySuggestions(searchQuery);

const errorMessage = computed(() => locationError.value || weather.error);

const finish = (succeeded) => {
    if (!succeeded) return;
    searchQuery.value = '';
    close();
    ui.isMenuOpen = false;
};

const handleSubmit = async () => {
    const query = searchQuery.value.trim();
    if (!query) return;
    locationError.value = null;
    close();
    finish(await weather.fetchData(null, query));
};

const selectCity = async (city) => {
    locationError.value = null;
    close();
    finish(await weather.fetchDataByCoords(city.lat, city.lon, city.name));
};

const handleEnter = (event) => {
    if (!isOpen.value || activeIndex.value < 0) return;
    event.preventDefault();
    selectCity(suggestions.value[activeIndex.value]);
};

const focusIfRequested = () => {
    if (!ui.focusSearch) return;
    input.value?.focus();
    ui.focusSearch = false;
};

onMounted(focusIfRequested);
</script>
