<script setup>
import AsariIcon from './AsariIcon.vue'

defineProps({ icon: String, label: String })
</script>

<template>
  <section class="feature">
    <div>
      <i><AsariIcon :name="icon" :size="48" /></i>
      <h2>{{ label }}</h2>
    </div>
    <div><slot /></div>
  </section>
</template>
