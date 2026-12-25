<template>
    <nav aria-label="Your cities" class="flex flex-col gap-2">
        <div class="flex items-center md:justify-end gap-2">
            <div ref="row" :class="['chips flex min-w-0 overflow-x-auto py-1', isOverflowing && 'chips-overflow']">
                <TransitionGroup name="chip" tag="div" class="flex gap-2 shrink-0">
                    <button v-for="item in user.searchHistory" :key="item.id" @click="select(item)"
                        :aria-pressed="item.id === weather.currentCityId"
                        :class="['chip', item.id === weather.currentCityId && 'chip-active']">
                        {{ item.name }}
                        <span v-if="item.temp != null" class="font-garamond font-bold text-[1.1875rem] inline-block min-w-[3ch] text-right tabular-nums">{{ user.historyTemp(item) }}°</span>
                    </button>
                </TransitionGroup>
            </div>
            <button ref="addButton" @click="ui.openSearch" aria-label="Add a city" class="chip chip-icon chip-add">
                <svg aria-hidden="true" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
            </button>
            <button :disabled="isLocating" @click="locate" aria-label="Use my location"
                class="chip chip-icon disabled:opacity-50">
                <IconLocation class="h-5 w-5" aria-hidden="true" />
            </button>
        </div>
        <p v-if="errorMessage" role="alert" class="md:text-right">{{ errorMessage }}</p>
    </nav>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useResizeObserver } from '@vueuse/core';
import { useWeatherStore } from '@/stores/weather';
import { useUserStore } from '@/stores/user';
import { useUiStore } from '@/stores/ui';
import { useLocate } from '@/composables/useLocate';

import IconLocation from '@/components/icons/IconLocation.vue';

const weather = useWeatherStore();
const user = useUserStore();
const ui = useUiStore();
const { isLocating, locationError, locate } = useLocate();

const row = ref(null);
const addButton = ref(null);
const isOverflowing = ref(false);

const errorMessage = computed(() => locationError.value || weather.error);

const select = (item) => {
    locationError.value = null;
    weather.fetchData(item.id, item.name);
};

// The current city moves to the front of the history, so bring the row back to the start
const scrollToStart = async () => {
    await nextTick();
    const smooth = !document.body.classList.contains('reduce-motion');
    row.value?.scrollTo({ left: 0, behavior: smooth ? 'smooth' : 'auto' });
};

const checkOverflow = () => {
    isOverflowing.value = row.value ? row.value.scrollWidth > row.value.clientWidth : false;
};

watch(() => weather.currentCityId, scrollToStart);
useResizeObserver(row, checkOverflow);

onMounted(() => {
    if (!ui.returnFocus) return;
    addButton.value?.focus();
    ui.returnFocus = false;
});
</script>
