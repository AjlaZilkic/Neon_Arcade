<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav><button class="back-btn" style="color:#ff3300" @click="$emit('back')">← ARCADE</button><span class="nav-title">FLAME & FLOW</span></nav>
    <div class="elem-hud">
      <div style="color:#ff5500">🔥 FLAME <span>{{fGems}}</span>/5</div>
      <div class="elem-level-label">LEVEL {{levelNum}}</div>
      <div style="color:#4488ff">💧 FLOW <span>{{wGems}}</span>/5</div>
    </div>
    <div style="display:flex;justify-content:center;padding:0 0 1rem;">
      <canvas ref="cv" width="600" height="400" style="border:1px solid #ff330022;display:block;max-width:min(600px,100vw);"></canvas>
    </div>
    <div v-if="phase!=='playing'" class="overlay">
      <h2 style="background:linear-gradient(90deg,#ff5500,#4488ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
        {{phase==='intro'?'FLAME & FLOW':phase==='fail'?'MISSION FAILED':phase==='clear'?'LEVEL CLEAR!':'YOU WIN! 🏆'}}
      </h2>
      <template v-if="phase==='intro'">
        <p>2-PLAYER CO-OP PUZZLE PLATFORMER<br>COLLECT YOUR OWN GEMS · REACH THE DOORS!</p>
        <div class="players-info">
          <div class="player-card fire-card"><h3>🔥 FLAME</h3><p>W — JUMP<br>A — LEFT<br>D — RIGHT</p></div>
          <div class="player-card water-card"><h3>💧 FLOW</h3><p>↑ — JUMP<br>← — LEFT<br>→ — RIGHT</p></div>
        </div>
        <p style="color:#664422;font-size:.65rem;">⚠ FLAME HURT BY WATER · FLOW HURT BY FIRE</p>
      </template>
      <p v-if="phase==='fail'">{{failMsg}}</p>
      <p v-if="phase==='clear'">GREAT TEAMWORK!</p>
      <p v-if="phase==='win'">ALL LEVELS COMPLETE!</p>
      <button class="btn" style="border-color:#ff3300;color:#ff3300" @click="handleBtn">
        {{phase==='intro'?'▶ START GAME':phase==='clear'?'▶ NEXT LEVEL':phase==='win'?'▶ PLAY AGAIN':'↺ RETRY'}}
      </button>
      <button v-if="phase!=='clear'" class="btn" style="border-color:var(--dim);color:var(--dim);margin-top:.3rem" @click="$emit('back')">← ARCADE</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
defineEmits(['back'])

const cv = ref(null)
const fGems = ref(0), wGems = ref(0), levelNum = ref(1)
const phase = ref('intro'), failMsg = ref('')

const EW = 600, EH = 400
const E_LEVELS = [
  {
    platforms:  [[0,370,600,30],[50,280,120,15],[200,220,100,15],[380,260,120,15],[480,180,120,15],[150,150,100,15],[300,300,80,15]],
    firePits:   [[240,370,60,30]],
    waterPools: [[400,370,80,30]],
    fireGems:   [[80,255],[230,195],[500,155],[170,125],[320,275]],
    waterGems:  [[410,235],[500,155],[160,125],[60,255],[330,275]],
    fireDoor:   [20,330,30,40],
    waterDoor:  [550,330,30,40],
    fireStart:  [80,300],
    waterStart: [490,300]
  },
  {
    platforms:  [[0,370,600,30],[0,280,80,15],[100,200,120,15],[280,240,80,15],[380,160,100,15],[490,220,110,15],[200,120,120,15],[330,80,80,15]],
    firePits:   [[180,370,60,30],[420,370,60,30]],
    waterPools: [[300,370,60,30]],
    fireGems:   [[30,255],[140,175],[290,215],[420,135],[230,95]],
    waterGems:  [[50,255],[150,175],[300,215],[500,195],[340,55]],
    fireDoor:   [20,330,30,40],
    waterDoor:  [550,330,30,40],
    fireStart:  [30,320],
    waterStart: [550,320]
  }
]


let eLv, eFire, eWater, eGems
let eKeys = {}, eLevel = 0, eFG = 0, eWG = 0
let running = false, raf = null


class EP {
  constructor(x, y, col, glow) {
    this.x=x; this.y=y; this.w=22; this.h=28
    this.vx=0; this.vy=0; this.onGround=false
    this.col=col; this.glow=glow; this.dead=false; this.anim=0
  }
  update(l, r, j, plats) {
    if (this.dead) return
    this.vx = 0
    if (eKeys[l]) this.vx = -3.5
    if (eKeys[r]) this.vx =  3.5
    if (eKeys[j] && this.onGround) { this.vy = -10; this.onGround = false }
    this.vy = Math.min(this.vy + 0.5, 12)
    this.x += this.vx
    this.y += this.vy
    this.onGround = false
    plats.forEach(([px,py,pw,ph]) => {
      if (this.x+this.w>px && this.x<px+pw && this.y+this.h>py && this.y+this.h<py+ph+this.vy+2 && this.vy>=0) {
        this.y=py-this.h; this.vy=0; this.onGround=true
      }
      if (this.x+this.w>px && this.x<px+pw && this.y>py && this.y<py+ph) {
        if (this.vx>0) this.x=px-this.w
        else if (this.vx<0) this.x=px+pw
      }
    })
    this.x = Math.max(0, Math.min(EW - this.w, this.x))
    if (this.y > EH) this.dead = true
    this.anim++
  }
  draw(ctx) {
    if (this.dead) return
    const { x, y, w, h } = this
    ctx.shadowBlur=12; ctx.shadowColor=this.glow; ctx.fillStyle=this.col
    ctx.beginPath()
    if (ctx.roundRect) ctx.roundRect(x, y+6, w, h-6, 4)
    else ctx.rect(x, y+6, w, h-6)
    ctx.fill()
    ctx.beginPath(); ctx.arc(x+w/2, y+7, 9, 0, Math.PI*2); ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle='#fff'
    ctx.beginPath(); ctx.arc(x+w/2-3, y+5, 2.5, 0, Math.PI*2); ctx.fill()
    ctx.beginPath(); ctx.arc(x+w/2+3, y+5, 2.5, 0, Math.PI*2); ctx.fill()
    ctx.fillStyle='#000'
    ctx.beginPath(); ctx.arc(x+w/2-2.5, y+5, 1.2, 0, Math.PI*2); ctx.fill()
    ctx.beginPath(); ctx.arc(x+w/2+3.5, y+5, 1.2, 0, Math.PI*2); ctx.fill()
    ctx.fillStyle = this.col
    const lo = Math.sin(this.anim * 0.3) * 3
    ctx.fillRect(x+3,   y+h-8, 7, 8+lo)
    ctx.fillRect(x+w-10, y+h-8, 7, 8-lo)
  }
}


const loadLevel = (idx) => {
  eLv = E_LEVELS[idx]; eLevel = idx; levelNum.value = idx + 1
  eFire  = new EP(eLv.fireStart[0],  eLv.fireStart[1],  '#ff5500', '#ff5500')
  eWater = new EP(eLv.waterStart[0], eLv.waterStart[1], '#4488ff', '#4488ff')
  eGems = {
    fire:  eLv.fireGems.map( ([x,y]) => ({x, y, c:false}) ),
    water: eLv.waterGems.map(([x,y]) => ({x, y, c:false}) )
  }
  eFG=0; eWG=0; fGems.value=0; wGems.value=0
}

const drawScene = () => {
  const c = cv.value; if (!c) return
  const ctx = c.getContext('2d')
  ctx.fillStyle='#08100c'; ctx.fillRect(0,0,EW,EH)
  ctx.strokeStyle='rgba(0,100,40,.04)'; ctx.lineWidth=1
  for (let i=0;i<EW;i+=40){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,EH);ctx.stroke()}
  for (let i=0;i<EH;i+=40){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(EW,i);ctx.stroke()}

  eLv.firePits.forEach(([x,y,w,h])=>{ctx.shadowBlur=8;ctx.shadowColor='#ff3300';ctx.fillStyle='#ff3300aa';ctx.fillRect(x,y,w,h);ctx.shadowBlur=0})
  eLv.waterPools.forEach(([x,y,w,h])=>{ctx.shadowBlur=8;ctx.shadowColor='#0044ff';ctx.fillStyle='#0044ffaa';ctx.fillRect(x,y,w,h);ctx.shadowBlur=0})
  eLv.platforms.forEach(([x,y,w,h])=>{ctx.fillStyle='#1a2a18';ctx.fillRect(x,y,w,h);ctx.fillStyle='#2a4a22';ctx.fillRect(x,y,w,4)})

  ;[[eLv.fireDoor,'#ff5500',eFG],[eLv.waterDoor,'#4488ff',eWG]].forEach(([door,col,cnt])=>{
    const [dx,dy,dw,dh]=door, open=cnt>=eLv.fireGems.length
    ctx.fillStyle=open?col+'33':'#1e2a38'; ctx.fillRect(dx,dy,dw,dh)
    ctx.strokeStyle=open?col:'#1e2a38'; ctx.lineWidth=2; ctx.strokeRect(dx,dy,dw,dh)
    if(open){ctx.shadowBlur=12;ctx.shadowColor=col;ctx.strokeRect(dx,dy,dw,dh);ctx.shadowBlur=0}
    ctx.fillStyle=open?col:'#4a6278'
    ctx.font='14px Orbitron,sans-serif'; ctx.textAlign='center'
    ctx.fillText(open?'⬛':'🔒', dx+dw/2, dy+dh/2+5)
  })

  eGems.fire.forEach(g=>{
    if(g.c)return
    ctx.shadowBlur=10;ctx.shadowColor='#ff5500';ctx.fillStyle='#ff5500'
    ctx.beginPath();ctx.moveTo(g.x,g.y-8);ctx.lineTo(g.x+6,g.y);ctx.lineTo(g.x,g.y+8);ctx.lineTo(g.x-6,g.y);ctx.closePath();ctx.fill();ctx.shadowBlur=0
  })
  eGems.water.forEach(g=>{
    if(g.c)return
    ctx.shadowBlur=10;ctx.shadowColor='#4488ff';ctx.fillStyle='#4488ff'
    ctx.beginPath();ctx.moveTo(g.x,g.y-8);ctx.lineTo(g.x+6,g.y);ctx.lineTo(g.x,g.y+8);ctx.lineTo(g.x-6,g.y);ctx.closePath();ctx.fill();ctx.shadowBlur=0
  })

  eFire.draw(ctx); eWater.draw(ctx)
  if(!eFire.dead){ ctx.fillStyle='#ff5500';ctx.font='9px Share Tech Mono,monospace';ctx.textAlign='center';ctx.fillText('FLAME',eFire.x+11,eFire.y-4) }
  if(!eWater.dead){ ctx.fillStyle='#4488ff';ctx.font='9px Share Tech Mono,monospace';ctx.textAlign='center';ctx.fillText('FLOW',eWater.x+11,eWater.y-4) }
}


const gameLoop = () => {
  if (!running) return

  eFire.update('KeyA','KeyD','KeyW', eLv.platforms)
  eWater.update('ArrowLeft','ArrowRight','ArrowUp', eLv.platforms)

  // hazards
  eLv.waterPools.forEach(([hx,hy,hw,hh])=>{ if(eFire.x+eFire.w>hx&&eFire.x<hx+hw&&eFire.y+eFire.h>hy&&eFire.y<hy+hh) eFire.dead=true })
  eLv.firePits.forEach( ([hx,hy,hw,hh])=>{ if(eWater.x+eWater.w>hx&&eWater.x<hx+hw&&eWater.y+eWater.h>hy&&eWater.y<hy+hh) eWater.dead=true })

  // gems
  eGems.fire.forEach(g=>{ if(!g.c&&eFire.x+eFire.w>g.x-8&&eFire.x<g.x+8&&eFire.y+eFire.h>g.y-8&&eFire.y<g.y+8){ g.c=true; eFG++; fGems.value=eFG } })
  eGems.water.forEach(g=>{ if(!g.c&&eWater.x+eWater.w>g.x-8&&eWater.x<g.x+8&&eWater.y+eWater.h>g.y-8&&eWater.y<g.y+8){ g.c=true; eWG++; wGems.value=eWG } })

  drawScene()

  // door checks
  const total = eLv.fireGems.length
  const [fdx,fdy,fdw,fdh] = eLv.fireDoor
  const [wdx,wdy,wdw,wdh] = eLv.waterDoor
  const fAt = eFG>=total && eFire.x+eFire.w>fdx  && eFire.x<fdx+fdw  && eFire.y+eFire.h>fdy  && eFire.y<fdy+fdh
  const wAt = eWG>=total && eWater.x+eWater.w>wdx && eWater.x<wdx+wdw && eWater.y+eWater.h>wdy && eWater.y<wdy+wdh

  if (eFire.dead || eWater.dead) {
    running = false; cancelAnimationFrame(raf)
    failMsg.value = eFire.dead ? 'FLAME FELL!' : 'FLOW FELL!'
    phase.value = 'fail'
    return
  }
  if (fAt && wAt) {
    running = false; cancelAnimationFrame(raf)
    phase.value = eLevel < E_LEVELS.length - 1 ? 'clear' : 'win'
    return
  }

  raf = requestAnimationFrame(gameLoop)
}


const startGame   = () => { loadLevel(0);        running=true; phase.value='playing'; raf=requestAnimationFrame(gameLoop) }
const retryLevel  = () => { loadLevel(eLevel);   running=true; phase.value='playing'; raf=requestAnimationFrame(gameLoop) }
const nextLevel   = () => { loadLevel(eLevel+1); running=true; phase.value='playing'; raf=requestAnimationFrame(gameLoop) }
const restartGame = () => { eLevel=0; loadLevel(0); running=true; phase.value='playing'; raf=requestAnimationFrame(gameLoop) }

const handleBtn = () => {
  if (phase.value==='intro')  startGame()
  else if (phase.value==='clear') nextLevel()
  else if (phase.value==='win')   restartGame()
  else retryLevel()
}

const kd = (e) => {
  eKeys[e.code] = true
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault()
}
const ku = (e) => { eKeys[e.code] = false }

onMounted(()  => { window.addEventListener('keydown', kd); window.addEventListener('keyup', ku) })
onUnmounted(() => {
  running = false
  if (raf) cancelAnimationFrame(raf)
  window.removeEventListener('keydown', kd)
  window.removeEventListener('keyup', ku)
})
</script>