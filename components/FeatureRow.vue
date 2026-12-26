<script setup>
import SlideIcon from './SlideIcon.vue'

defineProps({ icon: String, label: String })
</script>

<template>
  <section class="feature">
    <div>
      <i><SlideIcon :name="icon" :size="48" /></i>
      <h2>{{ label }}</h2>
    </div>
    <div><slot /></div>
  </section>
</template>
