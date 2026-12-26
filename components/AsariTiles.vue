<script setup>
import { Microwave, Waves, Refrigerator, GlassWater } from '@lucide/vue'
defineProps({ labels:Array })
const icons=[Microwave,Waves,Refrigerator,GlassWater]
</script>
<template>
  <div class="tiles">
    <div v-for="(label,i) in labels" :key="i"><component :is="icons[i]" aria-hidden="true" />{{ label }}</div>
    <slot />
  </div>
</template>
<style scoped>
.tiles {display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr);gap:16px;min-height:0}
.tiles>div {padding:14px;border:2px solid #ddd;border-radius:8px;font-size:16px;font-weight:700}
.tiles svg {background:#f5f5f5;width:32px;height:32px;padding:6px;border-radius:6px;margin-bottom:8px}
.tiles :deep(figure){grid-column:span 2}
</style>
