<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav style="border-color:#00ff8822">
      <button class="back-btn" style="color:var(--green)" @click="$emit('back')">← ARCADE</button>
      <span class="nav-title">SNAKE</span>
    </nav>
    <div class="hud" style="color:var(--green)">
      <div>SCORE <span>{{score}}</span></div>
      <div>BEST <span>{{best}}</span></div>
      <div>LEVEL <span>{{level}}</span></div>
    </div>
    <div style="display:flex;flex-direction:column;align-items:center;padding:.5rem 1rem 1rem;">
      <canvas ref="cv" width="400" height="400" style="border:1px solid #00ff8844;"></canvas>
      <div class="mobile-controls">
        <div class="mc-row"><div class="mc-btn" style="color:var(--green)" @click="setDir(0,-1)">▲</div></div>
        <div class="mc-row">
          <div class="mc-btn" style="color:var(--green)" @click="setDir(-1,0)">◀</div>
          <div class="mc-btn" style="color:var(--green)" @click="setDir(0,1)">▼</div>
          <div class="mc-btn" style="color:var(--green)" @click="setDir(1,0)">▶</div>
        </div>
      </div>
    </div>
    <div v-if="phase!=='playing'" class="overlay">
      <h2 style="color:var(--green)">{{phase==='intro'?'SNAKE':'GAME OVER'}}</h2>
      <div v-if="phase==='over'" class="score-big">{{score}}</div>
      <p>{{phase==='intro'?'USE ARROW KEYS OR WASD\nTO CONTROL THE SNAKE':'BEST: '+best}}</p>
      <button class="btn" style="border-color:var(--green);color:var(--green)" @click="startGame">▶ {{phase==='intro'?'START GAME':'TRY AGAIN'}}</button>
      <button class="btn" style="border-color:var(--dim);color:var(--dim);margin-top:.3rem" @click="$emit('back')">← ARCADE</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
const emit = defineEmits(['back', 'gameOver'])

const cv = ref(null)
const score = ref(0), best = ref(0), level = ref(1), phase = ref('intro')
const SG = 20, SC = 20
let body=[], dir={x:1,y:0}, nextDir={x:1,y:0}, food={x:5,y:5}
let running=false, loopId=null, _score=0, _best=0, _level=1

const placeFood = () => { let p; do{p={x:Math.floor(Math.random()*SG),y:Math.floor(Math.random()*SG)}}while(body.some(s=>s.x===p.x&&s.y===p.y)); food=p }
const setDir = (x,y) => { nextDir={x,y} }

const draw = () => {
  const c=cv.value; if(!c)return; const ctx=c.getContext('2d')
  ctx.fillStyle='#080b10'; ctx.fillRect(0,0,400,400)
  ctx.fillStyle='#0d1a0d'
  for(let x=0;x<SG;x++) for(let y=0;y<SG;y++) ctx.fillRect(x*SC+SC/2-1,y*SC+SC/2-1,2,2)
  if(food){ctx.shadowBlur=15;ctx.shadowColor='#ff3300';ctx.fillStyle='#ff5500';ctx.beginPath();ctx.arc(food.x*SC+SC/2,food.y*SC+SC/2,SC/2-2,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
  body.forEach((s,i)=>{
    const a=1-(i/body.length)*0.5
    ctx.fillStyle=i===0?'#00ff88':`rgba(0,220,100,${a})`
    if(i===0){ctx.shadowBlur=12;ctx.shadowColor='#00ff88'}
    ctx.fillRect(s.x*SC+1,s.y*SC+1,SC-2,SC-2);ctx.shadowBlur=0
  })
  if(body.length){
    const h=body[0],ex=dir.x,ey=dir.y
    ctx.fillStyle='#000'
    ctx.beginPath();ctx.arc(h.x*SC+SC/2+ey*4+ex*2,h.y*SC+SC/2+ex*4+ey*2,2,0,Math.PI*2);ctx.fill()
    ctx.beginPath();ctx.arc(h.x*SC+SC/2-ey*4+ex*2,h.y*SC+SC/2-ex*4+ey*2,2,0,Math.PI*2);ctx.fill()
  }
}

const scheduleLoop = (ms) => {
  clearInterval(loopId)
  loopId = setInterval(() => {
    if(!running) return
    if(!(nextDir.x===-dir.x&&nextDir.y===-dir.y)) dir={...nextDir}
    const h={x:body[0].x+dir.x,y:body[0].y+dir.y}
    if(h.x<0||h.x>=SG||h.y<0||h.y>=SG||body.some(b=>b.x===h.x&&b.y===h.y)){
      running=false; clearInterval(loopId)
      phase.value='over'
      emit('gameOver', _score)   // ← emit score to App.vue
      return
    }
    body.unshift(h)
    if(h.x===food.x&&h.y===food.y){
      _score+=10*_level; if(_score>_best)_best=_score
      score.value=_score; best.value=_best
      placeFood()
      if(_score%100===0){ _level++; level.value=_level; scheduleLoop(Math.max(60,150-_level*15)); return }
    } else body.pop()
    draw()
  }, ms)
}

const startGame = () => {
  body=[{x:10,y:10},{x:9,y:10},{x:8,y:10}]; dir={x:1,y:0}; nextDir={x:1,y:0}
  _score=0; _level=1; score.value=0; level.value=1; running=true
  placeFood(); phase.value='playing'; scheduleLoop(150); draw()
}

const onKey = (e) => {
  const m={ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},KeyW:{x:0,y:-1},KeyS:{x:0,y:1},KeyA:{x:-1,y:0},KeyD:{x:1,y:0}}
  if(m[e.code]){e.preventDefault();setDir(m[e.code].x,m[e.code].y)}
}
onMounted(()=>{ draw(); window.addEventListener('keydown',onKey) })
onUnmounted(()=>{ clearInterval(loopId); window.removeEventListener('keydown',onKey) })
</script>