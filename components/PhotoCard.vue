<script setup>
defineProps({
  src: String,
  alt: String,
  caption: String,
  fit: String,
  captionPosition: { type: String, default: 'bottom' },
})
</script>

<template>
  <figure :style="{ '--asari-fit': fit }" :data-caption-position="captionPosition">
    <img :src="src" :alt="alt ?? caption ?? ''" />
    <figcaption v-if="caption">{{ caption }}</figcaption>
  </figure>
</template>
