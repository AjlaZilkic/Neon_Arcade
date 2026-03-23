<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav><button class="back-btn" style="color:#ff88cc" @click="$emit('back')">← ARCADE</button><span class="nav-title">SLIDING PUZZLE</span></nav>
    <div class="puzzle-wrap">
      <div class="puzzle-hud">
        <div>MOVES <span>{{moves}}</span></div>
        <div>TIME <span>{{timerStr}}</span></div>
        <div>BEST <span>{{best||'—'}}</span></div>
      </div>
      <div class="pz-diff">
        <button class="pz-diff-btn" :class="{active:size===3}" @click="size=3">3×3</button>
        <button class="pz-diff-btn" :class="{active:size===4}" @click="size=4">4×4</button>
        <button class="pz-diff-btn" :class="{active:size===5}" @click="size=5">5×5</button>
      </div>
      <div id="puzzle-board" :style="{gridTemplateColumns:`repeat(${size},1fr)`,display:'grid',gap:'4px',background:'#ff88cc22',border:'2px solid #ff88cc44',padding:'4px',width:boardPx+'px'}">
        <div v-for="(v,i) in board" :key="i" class="pz-tile"
          :class="{'pz-empty':v===0,'pz-correct':v===i+1&&v!==0}"
          :style="{height:tilePx+'px',fontSize:fs+'rem',color:v===0?'transparent':'#ff88cc'}"
          @click="pzClick(i)">{{v===0?'':v}}</div>
      </div>
      <button class="pz-diff-btn" style="margin-top:.5rem" @click="pzShuffle">↺ SHUFFLE</button>
    </div>
    <div v-if="phase!=='playing'" class="overlay">
      <h2 style="color:#ff88cc">{{phase==='intro'?'SLIDING PUZZLE':'SOLVED! 🏆'}}</h2>
      <p v-if="phase==='win'">MOVES: {{moves}} · TIME: {{timerStr}}</p>
      <p v-else>SLIDE TILES INTO ORDER<br>FEWEST MOVES WINS!</p>
      <div class="pz-diff">
        <button class="pz-diff-btn" :class="{active:size===3}" @click="size=3">3×3 EASY</button>
        <button class="pz-diff-btn" :class="{active:size===4}" @click="size=4">4×4 MEDIUM</button>
        <button class="pz-diff-btn" :class="{active:size===5}" @click="size=5">5×5 HARD</button>
      </div>
      <button class="btn" style="border-color:#ff88cc;color:#ff88cc" @click="pzStart">▶ {{phase==='intro'?'START GAME':'PLAY AGAIN'}}</button>
      <button class="btn" style="border-color:var(--dim);color:var(--dim);margin-top:.3rem" @click="$emit('back')">← ARCADE</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
defineEmits(['back'])

const size=ref(3), board=ref([]), moves=ref(0), timerSec=ref(0), phase=ref('intro'), best=ref(null)
let timerInt=null, running=false

const boardPx=computed(()=>Math.min(320,Math.floor(window.innerWidth*0.96)))
const tilePx=computed(()=>Math.floor(boardPx.value/size.value-6))
const fs=computed(()=>size.value===3?1.4:size.value===4?1.1:0.85)
const timerStr=computed(()=>{const m=Math.floor(timerSec.value/60),s=timerSec.value%60;return`${m}:${s.toString().padStart(2,'0')}`})

const pzShuffle=()=>{
  const n=size.value*size.value
  const arr=Array.from({length:n},(_,i)=>i)
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
  // ensure solvable
  let inv=0;for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++)if(arr[i]&&arr[j]&&arr[i]>arr[j])inv++
  const blankRow=Math.floor(arr.indexOf(0)/size.value)
  const solvable=size.value%2===1?inv%2===0:(inv+size.value-1-blankRow)%2===0
  if(!solvable){[arr[0],arr[1]]=[arr[1],arr[0]]}
  board.value=arr
}
const pzStart=()=>{moves.value=0;timerSec.value=0;running=true;phase.value='playing';pzShuffle();clearInterval(timerInt);timerInt=setInterval(()=>timerSec.value++,1000)}
const pzClick=(idx)=>{
  if(!running)return
  const blank=board.value.indexOf(0)
  const row=Math.floor(idx/size.value),col=idx%size.value,bRow=Math.floor(blank/size.value),bCol=blank%size.value
  if(Math.abs(row-bRow)+Math.abs(col-bCol)!==1)return
  const nb=[...board.value];[nb[idx],nb[blank]]=[nb[blank],nb[idx]];board.value=nb;moves.value++
  if(nb.every((v,i)=>v===i+1||(i===nb.length-1&&v===0))){
    running=false;clearInterval(timerInt)
    if(!best.value||moves.value<best.value)best.value=moves.value
    phase.value='win'
  }
}
onUnmounted(()=>clearInterval(timerInt))
</script>
