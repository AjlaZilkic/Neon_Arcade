<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav><button class="back-btn" style="color:#ffdd00" @click="$emit('back')">← ARCADE</button><span class="nav-title">HANGMAN</span></nav>
    <div class="hangman-wrap">
      <svg viewBox="0 0 200 220" style="width:200px;height:220px;">
        <line x1="20" y1="210" x2="180" y2="210" stroke="#ffdd0044" stroke-width="3"/>
        <line x1="60" y1="210" x2="60" y2="20" stroke="#ffdd0044" stroke-width="3"/>
        <line x1="60" y1="20" x2="130" y2="20" stroke="#ffdd0044" stroke-width="3"/>
        <line x1="130" y1="20" x2="130" y2="45" stroke="#ffdd0044" stroke-width="3"/>
        <circle v-if="wrong>=1" cx="130" cy="60" r="15" stroke="#ffdd00" stroke-width="2.5" fill="none"/>
        <line v-if="wrong>=2" x1="130" y1="75" x2="130" y2="130" stroke="#ffdd00" stroke-width="2.5"/>
        <line v-if="wrong>=3" x1="130" y1="90" x2="105" y2="115" stroke="#ffdd00" stroke-width="2.5"/>
        <line v-if="wrong>=4" x1="130" y1="90" x2="155" y2="115" stroke="#ffdd00" stroke-width="2.5"/>
        <line v-if="wrong>=5" x1="130" y1="130" x2="105" y2="165" stroke="#ffdd00" stroke-width="2.5"/>
        <line v-if="wrong>=6" x1="130" y1="130" x2="155" y2="165" stroke="#ffdd00" stroke-width="2.5"/>
      </svg>
      <div class="hang-wrong">WRONG: {{wrong}}/6</div>
      <div class="hang-hint">CATEGORY: {{cat.toUpperCase()}}</div>
      <div class="hang-word">
        <div v-for="(l,i) in word.split('')" :key="i" class="hang-letter">{{guessed.has(l)?l:''}}</div>
      </div>
      <div class="hang-keyboard">
        <button v-for="l in alpha" :key="l" class="hang-key"
          :class="{wrong:guessed.has(l)&&!word.includes(l), correct:guessed.has(l)&&word.includes(l)}"
          :disabled="guessed.has(l)"
          @click="hangGuess(l)">{{l}}</button>
      </div>
    </div>
    <div v-if="phase!=='playing'" class="overlay">
      <h2 :style="{color:phase==='lose'?'#ff4444':'#ffdd00'}">{{phase==='intro'?'HANGMAN':phase==='win'?'YOU WIN! 🎉':'GAME OVER'}}</h2>
      <p v-if="phase!=='intro'">THE WORD WAS: <span style="color:#fff">{{word}}</span></p>
      <p v-else>GUESS THE HIDDEN WORD<br>ONE LETTER AT A TIME!</p>
      <div class="hang-cat-btns">
        <button v-for="c in Object.keys(WORDS)" :key="c" class="hang-cat-btn" :class="{active:cat===c}" @click="cat=c">{{c.toUpperCase()}}</button>
      </div>
      <button class="btn" style="border-color:#ffdd00;color:#ffdd00" @click="hangStart">▶ {{phase==='intro'?'START GAME':'TRY AGAIN'}}</button>
      <button class="btn" style="border-color:var(--dim);color:var(--dim);margin-top:.3rem" @click="$emit('back')">← ARCADE</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
defineEmits(['back'])

const WORDS={
  animals:['ELEPHANT','GIRAFFE','PENGUIN','DOLPHIN','CHEETAH','FLAMINGO','KANGAROO','HEDGEHOG','PLATYPUS','CROCODILE'],
  tech:['ALGORITHM','JAVASCRIPT','KEYBOARD','MONITOR','DATABASE','NETWORK','COMPILER','INTERFACE','BLUETOOTH','PROCESSOR'],
  countries:['ARGENTINA','AUSTRALIA','ETHIOPIA','INDONESIA','PORTUGAL','CAMBODIA','VENEZUELA','UKRAINE','MOROCCO','THAILAND'],
  food:['AVOCADO','BURRITO','CROISSANT','DUMPLING','EMPANADA','FALAFEL','GUACAMOLE','HUMMUS','LASAGNA','PAELLA']
}
const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const phase=ref('intro'), cat=ref('animals'), word=ref(''), guessed=ref(new Set()), wrong=ref(0)

const hangStart=()=>{
  const pool=WORDS[cat.value]
  word.value=pool[Math.floor(Math.random()*pool.length)]
  guessed.value=new Set();wrong.value=0;phase.value='playing'
}
const hangGuess=(l)=>{
  if(guessed.value.has(l)||phase.value!=='playing')return
  guessed.value=new Set([...guessed.value,l])
  if(!word.value.includes(l)){
    wrong.value++
    if(wrong.value>=6)phase.value='lose'
  } else if(word.value.split('').every(ch=>guessed.value.has(ch))){
    phase.value='win'
  }
}
const onKey=(e)=>{const l=e.key.toUpperCase();if(/^[A-Z]$/.test(l))hangGuess(l)}
onMounted(()=>window.addEventListener('keydown',onKey))
onUnmounted(()=>window.removeEventListener('keydown',onKey))
</script>
