<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav><button class="back-btn" style="color:#aaff44" @click="$emit('back')">← ARCADE</button><span class="nav-title">MAZE RUNNER</span></nav>
    <div class="maze-wrap">
      <div class="maze-hud">
        <div>TIME <span>{{timerStr}}</span></div>
        <div>BEST <span>{{best||'—'}}</span></div>
        <div>{{lvLabel}}</div>
      </div>
      <div class="maze-diff">
        <button class="maze-diff-btn" :class="{active:mzSize===11}" @click="mzSize=11">SMALL</button>
        <button class="maze-diff-btn" :class="{active:mzSize===17}" @click="mzSize=17">MEDIUM</button>
        <button class="maze-diff-btn" :class="{active:mzSize===25}" @click="mzSize=25">LARGE</button>
      </div>
      <canvas ref="cv" style="border:1px solid #aaff4433;display:block;"></canvas>
      <div class="maze-mobile">
        <div class="mc-row"><div class="mc-btn" style="color:#aaff44" @click="mzMove(0,-1)">▲</div></div>
        <div class="mc-row">
          <div class="mc-btn" style="color:#aaff44" @click="mzMove(-1,0)">◀</div>
          <div class="mc-btn" style="color:#aaff44" @click="mzMove(0,1)">▼</div>
          <div class="mc-btn" style="color:#aaff44" @click="mzMove(1,0)">▶</div>
        </div>
      </div>
    </div>
    <div v-if="phase!=='playing'" class="overlay">
      <h2 style="color:#aaff44">{{phase==='intro'?'MAZE RUNNER':'ESCAPED! 🏆'}}</h2>
      <p v-if="phase==='win'">TIME: {{timerStr}}</p>
      <p v-else>NAVIGATE FROM START TO EXIT<br>USE ARROW KEYS OR WASD!</p>
      <div class="maze-diff">
        <button class="maze-diff-btn" :class="{active:mzSize===11}" @click="mzSize=11">SMALL</button>
        <button class="maze-diff-btn" :class="{active:mzSize===17}" @click="mzSize=17">MEDIUM</button>
        <button class="maze-diff-btn" :class="{active:mzSize===25}" @click="mzSize=25">LARGE</button>
      </div>
      <button class="btn" style="border-color:#aaff44;color:#aaff44" @click="mzStart">▶ {{phase==='intro'?'START GAME':'PLAY AGAIN'}}</button>
      <button class="btn" style="border-color:var(--dim);color:var(--dim);margin-top:.3rem" @click="$emit('back')">← ARCADE</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
const emit = defineEmits(['back', 'gameOver'])

const cv=ref(null), mzSize=ref(11), timerSec=ref(0), phase=ref('intro'), best=ref(null)
const lvLabel=ref('LEVEL 1')
let grid=null, player={x:1,y:1}, timerInt=null, running=false

const timerStr=computed(()=>{const m=Math.floor(timerSec.value/60),s=timerSec.value%60;return`${m}:${s.toString().padStart(2,'0')}`})

const mzGenMaze=(size)=>{
  const g=Array.from({length:size},()=>Array(size).fill(1))
  const carve=(x,y)=>{[[0,-2],[2,0],[0,2],[-2,0]].sort(()=>Math.random()-.5).forEach(([dx,dy])=>{const nx=x+dx,ny=y+dy;if(nx>0&&ny>0&&nx<size-1&&ny<size-1&&g[ny][nx]===1){g[y+dy/2][x+dx/2]=0;g[ny][nx]=0;carve(nx,ny)}})}
  g[1][1]=0;carve(1,1);g[size-2][size-2]=0;return g
}

const mzDraw=()=>{
  const c=cv.value;if(!c||!grid)return
  const sz=grid.length,cs=Math.floor(440/sz)
  c.width=cs*sz;c.height=cs*sz
  const ctx=c.getContext('2d')
  ctx.fillStyle='#080b10';ctx.fillRect(0,0,c.width,c.height)
  for(let y=0;y<sz;y++)for(let x=0;x<sz;x++){ctx.fillStyle=grid[y][x]===1?'#0d1f0d':'#080b10';ctx.fillRect(x*cs,y*cs,cs,cs)}
  ctx.shadowBlur=12;ctx.shadowColor='#aaff44';ctx.fillStyle='#aaff4422';ctx.fillRect((sz-2)*cs,(sz-2)*cs,cs,cs)
  ctx.fillStyle='#aaff44';ctx.font=`${cs*.7}px sans-serif`;ctx.textAlign='center';ctx.fillText('🏁',(sz-2)*cs+cs/2,(sz-2)*cs+cs*.8);ctx.shadowBlur=0
  ctx.fillStyle='#44ff8822';ctx.fillRect(cs,cs,cs,cs)
  ctx.shadowBlur=14;ctx.shadowColor='#aaff44';ctx.fillStyle='#aaff44'
  ctx.beginPath();ctx.arc(player.x*cs+cs/2,player.y*cs+cs/2,cs/2-2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0
}

const mzStart=()=>{
  grid=mzGenMaze(mzSize.value);player={x:1,y:1};timerSec.value=0;running=true;phase.value='playing'
  lvLabel.value='LEVEL 1'
  clearInterval(timerInt);timerInt=setInterval(()=>timerSec.value++,1000)
  setTimeout(mzDraw,50)
}

const mzMove=(dx,dy)=>{
  if(!running||!grid)return
  const nx=player.x+dx,ny=player.y+dy,sz=grid.length
  if(ny<0||ny>=sz||nx<0||nx>=sz||grid[ny][nx]===1)return
  player={x:nx,y:ny};mzDraw()
  if(nx===sz-2&&ny===sz-2){
    running=false;clearInterval(timerInt)
    if(!best.value||timerSec.value<best.value)best.value=timerSec.value+'s'
    emit('gameOver', timerSec.value)   // ← emit time as score
    phase.value='win'
  }
}

const onKey=(e)=>{
  const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]}
  if(m[e.code]){e.preventDefault();mzMove(...m[e.code])}
}
onMounted(()=>window.addEventListener('keydown',onKey))
onUnmounted(()=>{clearInterval(timerInt);window.removeEventListener('keydown',onKey)})
</script>