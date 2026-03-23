<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav><button class="back-btn" style="color:var(--pink)" @click="$emit('back')">← ARCADE</button><span class="nav-title">MEMORY MATCH</span></nav>
    <div class="hud" style="color:var(--pink);justify-content:center;">
      <div>MOVES <span>{{moves}}</span></div>
      <div>MATCHES <span>{{matched}}</span></div>
      <div>TIME <span>{{timerStr}}</span></div>
    </div>
    <div class="mem-grid" :style="{gridTemplateColumns:`repeat(${cols},1fr)`,maxWidth:`${cols*80+cols*10+20}px`}">
      <div v-for="(card,i) in cards" :key="i" class="card"
        :class="{flipped:flipped.includes(i)||matchedSet.has(card.emoji), matched:matchedSet.has(card.emoji)}"
        @click="flip(i)">
        <div class="card-inner">
          <div class="card-front">?</div>
          <div class="card-back">{{card.emoji}}</div>
        </div>
      </div>
    </div>
    <div v-if="phase!=='playing'" class="overlay">
      <h2 style="color:var(--pink)">{{phase==='intro'?'MEMORY MATCH':'YOU WIN! 🏆'}}</h2>
      <p v-if="phase==='win'">MOVES: {{moves}} · TIME: {{timerStr}}</p>
      <p v-else>FLIP CARDS TO FIND MATCHING PAIRS<br>REMEMBER THEIR POSITIONS!</p>
      <div class="diff-select">
        <button class="diff-btn" :class="{active:cols===4&&rows===4}" @click="cols=4;rows=4">EASY 4×4</button>
        <button class="diff-btn" :class="{active:cols===4&&rows===5}" @click="cols=4;rows=5">MED 4×5</button>
        <button class="diff-btn" :class="{active:cols===4&&rows===6}" @click="cols=4;rows=6">HARD 4×6</button>
      </div>
      <button class="btn" style="border-color:var(--pink);color:var(--pink)" @click="memStart">▶ {{phase==='intro'?'START GAME':'PLAY AGAIN'}}</button>
      <button class="btn" style="border-color:var(--dim);color:var(--dim);margin-top:.3rem" @click="$emit('back')">← ARCADE</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
defineEmits(['back'])

const MEM_EMOJIS=['🌟','💎','🔥','⚡','🎮','🚀','💜','🌙','🎯','🏆','👾','🔮']
const cols=ref(4), rows=ref(4), cards=ref([]), flipped=ref([]), matchedSet=ref(new Set())
const matched=ref(0), moves=ref(0), timerSec=ref(0), phase=ref('intro')
let timerInt=null, canFlip=true

const timerStr=computed(()=>{const m=Math.floor(timerSec.value/60),s=timerSec.value%60;return`${m}:${s.toString().padStart(2,'0')}`})

const memStart=()=>{
  const pairs=(cols.value*rows.value)/2
  const pool=MEM_EMOJIS.slice(0,pairs)
  cards.value=[...pool,...pool].map((e,i)=>({id:i,emoji:e})).sort(()=>Math.random()-.5)
  flipped.value=[];matchedSet.value=new Set();matched.value=0;moves.value=0;timerSec.value=0;canFlip=true
  phase.value='playing'
  clearInterval(timerInt);timerInt=setInterval(()=>timerSec.value++,1000)
}

const flip=(i)=>{
  if(!canFlip||flipped.value.includes(i)||matchedSet.value.has(cards.value[i].emoji))return
  flipped.value=[...flipped.value,i]
  if(flipped.value.length===2){
    canFlip=false;moves.value++
    const[a,b]=flipped.value
    if(cards.value[a].emoji===cards.value[b].emoji){
      matchedSet.value=new Set([...matchedSet.value,cards.value[a].emoji])
      matched.value=matchedSet.value.size;flipped.value=[];canFlip=true
      if(matchedSet.value.size===cols.value*rows.value/2){clearInterval(timerInt);setTimeout(()=>phase.value='win',400)}
    }else{
      setTimeout(()=>{flipped.value=[];canFlip=true},900)
    }
  }
}
onUnmounted(()=>clearInterval(timerInt))
</script>
