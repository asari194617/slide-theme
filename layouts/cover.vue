<script setup>
import SlideDecoration from '../components/SlideDecoration.vue'
</script>

<template>
  <div class="slidev-layout asari opening">
    <SlideDecoration />
    <section :aria-label="$frontmatter.title || '表紙'">
      <small>{{ $frontmatter.chapter }}</small>
      <slot />
      <div lang="en">{{ $frontmatter.en }}</div>
    </section>
  </div>
</template>
