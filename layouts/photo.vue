<script setup>
import { resolveAssetUrl } from '@slidev/client'
import { computed } from 'vue'
import AsariFrame from '../components/AsariFrame.vue'
import AsariPhoto from '../components/AsariPhoto.vue'

const props = defineProps({
  photo: String,
  alt: String,
  fit: String,
  descriptionPosition: { type: String, default: 'top' },
})

const position = computed(() => {
  const requested = props.descriptionPosition
  return ['top', 'bottom', 'left', 'right'].includes(requested) ? requested : 'top'
})
const descriptionFirst = computed(() => position.value === 'top' || position.value === 'left')
</script>

<template>
  <AsariFrame class="a-photo" :class="`description-${position}`">
    <div v-if="descriptionFirst" class="photo-description"><slot /></div>
    <AsariPhoto v-if="photo" :src="resolveAssetUrl(photo)" :alt="alt" :fit="fit" />
    <div v-if="!descriptionFirst" class="photo-description"><slot /></div>
  </AsariFrame>
</template>
