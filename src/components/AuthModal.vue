<template>
  <div class="auth-overlay" @click.self="$emit('close')">
    <div class="auth-modal">
      <button class="auth-close" @click="$emit('close')">✕</button>

      <div class="auth-logo">NEON ARCADE</div>

      <div class="auth-tabs">
        <button :class="{active: tab==='login'}"    @click="tab='login'">LOGIN</button>
        <button :class="{active: tab==='register'}" @click="tab='register'">REGISTER</button>
      </div>

      <form @submit.prevent="submit">
        <div class="auth-field">
          <label>EMAIL</label>
          <input v-model="email" type="email" placeholder="your@email.com" autocomplete="email" required />
        </div>

        <div v-if="tab==='register'" class="auth-field">
          <label>USERNAME</label>
          <input v-model="username" type="text" placeholder="PlayerOne" maxlength="20" required />
        </div>

        <div class="auth-field">
          <label>PASSWORD</label>
          <input v-model="password" type="password" placeholder="••••••••" autocomplete="current-password" required />
        </div>

        <div v-if="error" class="auth-error">{{ error }}</div>
        <div v-if="success" class="auth-success">{{ success }}</div>

        <button type="submit" class="auth-btn" :disabled="loading">
          <span v-if="loading">LOADING...</span>
          <span v-else>{{ tab==='login' ? '▶ LOGIN' : '▶ CREATE ACCOUNT' }}</span>
        </button>
      </form>

      <div class="auth-divider">OR</div>

      <button class="auth-btn-ghost" @click="loginGuest">PLAY AS GUEST</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { supabase } from '../supabase.js'

const emit = defineEmits(['close', 'loggedIn'])

const tab      = ref('login')
const email    = ref('')
const password = ref('')
const username = ref('')
const error    = ref('')
const success  = ref('')
const loading  = ref(false)

const submit = async () => {
  error.value = ''; success.value = ''; loading.value = true

  try {
    if (tab.value === 'login') {
      const { data, error: err } = await supabase.auth.signInWithPassword({
        email: email.value,
        password: password.value,
      })
      if (err) throw err
      emit('loggedIn', data.user)
      emit('close')

    } else {
      const { data, error: err } = await supabase.auth.signUp({
        email: email.value,
        password: password.value,
        options: { data: { username: username.value } }
      })
      if (err) throw err

      const { data: loginData, error: loginErr } = await supabase.auth.signInWithPassword({
        email: email.value,
        password: password.value,
      })

      if (!loginErr && loginData?.user) {
        emit('loggedIn', loginData.user)
        emit('close')
      } else {
        success.value = 'Акаунтот е создаден! Провери го emailот за потврда.'
      }
    }
  } catch (e) {
    if (e.message?.toLowerCase().includes('rate limit') || e.message?.toLowerCase().includes('email rate')) {
      error.value = 'Премногу обиди за email. Почекај малку или играј како гостин.'
    } else {
      error.value = e.message
    }
  } finally {
    loading.value = false
  }
}

const loginGuest = () => {
  emit('loggedIn', null)
  emit('close')
}
</script>

<style scoped>
.auth-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,.85);
  display: flex; align-items: center; justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(6px);
}
.auth-modal {
  background: #0d1117;
  border: 1px solid #1e2a38;
  border-radius: 16px;
  padding: 2.5rem 2rem;
  width: min(420px, 92vw);
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}
.auth-close {
  position: absolute; top: 1rem; right: 1rem;
  background: none; border: none; color: var(--dim);
  font-size: 1rem; cursor: pointer;
}
.auth-close:hover { color: #fff; }
.auth-logo {
  font-family: 'Orbitron', sans-serif;
  font-size: 1.2rem; font-weight: 900; letter-spacing: .2em;
  background: linear-gradient(90deg, var(--cyan), var(--pink));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  text-align: center;
}
.auth-tabs {
  display: flex; gap: .5rem;
  background: #080b10; border-radius: 8px; padding: 4px;
}
.auth-tabs button {
  flex: 1; padding: .5rem; background: transparent;
  border: none; color: var(--dim);
  font-family: 'Orbitron', sans-serif; font-size: .65rem;
  letter-spacing: .2em; cursor: pointer; border-radius: 6px;
  transition: all .15s;
}
.auth-tabs button.active {
  background: #1e2a38; color: #fff;
}
.auth-field {
  display: flex; flex-direction: column; gap: .4rem;
}
.auth-field label {
  font-family: 'Orbitron', sans-serif;
  font-size: .6rem; letter-spacing: .3em; color: var(--dim);
}
.auth-field input {
  background: #080b10; border: 1px solid #1e2a38;
  color: #fff; padding: .7rem 1rem; border-radius: 8px;
  font-family: 'Share Tech Mono', monospace; font-size: .9rem;
  outline: none; transition: border-color .15s;
}
.auth-field input:focus { border-color: var(--cyan); }
.auth-error   { font-size: .72rem; color: #ff4444; text-align: center; }
.auth-success { font-size: .72rem; color: var(--green); text-align: center; }
.auth-btn {
  width: 100%; padding: .8rem;
  background: var(--cyan); color: #000;
  font-family: 'Orbitron', sans-serif; font-size: .7rem;
  font-weight: 700; letter-spacing: .2em;
  border: none; border-radius: 8px; cursor: pointer;
  transition: opacity .15s;
}
.auth-btn:hover   { opacity: .85; }
.auth-btn:disabled { opacity: .5; cursor: not-allowed; }
.auth-divider {
  text-align: center; font-size: .65rem;
  color: var(--dim); letter-spacing: .3em;
  position: relative;
}
.auth-divider::before, .auth-divider::after {
  content: ''; position: absolute; top: 50%;
  width: 42%; height: 1px; background: #1e2a38;
}
.auth-divider::before { left: 0; }
.auth-divider::after  { right: 0; }
.auth-btn-ghost {
  width: 100%; padding: .7rem;
  background: transparent;
  border: 1px solid #1e2a38; color: var(--dim);
  font-family: 'Orbitron', sans-serif; font-size: .65rem;
  letter-spacing: .2em; border-radius: 8px; cursor: pointer;
  transition: all .15s;
}
.auth-btn-ghost:hover { border-color: #fff; color: #fff; }
</style>