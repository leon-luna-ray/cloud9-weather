<template>
    <main class="container flex flex-col gap-[2.25rem] pt-[1rem] pb-[2rem]">
        <h1 class="sr-only">Search for a city</h1>
        <Search />
        <SearchHistory />
        <div class="flex items-center justify-between">
            <div role="group" aria-label="Units" class="flex items-center gap-1 text-[1.125rem]">
                <button :aria-pressed="weather.isMetric" @click="user.measurementUnits = 'metric'"
                    :class="['min-w-11 h-11', weather.isMetric ? 'underline underline-offset-[6px]' : 'no-underline']">°C</button>
                <span aria-hidden="true">/</span>
                <button :aria-pressed="!weather.isMetric" @click="user.measurementUnits = 'imperial'"
                    :class="['min-w-11 h-11', !weather.isMetric ? 'underline underline-offset-[6px]' : 'no-underline']">°F</button>
            </div>
            <button v-if="user.searchHistory.length > 1" @click="user.clearSearchHistory(weather.currentCityId)"
                class="label-text h-11 underline underline-offset-[6px]">Clear history</button>
        </div>
    </main>
</template>

<script setup>
import { useWeatherStore } from '@/stores/weather';
import { useUserStore } from '@/stores/user';

import Search from '@/components/Search.vue';
import SearchHistory from '@/components/SearchHistory.vue';

const user = useUserStore();
const weather = useWeatherStore();
</script>
