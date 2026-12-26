<script setup>
import { resolveAssetUrl } from '@slidev/client'
import { computed } from 'vue'
import SlideFrame from '../components/SlideFrame.vue'
import PhotoCard from '../components/PhotoCard.vue'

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
  <SlideFrame class="a-photo" :class="`description-${position}`">
    <div v-if="descriptionFirst" class="photo-description"><slot /></div>
    <PhotoCard v-if="photo" :src="resolveAssetUrl(photo)" :alt="alt" :fit="fit" />
    <div v-if="!descriptionFirst" class="photo-description"><slot /></div>
  </SlideFrame>
</template>
