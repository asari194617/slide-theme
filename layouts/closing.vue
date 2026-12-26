<template>
  <div class="slidev-layout asari closing">
    <img v-if="$frontmatter.photo" :src="$frontmatter.photo" alt="" />
    <AsariArt /><section><slot /></section>
  </div>
</template>
