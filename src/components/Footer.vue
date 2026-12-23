<template>
    <footer class="py-[4rem]">
        <div class="container mx-auto text-center">
            <p class="text-sm">&copy; {{ year }} <a href="https://www.rayluna.dev" target="_blank" class="underline underline-offset-4">rayluna.dev</a></p>
            <p class="text-xs mt-2 opacity-85">Place search and hourly data by <a href="https://open-meteo.com/" target="_blank" rel="noopener" class="underline underline-offset-4">Open-Meteo</a></p>
        </div>
    </footer>
</template>

<script setup>
const year = new Date().getFullYear();
</script>