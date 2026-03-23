<template>
  <button class="na-btn" :style="btnStyle"
    @mouseenter="hovered=true" @mouseleave="hovered=false"
    @click="$emit('click')">
    <slot />
  </button>
</template>

<script setup>
import { ref, computed } from 'vue'
const props = defineProps({ color: { type: String, default: 'var(--cyan)' }, dim: Boolean })
defineEmits(['click'])
const hovered = ref(false)
const c = computed(() => props.dim ? 'var(--dim)' : props.color)
const btnStyle = computed(() => ({
  borderColor: c.value,
  color: hovered.value ? '#000' : c.value,
  background: hovered.value ? c.value : 'transparent',
}))
</script>
