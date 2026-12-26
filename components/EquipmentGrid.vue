<script setup>
import SlideIcon from './SlideIcon.vue'

defineProps({
  labels: Array,
  icons: {
    type: Array,
    default: () => ['Microwave', 'Waves', 'Refrigerator', 'GlassWater'],
  },
})
</script>
<template>
  <div class="tiles">
    <div v-for="(label, index) in labels" :key="index">
      <SlideIcon v-if="icons[index]" :name="icons[index]" />
      {{ label }}
    </div>
    <slot />
  </div>
</template>
<style scoped>
.tiles {display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr);gap:16px;min-height:0}
.tiles>div {padding:14px;border:2px solid #ddd;border-radius:8px;font-size:16px;font-weight:700}
.tiles svg {background:#f5f5f5;width:32px;height:32px;padding:6px;border-radius:6px;margin-bottom:8px}
.tiles :deep(figure){grid-column:span 2}
</style>
