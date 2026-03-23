<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav><button class="back-btn" style="color:#88ffaa" @click="$emit('back')">← ARCADE</button><span class="nav-title">WORD SCRAMBLE</span></nav>
    <div class="ws-wrap">
      <div class="ws-hud">
        <div>SCORE <span>{{wsScore}}</span></div>
        <div>STREAK <span>{{wsStreak}}</span></div>
        <div>TIME <span :style="{color:wsTime<=10?'#ff4444':'#88ffaa'}">{{wsTime}}s</span></div>
      </div>
      <div class="ws-scrambled">{{scrambled||'???'}}</div>
      <div class="ws-hint">{{word?word.length+' LETTERS':''}}</div>
      <input class="ws-input" v-model="answer" @keydown.enter="wsSubmit"
             placeholder="TYPE YOUR ANSWER" autocomplete="off" autocorrect="off" spellcheck="false"
             style="text-transform:uppercase"/>
      <div class="ws-feedback" :style="{color:feedback.ok?'#00ff88':'#ff4444'}">{{feedback.text}}</div>
      <div class="ws-btn-row">
        <button class="ws-btn" @click="wsSubmit">✓ SUBMIT</button>
        <button class="ws-btn" @click="wsSkip">→ SKIP</button>
      </div>
    </div>
    <div v-if="phase!=='playing'" class="overlay">
      <h2 style="color:#88ffaa">{{phase==='intro'?'WORD SCRAMBLE':"TIME'S UP!"}}</h2>
      <div v-if="phase==='over'" class="score-big">{{wsScore}}</div>
      <p v-if="phase==='over'">BEST STREAK: {{wsStreak}}</p>
      <p v-else>UNSCRAMBLE THE LETTERS TO FORM A WORD<br>30 SECONDS PER ROUND!</p>
      <div class="ws-cat-btns">
        <button v-for="c in Object.keys(WORDS)" :key="c" class="ws-cat-btn" :class="{active:cat===c}" @click="cat=c">{{c.toUpperCase()}}</button>
      </div>
      <button class="btn" style="border-color:#88ffaa;color:#88ffaa" @click="wsStart">▶ {{phase==='intro'?'START GAME':'PLAY AGAIN'}}</button>
      <button class="btn" style="border-color:var(--dim);color:var(--dim);margin-top:.3rem" @click="$emit('back')">← ARCADE</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
const emit = defineEmits(['back', 'gameOver'])

const WORDS = {
  mixed:['NEON','LASER','CYBER','PRISM','STORM','BLAZE','CRYPT','QUARTZ','NEXUS','FLUX','VORTEX','ZENITH'],
  animals:['TIGER','EAGLE','WHALE','PANDA','COBRA','ZEBRA','HIPPO','OTTER','LEMUR','BISON','GECKO','TAPIR'],
  tech:['PIXEL','CLOUD','CACHE','PROXY','TOKEN','ARRAY','QUERY','STACK','QUEUE','CLONE','DEBUG','PATCH'],
  food:['MANGO','PIZZA','SUSHI','TACOS','PASTA','DONUT','BAGEL','WAFFLE','CREPE','RAMEN','PESTO','SALSA']
}
const phase=ref('intro'), cat=ref('mixed'), word=ref(''), scrambled=ref(''), answer=ref('')
const wsScore=ref(0), wsStreak=ref(0), wsTime=ref(30), feedback=ref({text:'',ok:true})
let timerInt=null

const doScramble=(w)=>{ let a=w.split(''); do{a.sort(()=>Math.random()-.5)}while(a.join('')===w&&w.length>1); return a.join('') }

const wsNextWord=()=>{
  const pool=WORDS[cat.value]; const w=pool[Math.floor(Math.random()*pool.length)]
  word.value=w; scrambled.value=doScramble(w); answer.value=''; feedback.value={text:'',ok:true}
}
const wsStart=()=>{
  wsScore.value=0; wsStreak.value=0; wsTime.value=30; phase.value='playing'; wsNextWord()
  clearInterval(timerInt); timerInt=setInterval(()=>{
    wsTime.value--
    if(wsTime.value<=0){
      clearInterval(timerInt)
      emit('gameOver', wsScore.value)   // ← emit score
      phase.value='over'
    }
  },1000)
}
const wsSubmit=()=>{
  if(answer.value.trim().toUpperCase()===word.value){
    wsScore.value+=10+Math.floor(wsTime.value/3); wsStreak.value++; wsTime.value=Math.min(30,wsTime.value+5)
    feedback.value={text:'✓ CORRECT! +TIME',ok:true}; setTimeout(wsNextWord,600)
  }else{ wsStreak.value=0; feedback.value={text:'✗ TRY AGAIN',ok:false} }
}
const wsSkip=()=>{ wsStreak.value=0; wsNextWord() }
onUnmounted(()=>clearInterval(timerInt))
</script>