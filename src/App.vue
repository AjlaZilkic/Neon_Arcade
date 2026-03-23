<template>
  <div>
    <AuthModal v-if="showAuth" @close="showAuth=false" @loggedIn="onLogin" />


    <Leaderboard v-if="showLB"
                 :currentUserId="user?.id"
                 :currentUsername="username"
                 :pendingScore="pendingScore"
                 :pendingGame="pendingGame"
                 @close="showLB=false; pendingScore=null; pendingGame=null" />


    <div v-if="!current" class="topbar">
      <button class="topbar-lb" @click="showLB=true">LEADERBOARD</button>
      <div class="topbar-user" v-if="user">
        <span>{{ username }}</span>
        <button @click="logout">LOGOUT</button>
      </div>
      <button v-else class="topbar-login" @click="showAuth=true">LOGIN / REGISTER</button>
    </div>


    <SnakeGame      v-if="current==='snake'"            @back="current=null" @gameOver="onGameOver('snake',$event)" />
    <MemoryGame     v-else-if="current==='memory'"      @back="current=null" @gameOver="onGameOver('memory',$event)" />
    <TicTacToe      v-else-if="current==='ttt'"         @back="current=null" />
    <FlameFlow      v-else-if="current==='elem'"        @back="current=null" />
    <SudokuGame     v-else-if="current==='sudoku'"      @back="current=null" @gameOver="onGameOver('sudoku',$event)" />
    <HangmanGame    v-else-if="current==='hangman'"     @back="current=null" />
    <WordScramble   v-else-if="current==='wordscramble'" @back="current=null" @gameOver="onGameOver('wordscramble',$event)" />
    <SlidingPuzzle  v-else-if="current==='puzzle'"      @back="current=null" />
    <MazeRunner     v-else-if="current==='maze'"        @back="current=null" @gameOver="onGameOver('maze',$event)" />
    <FindDiff       v-else-if="current==='ftd'"         @back="current=null" @gameOver="onGameOver('ftd',$event)" />
    <ChessGame      v-else-if="current==='chess'"       @back="current=null" />
    <HomeScreen     v-else @launch="current=$event" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from './supabase.js'

import HomeScreen    from './components/HomeScreen.vue'
import SnakeGame     from './components/SnakeGame.vue'
import MemoryGame    from './components/MemoryGame.vue'
import TicTacToe     from './components/TicTacToe.vue'
import FlameFlow     from './components/FlameFlow.vue'
import SudokuGame    from './components/SudokuGame.vue'
import HangmanGame   from './components/HangmanGame.vue'
import WordScramble  from './components/WordScramble.vue'
import SlidingPuzzle from './components/SlidingPuzzle.vue'
import MazeRunner    from './components/MazeRunner.vue'
import FindDiff      from './components/FindDiff.vue'
import ChessGame     from './components/ChessGame.vue'
import AuthModal     from './components/AuthModal.vue'
import Leaderboard   from './components/Leaderboard.vue'

const current      = ref(null)
const user         = ref(null)
const username     = ref('GUEST')
const showAuth     = ref(false)
const showLB       = ref(false)
const pendingScore = ref(null)
const pendingGame  = ref(null)

onMounted(async () => {
  const { data } = await supabase.auth.getSession()
  if (data.session) {
    user.value = data.session.user
    username.value = data.session.user.user_metadata?.username || data.session.user.email.split('@')[0]
  }
})

const onLogin = (u) => {
  user.value = u
  if (u) username.value = u.user_metadata?.username || u.email.split('@')[0]
}

const logout = async () => {
  await supabase.auth.signOut()
  user.value = null
  username.value = 'GUEST'
}

const onGameOver = (game, score) => {
  if (!score) return
  pendingGame.value = game
  pendingScore.value = score
  if (user.value) showLB.value = true
}
</script>

<style scoped>
.topbar {
  position: fixed; top: 0; right: 0;
  display: flex; align-items: center; gap: .8rem;
  padding: .6rem 1.2rem; z-index: 100;
}
.topbar-lb {
  font-family: 'Orbitron', sans-serif;
  font-size: .6rem; letter-spacing: .15em;
  padding: .45rem .9rem; border-radius: 100px;
  border: 1px solid #ddaa4444; color: #ddaa44;
  background: transparent; cursor: pointer; transition: all .15s;
}
.topbar-lb:hover { border-color: #ddaa44; background: #ddaa4422; }
.topbar-user {
  display: flex; align-items: center; gap: .6rem;
  font-family: 'Share Tech Mono', monospace;
  font-size: .72rem; color: var(--cyan);
}
.topbar-user button {
  font-family: 'Orbitron', sans-serif; font-size: .55rem;
  letter-spacing: .15em; padding: .35rem .7rem;
  border-radius: 100px; border: 1px solid #1e2a38;
  color: var(--dim); background: transparent; cursor: pointer;
  transition: all .15s;
}
.topbar-user button:hover { border-color: #ff4444; color: #ff4444; }
.topbar-login {
  font-family: 'Orbitron', sans-serif; font-size: .6rem;
  letter-spacing: .15em; padding: .45rem .9rem;
  border-radius: 100px; border: 1px solid var(--cyan);
  color: var(--cyan); background: transparent; cursor: pointer;
  transition: all .15s;
}
.topbar-login:hover { background: var(--cyan); color: #000; }
</style>