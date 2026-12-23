<template>
    <div class="flex flex-col gap-[0.625rem]">
        <p class="label-text">Recent</p>
        <ul v-if="user.searchHistory.length" class="border-b border-white/50">
            <li v-for="(item, index) in user.searchHistory" :key="item.id" class="border-t border-white/50">
                <button @click="handleClick(item)" :aria-current="item.id === weather.currentCityId ? 'true' : undefined"
                    class="w-full min-h-[72px] flex items-center gap-[0.875rem] text-left transition-opacity hover:opacity-75">
                    <span class="text-[0.8125rem] w-[1.5rem] opacity-85">{{ String(index + 1).padStart(2, '0') }}</span>
                    <span class="flex-1 min-w-0 flex items-center gap-[0.625rem]">
                        <span class="display-3 text-[2.375rem] leading-[1.1] truncate">{{ item.name }}</span>
                        <span v-if="item.id === weather.currentCityId"
                            class="label-text text-[0.6875rem] border border-white rounded-full px-2 py-0.5">Now</span>
                    </span>
                    <span v-if="item.temp != null" class="text-[1.25rem] font-light">{{ user.historyTemp(item) }}°</span>
                </button>
            </li>
        </ul>
        <p v-else class="text-white/80">No recent cities yet.</p>
    </div>
</template>

<script setup>
import { useWeatherStore } from '@/stores/weather';
import { useUiStore } from '@/stores/ui';
import { useUserStore } from '@/stores/user';

// State
const ui = useUiStore();
const user = useUserStore();
const weather = useWeatherStore();

const handleClick = async (item) => {
    if (await weather.fetchData(item.id, item.name)) {
        ui.isMenuOpen = false;
    }
};
</script>
