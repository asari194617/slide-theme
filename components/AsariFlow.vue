<script setup>
import { PersonStanding, Dumbbell, ChevronRight, Smile, Ear, Monitor, CodeXml, Sparkles, Database } from '@lucide/vue'
const icons={ PersonStanding,Dumbbell,Smile,Ear,Monitor,CodeXml,Sparkles,Database }
defineProps({ sources:Array, results:Array })
</script>
<template>
  <div class="flow">
    <div v-for="s in sources" :key="s[1]" class="source"><component :is="icons[s[0]] || Sparkles" :size="148" aria-hidden="true" />{{ s[1] }}</div>
    <ChevronRight :size="68" aria-hidden="true" />
    <section>
      <div v-for="r in results" :key="r[1]" class="result">
        <component :is="icons[r[0]] || Sparkles" :size="96" aria-hidden="true" />
        <div><h2>{{ r[1] }}</h2>{{ r[2] }}</div>
      </div>
    </section>
  </div>
</template>
<style scoped>
.flow {display:grid;grid-template-columns:150px 150px 1fr 451px;align-items:center;gap:16px}
.flow svg {color:var(--asari-blue);justify-self:center}
.source {text-align:center;font-size:15px}
.source svg {padding:16px;background:#e2f4ff;border-radius:54% 30% 50% 35% / 32% 30% 60% 65%;margin-bottom:6px}
.source:nth-child(2) svg {border-radius:60% 20% 45% 60% / 36% 55% 26% 64%}
.result {display:flex;align-items:center;gap:16px}
.result svg {padding:24px;background:var(--asari-ice);border-radius:24px;flex:none}
.result+.result {margin-top:16px}
</style>
