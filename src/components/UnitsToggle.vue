<template>
    <div role="group" aria-label="Units" class="flex border-2 border-white rounded-full p-[3px]">
        <button v-for="option in options" :key="option.value" :aria-pressed="user.measurementUnits === option.value"
            @click="user.measurementUnits = option.value"
            :class="['w-11 h-9 rounded-full text-[0.9375rem] transition-colors', user.measurementUnits === option.value ? 'bg-white text-black' : 'text-white']">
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
