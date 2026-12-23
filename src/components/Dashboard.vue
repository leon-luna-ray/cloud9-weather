<template>
    <main class="">
        <div class="container">
            <div class="grid grid-cols-12 gap-[0.875rem]">

                <!-- Current Weather -->
                <div class="col-span-12 widget w-full p-[2rem] text-center flex flex-col justify-center items-center">
                    <h1 class="display-1 ">{{ weather.currentCityName }}</h1>
                    <div class="flex items-center">
                        <p class="label-text text-[1rem]">{{ weather.currentDescription }}</p>
                        <img v-if="weather.currentIconUrl" :src="weather.currentIconUrl" alt="Current weather icon" />
                    </div>
                    <p class="display-super py-[0.5rem]">{{ weather.currentTemperature }}<span class="text-[4rem]">{{
                        weather.temperatureUnitSymbol }}</span>
                    </p>
                    <div class="flex justify-center gap-[0.5rem] [&_p]:text-[1.25rem]">
                        <p class="label-text">H: {{ weather.currentMaxTemperature }}°</p>|
                        <p class="label-text">L: {{ weather.currentMinTemperature }}°</p>
                    </div>
                </div>
                <!-- current weather detail -->
                <div class="widget col-span-12 w-full p-[2rem] flex flex-col gap-[2rem]">
                    <h2 class="text-[1.75rem] font-bold display-3 text-center">Current Conditions</h2>
                    <ul class="data-list">
                        <li v-if="weather.current?.main?.feels_like != null">
                            <p class="title">Feels Like</p>
                            <p class="value">{{ Math.round(weather.current.main.feels_like) }}°</p>
                        </li>
                        <li>
                            <p class="title">Humidity</p>
                            <p class="value">{{ weather.currentHumidity }}</p>
                        </li>
                        <li>
                            <p class="title">Wind</p>
                            <p class="value">{{ weather.currentWindSpeed }}</p>
                        </li>
                        <li v-if="weather.current?.wind?.gust">
                            <p class="title">Wind Gust</p>
                            <p class="value">{{ weather.formatSpeed(weather.current.wind.gust) }}</p>
                        </li>
                        <li v-if="weather.current?.visibility != null">
                            <p class="title">Visibility</p>
                            <p class="value">{{ formatVisibility(weather.current.visibility) }}</p>
                        </li>
                        <li v-if="weather.current?.main?.pressure">
                            <p class="title">Pressure</p>
                            <p class="value">{{ weather.current.main.pressure }} hPa</p>
                        </li>
                        <li>
                            <div class="flex items-center gap-[0.75rem]">
                                <p class="title">UV Index</p>
                                <div
                                    :class="['h-[18px] w-[18px] rounded-full border-black border-[2px]', weather.uvColorClass]">
                                </div>
                            </div>
                            <p class="value">{{ weather.currentUvIndex ?? '–' }}</p>
                        </li>
                        <li v-if="weather.current?.sys?.sunrise">
                            <p class="title">Sunrise</p>
                            <p class="value">{{ formatTime(weather.current.sys.sunrise) }}</p>
                        </li>
                        <li v-if="weather.current?.sys?.sunset">
                            <p class="title">Sunset</p>
                            <p class="value">{{ formatTime(weather.current.sys.sunset) }}</p>
                        </li>
                    </ul>
                </div>
                <!-- Forecast -->
                <div class="widget col-span-12 w-full p-[2rem] flex flex-col gap-[2rem]">
                    <h2 class="text-[1.75rem] font-bold display-3 text-center">5-Day Forecast</h2>
                    <ul v-if="weather.forecast?.list" class="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <li v-for="(day, index) in forecastDays" :key="index"
                            class="forecast-day flex flex-col items-center p-4 rounded-lg bg-white/40 backdrop-blur-lg border-black border-[2px]">
                            <h3 class="font-semibold text-lg display-3">{{ formatDate(day.dt) }}</h3>
                            <img :src="iconUrl(day.weather[0].icon)"
                                alt="Forecast weather icon" class="my-2" />
                            <p class="text-xl font-bold display-2">{{ Math.round(day.main.temp) }}{{
                                weather.temperatureUnitSymbol
                                }}</p>
                            <p class="label-text">{{ day.weather[0].main }}</p>
                            <div class="flex justify-between w-full mt-2">
                                <p class="text-sm">H: {{ Math.round(day.high) }}°</p>
                                <p class="text-sm">L: {{ Math.round(day.low) }}°</p>
                            </div>
                            <div class="font-garamond grid grid-cols-2 gap-2 w-full mt-3 text-sm">
                                <div>
                                    <p class="font-medium">Humidity</p>
                                    <p>{{ day.main.humidity }}%</p>
                                </div>
                                <div>
                                    <p class="font-medium">Wind</p>
                                    <p>{{ weather.formatSpeed(day.wind.speed) }}</p>
                                </div>
                            </div>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    </main>
</template>

<script setup>
import { computed } from 'vue';
import { useWeatherStore, iconUrl } from '../stores/weather'

// State
const weather = useWeatherStore();

// Shift a UTC timestamp by the city's offset, then format in UTC to get the city's local time
const toCityDate = (timestamp, offset = 0) => new Date((timestamp + offset) * 1000);

const forecastDays = computed(() => {
    const list = weather.forecast?.list;
    if (!list) return [];

    const offset = weather.forecast.city?.timezone ?? 0;
    const dateKey = (timestamp) => toCityDate(timestamp, offset).toISOString().slice(0, 10);
    const today = dateKey(Math.floor(Date.now() / 1000));

    const days = new Map();
    list.forEach(item => {
        const key = dateKey(item.dt);
        if (key === today) return;
        if (!days.has(key)) days.set(key, []);
        days.get(key).push(item);
    });

    return [...days.values()].slice(0, 5).map(entries => {
        const middayDistance = (item) => Math.abs(toCityDate(item.dt, offset).getUTCHours() - 12);
        const representative = entries.reduce((best, item) => middayDistance(item) < middayDistance(best) ? item : best);
        return {
            ...representative,
            high: Math.max(...entries.map(item => item.main.temp_max)),
            low: Math.min(...entries.map(item => item.main.temp_min)),
        };
    });
});

const formatDate = (timestamp) => {
    const offset = weather.forecast?.city?.timezone ?? 0;
    return toCityDate(timestamp, offset).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
};

const formatTime = (timestamp) => {
    const offset = weather.current?.timezone ?? 0;
    return toCityDate(timestamp, offset).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: !weather.isMetric, timeZone: 'UTC' });
};

const formatVisibility = (meters) => {
    return weather.isMetric ? `${Math.round(meters / 1000)} km` : `${Math.round(meters / 1609.34)} mi`;
};
</script>
