<template>
    <form @submit.prevent="handleSubmit" class="flex flex-col gap-2">
        <div class="flex items-center gap-2 border-b-2 border-white/60 focus-within:border-white pb-1.5 transition-colors">
            <input type="text" aria-label="Search for a city" placeholder="Search a city…" enterkeyhint="search" ref="input"
                class="flex-1 min-w-0 bg-transparent outline-none font-garamond text-[2.25rem] placeholder:italic placeholder:text-white/80"
                v-model="searchQuery">
            <LocationBtn :disabled="isLocating" @click="handleLocate" class="w-11 h-11 flex items-center justify-center">
                <IconLocation class="h-6 w-6" aria-hidden="true" />
            </LocationBtn>
            <button type="submit" class="sr-only">Search</button>
        </div>
        <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    </form>
</template>
<script setup>
import { computed, onMounted, ref } from 'vue';
import { useWeatherStore } from '@/stores/weather';
import { useUiStore } from '@/stores/ui';
import { useLocate } from '@/composables/useLocate';

import IconLocation from '@/components/icons/IconLocation.vue';
import LocationBtn from '@/components/LocationBtn.vue';

const weather = useWeatherStore();
const ui = useUiStore();
const { isLocating, locationError, locate: handleLocate } = useLocate();

const searchQuery = ref('');
const input = ref(null);

const errorMessage = computed(() => locationError.value || weather.error);

const handleSubmit = async () => {
    const query = searchQuery.value.trim();
    if (!query) return;
    locationError.value = null;
    if (await weather.fetchData(null, query)) {
        searchQuery.value = '';
        ui.isMenuOpen = false;
    }
};

const focusIfRequested = () => {
    if (!ui.focusSearch) return;
    input.value?.focus();
    ui.focusSearch = false;
};

onMounted(focusIfRequested);
</script>
