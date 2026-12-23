import { ref } from 'vue';
import { useWeatherStore } from '@/stores/weather';
import { useUserStore } from '@/stores/user';
import { useUiStore } from '@/stores/ui';

const geoErrorMessages = {
    1: 'Location unavailable — permission denied.',
    2: 'Location unavailable — position could not be determined.',
    3: 'Location unavailable — request timed out.',
};

const getPosition = () => new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000, maximumAge: 300000 });
});

export const useLocate = () => {
    const weather = useWeatherStore();
    const user = useUserStore();
    const ui = useUiStore();

    const isLocating = ref(false);
    const locationError = ref(null);

    const locate = async () => {
        locationError.value = null;
        if (!('geolocation' in navigator)) {
            locationError.value = 'Location is not supported by this browser.';
            return;
        }
        isLocating.value = true;
        try {
            const { coords } = await getPosition();
            user.setUserGeoCoords(coords.latitude, coords.longitude);
            if (await weather.fetchDataByCoords(coords.latitude, coords.longitude)) {
                ui.isMenuOpen = false;
            }
        } catch (err) {
            locationError.value = geoErrorMessages[err.code] || 'Location unavailable.';
        } finally {
            isLocating.value = false;
        }
    };

    return { isLocating, locationError, locate };
};
