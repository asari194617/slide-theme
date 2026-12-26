<script setup>
defineProps({src:String,alt:String,caption:String,fit:String})
</script>
<template><figure :style="{'--asari-fit':fit}"><img :src="src" :alt="alt || caption || ''" /><figcaption v-if="caption">{{ caption }}</figcaption></figure></template>
