<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav><button class="back-btn" style="color:#ff8800" @click="$emit('back')">← ARCADE</button><span class="nav-title">FIND THE DIFFERENCE</span></nav>
    <div class="ftd-wrap">
      <div class="ftd-hud">
        <div>FOUND <span>{{foundCount}}</span>/<span>{{SCENE.diffs.length}}</span></div>
        <div>TIME <span>{{timerStr}}</span></div>
        <div>SCORE <span>{{score}}</span></div>
      </div>
      <div class="ftd-images">
        <div class="ftd-canvas-wrap">
          <div class="ftd-label">IMAGE A</div>
          <canvas ref="cvA" width="300" height="240" @click="handleClick($event,false)"></canvas>
        </div>
        <div class="ftd-canvas-wrap">
          <div class="ftd-label">IMAGE B</div>
          <canvas ref="cvB" width="300" height="240" @click="handleClick($event,true)"></canvas>
        </div>
      </div>
      <div style="font-size:.7rem;letter-spacing:.2em;color:var(--dim);text-align:center;">{{statusMsg}}</div>
    </div>
    <div v-if="phase!=='playing'" class="overlay">
      <h2 style="color:#ff8800">{{phase==='intro'?'FIND THE DIFFERENCE':'ALL FOUND! 🏆'}}</h2>
      <p v-if="phase==='win'">TIME: {{timerStr}} · SCORE: {{score}}</p>
      <p v-else>SPOT ALL DIFFERENCES BETWEEN<br>THE TWO IMAGES! CLICK TO MARK THEM.</p>
      <button class="btn" style="border-color:#ff8800;color:#ff8800" @click="ftdStart">▶ {{phase==='intro'?'START GAME':'PLAY AGAIN'}}</button>
      <button class="btn" style="border-color:var(--dim);color:var(--dim);margin-top:.3rem" @click="$emit('back')">← ARCADE</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
defineEmits(['back'])

const SCENE={
  shapes:[
    {type:'rect',x:30,y:30,w:60,h:40,fill:'#ff4444'},{type:'circle',x:160,y:80,r:35,fill:'#44aaff'},
    {type:'rect',x:220,y:40,w:50,h:70,fill:'#44ff88'},{type:'circle',x:80,y:160,r:25,fill:'#ffaa44'},
    {type:'rect',x:150,y:150,w:80,h:30,fill:'#aa44ff'},{type:'circle',x:250,y:170,r:20,fill:'#ff44aa'},
    {type:'rect',x:30,y:190,w:40,h:40,fill:'#44ffff'},{type:'circle',x:200,y:220,r:15,fill:'#ffff44'},
  ],
  diffs:[0,2,4,6,7],
  changes:[{fill:'#4444ff'},{fill:'#ff8800'},{fill:'#ff0000'},{fill:'#ff8800'},{fill:'#00ffff'}]
}

const cvA=ref(null), cvB=ref(null)
const found=ref([]), score=ref(0), timerSec=ref(0), phase=ref('intro'), statusMsg=ref('CLICK ON DIFFERENCES IN EITHER IMAGE')
let timerInt=null

const foundCount=computed(()=>found.value.length)
const timerStr=computed(()=>{const m=Math.floor(timerSec.value/60),s=timerSec.value%60;return`${m}:${s.toString().padStart(2,'0')}`})

const getDiffCoords=()=>SCENE.diffs.map(i=>{const s=SCENE.shapes[i];return{x:s.type==='rect'?s.x+s.w/2:s.x,y:s.type==='rect'?s.y+s.h/2:s.y}})

const drawScene=(ctx,applyDiff,fnd=[])=>{
  ctx.fillStyle='#0d1117';ctx.fillRect(0,0,300,240)
  ctx.strokeStyle='#1e2a3833';ctx.lineWidth=1
  for(let x=0;x<300;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,240);ctx.stroke()}
  for(let y=0;y<240;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(300,y);ctx.stroke()}
  SCENE.shapes.forEach((s,i)=>{
    let fill=s.fill;if(applyDiff){const di=SCENE.diffs.indexOf(i);if(di!==-1)fill=SCENE.changes[di].fill}
    ctx.shadowBlur=8;ctx.shadowColor=fill;ctx.fillStyle=fill
    if(s.type==='rect')ctx.fillRect(s.x,s.y,s.w,s.h)
    else{ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()}
    ctx.shadowBlur=0
  })
  fnd.forEach(fi=>{
    const si=SCENE.diffs[fi],sh=SCENE.shapes[si]
    const cx=sh.type==='rect'?sh.x+sh.w/2:sh.x,cy=sh.type==='rect'?sh.y+sh.h/2:sh.y
    ctx.strokeStyle='#ff8800';ctx.lineWidth=2.5;ctx.shadowBlur=8;ctx.shadowColor='#ff8800'
    ctx.strokeRect(cx-28,cy-28,56,56);ctx.shadowBlur=0
  })
}

const redraw=()=>{
  if(cvA.value)drawScene(cvA.value.getContext('2d'),false,found.value)
  if(cvB.value)drawScene(cvB.value.getContext('2d'),true,found.value)
}

const ftdStart=()=>{
  found.value=[];score.value=0;timerSec.value=0;phase.value='playing'
  statusMsg.value='CLICK ON DIFFERENCES IN EITHER IMAGE'
  clearInterval(timerInt);timerInt=setInterval(()=>timerSec.value++,1000)
  setTimeout(redraw,50)
}

const handleClick=(e,isB)=>{
  if(phase.value!=='playing')return
  const rect=e.target.getBoundingClientRect()
  const x=e.clientX-rect.left,y=e.clientY-rect.top
  const coords=getDiffCoords()
  for(let i=0;i<coords.length;i++){
    if(found.value.includes(i))continue
    if(Math.abs(x-coords[i].x)<30&&Math.abs(y-coords[i].y)<30){
      found.value=[...found.value,i];score.value+=100
      statusMsg.value=`FOUND ${found.value.length}/${SCENE.diffs.length}!`
      redraw()
      if(found.value.length===SCENE.diffs.length){clearInterval(timerInt);phase.value='win'}
      return
    }
  }
  statusMsg.value='NOT QUITE... KEEP LOOKING!'
  setTimeout(()=>statusMsg.value='CLICK ON DIFFERENCES IN EITHER IMAGE',800)
}
onUnmounted(()=>clearInterval(timerInt))
</script>
