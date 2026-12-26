<template>
  <div class="slidev-layout asari">
    <header>
      <div><small>{{ $frontmatter.chapter }}</small><h1>{{ $frontmatter.heading }}</h1></div>
      <span lang="en">{{ $frontmatter.en }}</span>
    </header>
    <main><slot /></main>
  </div>
</template>
