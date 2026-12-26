<script setup>
import SlideFrame from '../components/SlideFrame.vue'
</script>

<template>
  <SlideFrame class="a-overview">
    <div><slot /></div>
    <section><slot name="diagram" /></section>
  </SlideFrame>
</template>
