<template>
    <main class="">
        <div class="container">
            <div class="grid grid-cols-12 gap-[0.875rem]">

                <!-- Current Weather -->
                <div class="col-span-12 widget w-full p-[2rem] text-center flex flex-col justify-center items-center">
                    <h1 class="display-1 ">{{ weather.currentCityName }}</h1>
                    <div class="flex items-center">
                        <p class="label-text text-[1rem]">{{ weather.currentDescription }}</p>
                        <img v-if="weather.currentIconUrl" :src="weather.currentIconUrl" alt="" />
                    </div>
                    <p class="display-super py-[0.5rem]">{{ weather.currentTemperature }}<span class="text-[4rem]">{{
                        weather.temperatureUnitSymbol }}</span>
                    </p>
                    <div class="flex justify-center gap-[0.5rem] [&_p]:text-[1.25rem]">
                        <p class="label-text">H: {{ weather.currentMaxTemperature }}°</p><span aria-hidden="true">|</span>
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
                <!-- Hourly -->
                <div v-if="weather.hourlyForecast.length" class="widget col-span-12 w-full p-[2rem] flex flex-col gap-[2rem]">
                    <h2 class="text-[1.75rem] font-bold display-3 text-center">Hourly</h2>
                    <HourlyChart :hours="weather.hourlyForecast" :is-metric="weather.isMetric" />
                </div>
                <!-- Daily -->
                <div v-if="weather.dailyForecast.length" class="widget col-span-12 w-full p-[2rem] flex flex-col gap-[2rem]">
                    <h2 class="text-[1.75rem] font-bold display-3 text-center">{{ weather.dailyForecast.length }}-Day Forecast</h2>
                    <ul tabindex="0" aria-label="Daily forecast" class="daily-forecast flex gap-4 overflow-x-auto pb-2">
                        <li v-for="day in weather.dailyForecast" :key="day.date"
                            class="shrink-0 w-[10rem] flex flex-col items-center p-4 rounded-lg bg-white/40 backdrop-blur-lg border-black border-[2px]">
                            <h3 class="font-semibold text-lg display-3">{{ formatDate(day.date) }}</h3>
                            <img :src="day.iconUrl" alt="" class="my-2" />
                            <p class="label-text text-center">{{ day.description }}</p>
                            <div class="flex justify-between w-full mt-2">
                                <p class="text-sm">H: {{ day.high }}°</p>
                                <p class="text-sm">L: {{ day.low }}°</p>
                            </div>
                            <div class="font-garamond grid grid-cols-2 gap-2 w-full mt-3 text-sm">
                                <div>
                                    <p class="font-medium">Rain</p>
                                    <p>{{ day.pop }}%</p>
                                </div>
                                <div>
                                    <p class="font-medium">Wind</p>
                                    <p>{{ day.wind }} {{ weather.speedUnit }}</p>
                                </div>
                                <div>
                                    <p class="font-medium">Humidity</p>
                                    <p>{{ day.humidity }}%</p>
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
import { useWeatherStore } from '@/stores/weather'
import HourlyChart from '@/components/HourlyChart.vue';

// State
const weather = useWeatherStore();

// Shift a UTC timestamp by the city's offset, then format in UTC to get the city's local time
const toCityDate = (timestamp, offset = 0) => new Date((timestamp + offset) * 1000);

// Open-Meteo dates are already the city's local calendar dates
const formatDate = (date) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

const formatTime = (timestamp) => {
    const offset = weather.current?.timezone ?? 0;
    return toCityDate(timestamp, offset).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: !weather.isMetric, timeZone: 'UTC' });
};

const formatVisibility = (meters) => {
    return weather.isMetric ? `${Math.round(meters / 1000)} km` : `${Math.round(meters / 1609.34)} mi`;
};
</script>
