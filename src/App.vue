<template>
  <div class="h-dvh flex justify-between flex-col">
    <div>
      <p role="status" class="sr-only">{{ status }}</p>
      <Header />
      <Transition name="fade" mode="out-in">
        <Menu v-if="ui.isMenuOpen" />
        <Dashboard v-else />
      </Transition>
    </div>
    <Footer />
    <div :class="['bg-effect', weather.bgColorClass]"></div>
  </div>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue';
import { useMotionPreference } from '@/composables/useMotionPreference';

import { useWeatherStore } from '@/stores/weather'
import { useUiStore } from '@/stores/ui';
import { useUserStore } from '@/stores/user';

import Dashboard from '@/components/Dashboard.vue';
import Header from '@/components/Header.vue';
import Footer from '@/components/Footer.vue';
import Menu from '@/components/Menu.vue';

// Stores
const ui = useUiStore();
const user = useUserStore();
const weather = useWeatherStore();

const status = computed(() => weather.current
  ? `${weather.currentCityName}: ${weather.currentTemperature}${weather.temperatureUnitSymbol}, ${weather.currentDescription}`
  : '');

// Composables
useMotionPreference();

// Watch
watch(() => user.measurementUnits, () => {
  weather.fetchData(weather.currentCityId, weather.currentCityName);
  ui.isMenuOpen = false;
});

watch(() => weather.current, (current) => {
  if (!current) return;
  user.addToSearchHistory(current.id, current.name, current.main?.temp ?? null, user.measurementUnits);
  ui.isMenuOpen = false;
});

// Lifecycle
onMounted(() => {
  if (!user.searchHistory.length) {
    weather.fetchData(null, 'London');
    return;
  };
  weather.fetchData(user.searchHistory[0].id, user.searchHistory[0].name);
})
</script>
