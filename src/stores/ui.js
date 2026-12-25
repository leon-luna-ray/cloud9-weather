import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

export const useUiStore = defineStore('ui', () => {
    const isMenuOpen = ref(false);
    const isTransitioning = ref(false);
    const focusSearch = ref(false);
    const returnFocus = ref(false);

    const openSearch = () => {
        focusSearch.value = true;
        returnFocus.value = true;
        isMenuOpen.value = true;
    };

    watch(isTransitioning, async (newValue) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        isTransitioning.value = false;
    });

    return {
        isMenuOpen,
        isTransitioning,
        focusSearch,
        returnFocus,
        openSearch,
    };
});