<script setup>
import SlideDecoration from '../components/SlideDecoration.vue'
</script>

<template>
  <div class="slidev-layout asari closing">
    <img v-if="$frontmatter.photo" :src="$frontmatter.photo" alt="" />
    <SlideDecoration /><section aria-label="結び"><slot /></section>
  </div>
</template>
