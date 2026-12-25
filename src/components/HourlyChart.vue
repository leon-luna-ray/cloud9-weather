<template>
    <div class="relative">
        <div class="hourly-chart overflow-x-auto pb-2" tabindex="0" role="region" aria-label="Hourly chart">
            <div class="relative" :style="{ width: `${width}px` }" @pointermove="onPointer" @pointerdown="onPointer"
                @pointerleave="active = null">
                <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" aria-hidden="true" class="block">
                    <line v-if="active != null" :x1="x(active)" :x2="x(active)" :y1="PLOT_TOP - 8" :y2="height"
                        stroke="currentColor" stroke-opacity="0.35" stroke-width="1" />
                    <path :d="linePath" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"
                        stroke-linecap="round" />
                    <text v-for="i in labeled" :key="i" :x="x(i)" :y="y(hours[i].temp) - 12" text-anchor="middle"
                        class="temp-label">{{ hours[i].temp }}°</text>
                    <circle v-if="active != null" :cx="x(active)" :cy="y(hours[active].temp)" r="5" fill="currentColor"
                        stroke="white" stroke-width="2" />
                    <template v-if="hasRain">
                        <line x1="0" :x2="width" :y1="RAIN_BASE" :y2="RAIN_BASE" stroke="currentColor" stroke-opacity="0.2" />
                        <path v-for="(hour, i) in hours" :key="hour.localTime" :d="rainBar(i, hour.pop)" class="rain-bar" />
                        <text v-if="maxRain" :x="x(maxRain.index)" :y="RAIN_BASE - barHeight(maxRain.pop) - 4"
                            text-anchor="middle" class="rain-label">{{ maxRain.pop }}%</text>
                    </template>
                </svg>
                <ul class="flex" aria-hidden="true">
                    <li v-for="(hour, i) in hours" :key="hour.localTime" class="flex flex-col items-center"
                        :style="{ width: `${COL}px` }">
                        <img :src="hour.iconUrl" alt="" class="w-[40px] h-[40px]" />
                        <span class="label-text text-[0.75rem]">{{ i === 0 ? 'Now' : formatHour(hour.localTime) }}</span>
                    </li>
                </ul>

                <div v-if="active != null" class="chart-tooltip" :style="tooltipStyle">
                    <p class="label-text text-[0.75rem]">{{ active === 0 ? 'Now' : formatHour(hours[active].localTime) }}</p>
                    <p class="font-garamond font-bold text-[1.25rem] leading-tight">{{ hours[active].temp }}°</p>
                    <p class="font-garamond">{{ hours[active].description }}</p>
                    <p class="text-[0.8125rem]">{{ hours[active].pop }}% chance of rain</p>
                </div>
            </div>
        </div>
        <p v-if="hasRain" class="text-[0.8125rem] mt-2 flex items-center gap-2">
            <span class="inline-block w-3 h-3 rounded-[2px] rain-swatch" aria-hidden="true"></span>
            Chance of rain
        </p>

        <div class="sr-only">
            <table>
                <caption>Hourly forecast</caption>
                <thead>
                    <tr><th scope="col">Time</th><th scope="col">Temperature</th><th scope="col">Conditions</th><th scope="col">Chance of rain</th></tr>
                </thead>
                <tbody>
                    <tr v-for="(hour, i) in hours" :key="hour.localTime">
                        <td>{{ i === 0 ? 'Now' : formatHour(hour.localTime) }}</td>
                        <td>{{ hour.temp }}°</td>
                        <td>{{ hour.description }}</td>
                        <td>{{ hour.pop }}%</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
    hours: { type: Array, required: true },
    isMetric: Boolean,
});

const COL = 56;
const PLOT_TOP = 32;
const PLOT_BOTTOM = 112;
const RAIN_BASE = 152;
const RAIN_HEIGHT = 28;

const active = ref(null);

const width = computed(() => props.hours.length * COL);
const temps = computed(() => props.hours.map(hour => hour.temp));
const minTemp = computed(() => Math.min(...temps.value));
const maxTemp = computed(() => Math.max(...temps.value));
const hasRain = computed(() => props.hours.some(hour => hour.pop >= 10));
const height = computed(() => (hasRain.value ? RAIN_BASE + 4 : PLOT_BOTTOM + 16));

const x = (i) => i * COL + COL / 2;
const y = (temp) => {
    const range = maxTemp.value - minTemp.value || 1;
    return PLOT_TOP + ((maxTemp.value - temp) / range) * (PLOT_BOTTOM - PLOT_TOP);
};

// Monotone cubic (Fritsch–Carlson) so the curve never overshoots the real temperatures
const monotonePath = (points) => {
    const n = points.length;
    if (n < 2) return '';
    const slopes = [];
    for (let i = 0; i < n - 1; i++) {
        slopes.push((points[i + 1][1] - points[i][1]) / (points[i + 1][0] - points[i][0]));
    }
    const tangents = [slopes[0]];
    for (let i = 1; i < n - 1; i++) {
        tangents.push(slopes[i - 1] * slopes[i] <= 0 ? 0 : (slopes[i - 1] + slopes[i]) / 2);
    }
    tangents.push(slopes[n - 2]);
    for (let i = 0; i < n - 1; i++) {
        if (slopes[i] === 0) {
            tangents[i] = tangents[i + 1] = 0;
            continue;
        }
        const a = tangents[i] / slopes[i];
        const b = tangents[i + 1] / slopes[i];
        const s = a * a + b * b;
        if (s > 9) {
            const k = 3 / Math.sqrt(s);
            tangents[i] = k * a * slopes[i];
            tangents[i + 1] = k * b * slopes[i];
        }
    }
    let d = `M${points[0][0]},${points[0][1]}`;
    for (let i = 0; i < n - 1; i++) {
        const h = (points[i + 1][0] - points[i][0]) / 3;
        d += ` C${points[i][0] + h},${points[i][1] + tangents[i] * h} ${points[i + 1][0] - h},${points[i + 1][1] - tangents[i + 1] * h} ${points[i + 1][0]},${points[i + 1][1]}`;
    }
    return d;
};

const linePath = computed(() => monotonePath(props.hours.map((hour, i) => [x(i), y(hour.temp)])));

// Label every third hour plus the high and low, skipping neighbours that would collide
const labeled = computed(() => {
    const maxIndex = temps.value.indexOf(maxTemp.value);
    const minIndex = temps.value.indexOf(minTemp.value);
    const keys = [maxIndex, minIndex];
    props.hours.forEach((_, i) => {
        if (i % 3 === 0 && keys.every(k => Math.abs(k - i) > 1)) keys.push(i);
    });
    return [...new Set(keys)];
});

const barHeight = (pop) => (pop / 100) * RAIN_HEIGHT;

const rainBar = (i, pop) => {
    const h = barHeight(pop);
    if (!h) return '';
    const w = 16;
    const r = Math.min(4, h);
    const left = x(i) - w / 2;
    return `M${left},${RAIN_BASE} V${RAIN_BASE - h + r} Q${left},${RAIN_BASE - h} ${left + r},${RAIN_BASE - h} H${left + w - r} Q${left + w},${RAIN_BASE - h} ${left + w},${RAIN_BASE - h + r} V${RAIN_BASE} Z`;
};

const maxRain = computed(() => {
    const pops = props.hours.map(hour => hour.pop);
    const pop = Math.max(...pops);
    return pop > 0 ? { pop, index: pops.indexOf(pop) } : null;
});

const tooltipStyle = computed(() => {
    // Sit beside the crosshair so the hovered point stays visible; flip left near the end
    const left = x(active.value);
    const flip = left > width.value - 180;
    return { left: `${left + (flip ? -12 : 12)}px`, transform: flip ? 'translateX(-100%)' : 'none' };
});

const onPointer = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const index = Math.floor((event.clientX - rect.left) / COL);
    active.value = Math.max(0, Math.min(props.hours.length - 1, index));
};

// Open-Meteo times are already in the city's local time
const formatHour = (localTime) => {
    const hour = Number(localTime.slice(11, 13));
    if (props.isMetric) return `${String(hour).padStart(2, '0')}:00`;
    return `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;
};
</script>
