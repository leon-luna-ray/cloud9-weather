<template>
    <header>
        <div class="container text-white flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-[1.25rem]">
            <div class="flex flex-col text-center shrink-0">
                <div class="flex items-center gap-x-[3px]">
                    <IconCloud class="w-6 h-6" />
                    <p class="font-garamond font-[600] text-[2rem] leading-[100%]">Cloud9</p>
                </div>
                <p class="label-text">Weather App</p>
            </div>
            <!-- Chips share the title row on wider screens and drop to their own row on phones -->
            <Transition name="fade" enter-active-class="fade-delayed-enter-active">
                <CityChips v-if="!ui.isMenuOpen" class="order-3 w-full md:order-2 md:w-auto md:flex-1 md:min-w-0" />
            </Transition>
            <Transition name="fade" mode="out-in">
                <button v-if="ui.isMenuOpen" aria-label="Close search" @click="ui.isMenuOpen = false"
                    class="order-2 md:order-3 shrink-0 w-11 h-11 flex items-center justify-center">
                    <IconClose class="w-8 h-8" />
                </button>
                <UnitsToggle v-else class="order-2 md:order-3 shrink-0" />
            </Transition>
        </div>
    </header>
</template>
<script setup>
import { useUiStore } from '@/stores/ui';

import IconCloud from '@/components/icons/IconCloud.vue';
import IconClose from '@/components/icons/IconClose.vue';
import UnitsToggle from '@/components/UnitsToggle.vue';
import CityChips from '@/components/CityChips.vue';

const ui = useUiStore();
</script>