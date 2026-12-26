<template>
  <div class="slidev-layout asari opening">
    <AsariArt />
    <section><small>{{ $frontmatter.chapter }}</small><slot /><div>{{ $frontmatter.en }}</div></section>
  </div>
</template>
