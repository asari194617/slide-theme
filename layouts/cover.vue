<template>
  <div class="slidev-layout asari opening">
    <AsariArt />
    <section :aria-label="$frontmatter.title || '表紙'">
      <small>{{ $frontmatter.chapter }}</small>
      <slot />
      <div lang="en">{{ $frontmatter.en }}</div>
    </section>
  </div>
</template>
