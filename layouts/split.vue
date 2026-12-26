<script setup>
import SlideFrame from '../components/SlideFrame.vue'
</script>

<template>
  <SlideFrame class="a-split">
    <div><slot /></div>
    <section><slot name="right" /></section>
  </SlideFrame>
</template>
