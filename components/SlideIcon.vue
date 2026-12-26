<script>
import * as lucide from '@lucide/vue'

const iconComponents = new Set(Object.values(lucide.icons))
</script>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: String,
  label: String,
})

const icon = computed(() => {
  const name = props.name?.trim() ?? ''
  const componentName = name.replace(/(^|-)([a-z0-9])/g, (_match, _separator, letter) => letter.toUpperCase())
  const component = lucide[componentName]
  return iconComponents.has(component) ? component : lucide.Sparkles
})
</script>

<template>
  <component
    :is="icon"
    :aria-hidden="label ? undefined : 'true'"
    :aria-label="label"
    :role="label ? 'img' : undefined"
  />
</template>
