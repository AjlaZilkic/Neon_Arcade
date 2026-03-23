<template>
  <nav style="width:100%;padding:.8rem 1.5rem;border-bottom:1px solid #1e2a38;display:flex;align-items:center;gap:1rem;background:var(--bg);">
    <button class="na-orb" :style="{color,fontSize:'.7rem',letterSpacing:'.3em',cursor:'pointer',background:'none',border:'none',padding:0}" @click="$emit('back')">← ARCADE</button>
    <span class="na-orb" style="font-size:.8rem;letter-spacing:.3em;color:#fff;">{{ title }}</span>
  </nav>
</template>

<script setup>
defineProps({ title: String, color: String })
defineEmits(['back'])
</script>
