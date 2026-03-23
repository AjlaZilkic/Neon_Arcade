<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav><button class="back-btn" style="color:#aa88ff" @click="$emit('back')">← ARCADE</button><span class="nav-title">TIC-TAC-TOE</span></nav>
    <div class="mode-bar">
      <button class="mode-btn" :class="{active:mode==='ai'}" @click="tttSetMode('ai')">VS AI</button>
      <button class="mode-btn" :class="{active:mode==='2p'}" @click="tttSetMode('2p')">2 PLAYERS</button>
    </div>
    <div class="ttt-status">{{status}}</div>
    <div class="ttt-board">
      <div v-for="(v,i) in board" :key="i" class="ttt-cell"
           :class="{taken:!!v, x:v==='X', o:v==='O', 'win-cell':wins.includes(i)}"
           @click="tttPlay(i)">{{v}}</div>
    </div>
    <div class="ttt-scores">
      <div class="ttt-score-item sx"><span class="slabel">X</span><span class="sval">{{sX}}</span></div>
      <div class="ttt-score-item sdraw"><span class="slabel">DRAW</span><span class="sval">{{sD}}</span></div>
      <div class="ttt-score-item so"><span class="slabel">O</span><span class="sval">{{sO}}</span></div>
    </div>
    <button class="reset-btn" @click="tttNewGame">↺ NEW GAME</button>
  </div>
</template>

<script setup>
import {ref} from 'vue'

const emit = defineEmits(['back', 'gameOver'])

const TTT_WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
const mode = ref('ai'), board = ref(Array(9).fill('')), current = ref('X')
const over = ref(false), status = ref('YOUR TURN — X'), wins = ref([])
const sX = ref(0), sO = ref(0), sD = ref(0)

const checkBoard = (b) => {
  for (const [a, br, c] of TTT_WINS) if (b[a] && b[a] === b[br] && b[br] === b[c]) return b[a];
  return null
}
const tttMini = (b, p, d = 0) => {
  const w = checkBoard(b)
  if (w === 'O') return {score: 10 - d};
  if (w === 'X') return {score: d - 10};
  if (b.every(c => c)) return {score: 0}
  const moves = [];
  b.forEach((v, i) => {
    if (!v) {
      const nb = [...b];
      nb[i] = p;
      const r = tttMini(nb, p === 'O' ? 'X' : 'O', d + 1);
      moves.push({idx: i, score: r.score})
    }
  })
  return moves.reduce((a, c) => p === 'O' ? (c.score > a.score ? c : a) : (c.score < a.score ? c : a))
}

const tttSetMode = (m) => {
  mode.value = m;
  tttNewGame()
}
const tttNewGame = () => {
  board.value = Array(9).fill('');
  current.value = 'X';
  over.value = false;
  wins.value = [];
  status.value = mode.value === 'ai' ? 'YOUR TURN — X' : "PLAYER X'S TURN"
}

const tttPlay = (i) => {
  if (over.value || board.value[i]) return
  const nb = [...board.value];
  nb[i] = current.value;
  board.value = nb
  const w = checkBoard(nb)
  if (w) {
    over.value = true
    wins.value = TTT_WINS.filter(([a, b, c]) => nb[a] && nb[a] === nb[b] && nb[b] === nb[c]).flat()
    if (w === 'X') {
      sX.value++;
      emit('gameOver', sX.value)
    } else sO.value++
    status.value = mode.value === 'ai' ? (w === 'X' ? 'YOU WIN! 🎉' : 'AI WINS!') : `PLAYER ${w} WINS! 🎉`
    return
  }
  if (nb.every(c => c)) {
    over.value = true;
    sD.value++;
    status.value = "IT'S A DRAW!";
    return
  }
  const next = current.value === 'X' ? 'O' : 'X';
  current.value = next
  if (mode.value === 'ai' && next === 'O') {
    status.value = 'AI THINKING...';
    setTimeout(() => {
      const b2 = tttMini(board.value, 'O');
      tttPlay(b2.idx)
    }, 300)
  } else status.value = mode.value === 'ai' ? 'YOUR TURN — X' : `PLAYER ${next}'S TURN`
}
</script>