<script setup>
import { useId } from 'vue'

const strokeId = useId()
</script>

<template>
  <svg class="art" viewBox="0 0 960 540" aria-hidden="true">
    <defs>
      <linearGradient :id="strokeId"><stop stop-color="#74a8ef"/><stop offset="1" stop-color="#316bd1"/></linearGradient>
    </defs>
    <path fill="#88c6e8" opacity=".8" d="M57 -18L128 49L33 79Z" style="filter:blur(5px)"/>
    <path fill="#88c6e8" opacity=".4" d="M922 142L1000 210L900 240Z"/>
    <path fill="#115a84" opacity=".4" d="M462 445L543 386L553 486Z" style="filter:blur(4px)"/>
    <g fill="none" stroke-width="22" stroke-linecap="round">
      <path stroke="#407fe2" d="M736 -22Q757 43 756 107"/>
      <path :stroke="`url(#${strokeId})`" d="M648 464C737 440 906 447 873 550" style="filter:blur(2px)"/>
    </g>
  </svg>
</template>
