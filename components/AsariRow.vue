<script setup>
import { HandFist, Sparkles, Monitor, Smile, Ear, CodeXml } from '@lucide/vue'
defineProps({ icon: String, label: String })
const icons = { HandFist, Sparkles, Monitor, Smile, Ear, CodeXml }
</script>
<template>
  <section class="feature"><div><i><component :is="icons[icon] || Sparkles" :size="48" aria-hidden="true" /></i><h2>{{ label }}</h2></div>
    <div><slot /></div></section>
</template>
