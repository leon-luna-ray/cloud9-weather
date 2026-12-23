<template>
    <button type="button" aria-label="Use my location" :disabled="disabled" class="disabled:opacity-50">
        <slot></slot>
    </button>
</template>

<script setup>
defineProps({ disabled: Boolean });
</script>
