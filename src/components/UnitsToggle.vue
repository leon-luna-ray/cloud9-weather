<template>
    <div role="group" aria-label="Units" class="relative flex border-2 border-white rounded-full p-[3px]">
        <span aria-hidden="true"
            :class="['units-thumb absolute top-[3px] left-[3px] w-11 h-9 rounded-full bg-white', user.measurementUnits === 'imperial' && 'translate-x-11']"></span>
        <button v-for="option in options" :key="option.value" :aria-pressed="user.measurementUnits === option.value"
            @click="user.measurementUnits = option.value"
            :class="['relative w-11 h-9 rounded-full text-[0.9375rem] transition-colors duration-300', user.measurementUnits === option.value ? 'text-black' : 'text-white']">
            {{ option.label }}
        </button>
    </div>
</template>

<script setup>
import { useUserStore } from '@/stores/user';

const user = useUserStore();

const options = [
    { value: 'metric', label: '°C' },
    { value: 'imperial', label: '°F' },
];
</script>
