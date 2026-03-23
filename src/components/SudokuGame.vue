<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav><button class="back-btn" style="color:#00e5cc" @click="$emit('back')">← ARCADE</button><span class="nav-title">SUDOKU</span></nav>
    <div class="sudoku-wrap">
      <div class="sudoku-hud">
        <div>TIME <span>{{timerStr}}</span></div>
        <div>ERRORS <span>{{errors}}</span></div>
        <div>HINTS <span>{{hints}}</span></div>
      </div>
      <div id="sudoku-grid" v-if="puzzle">
        <div v-for="(cell,idx) in flatCells" :key="idx" class="sdk-cell"
          :class="[cell.cls]"
          @click="sdkSelect(Math.floor(idx/9),idx%9)">
          {{cell.val}}
        </div>
      </div>
      <div class="sudoku-numpad">
        <button v-for="n in 9" :key="n" class="sdk-num" @click="sdkInput(n)">{{n}}</button>
      </div>
      <div style="display:flex;gap:.8rem;flex-wrap:wrap;justify-content:center;">
        <button class="sdk-num" @click="sdkErase">⌫ ERASE</button>
        <button class="sdk-num" @click="sdkHint">💡 HINT</button>
        <button class="sdk-num" @click="sdkCheck">✓ CHECK</button>
      </div>
    </div>
    <div v-if="phase!=='playing'" class="overlay">
      <h2 style="color:#00e5cc">{{phase==='intro'?'SUDOKU':'SOLVED! 🏆'}}</h2>
      <p v-if="phase==='win'">TIME: {{timerStr}} · ERRORS: {{errors}}</p>
      <p v-else>FILL THE GRID SO EVERY ROW, COLUMN<br>AND 3×3 BOX HAS DIGITS 1–9</p>
      <div class="sdk-diff">
        <button class="sdk-diff-btn" :class="{active:diff==='easy'}" @click="diff='easy'">EASY</button>
        <button class="sdk-diff-btn" :class="{active:diff==='medium'}" @click="diff='medium'">MEDIUM</button>
        <button class="sdk-diff-btn" :class="{active:diff==='hard'}" @click="diff='hard'">HARD</button>
      </div>
      <button class="btn" style="border-color:#00e5cc;color:#00e5cc" @click="sdkStart">▶ {{phase==='intro'?'START GAME':'PLAY AGAIN'}}</button>
      <button class="btn" style="border-color:var(--dim);color:var(--dim);margin-top:.3rem" @click="$emit('back')">← ARCADE</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
defineEmits(['back'])

const phase=ref('intro'), diff=ref('easy'), puzzle=ref(null), solution=ref(null), given=ref(null)
const selected=ref(null), errors=ref(0), hints=ref(3), timerSec=ref(0)
let timerInt=null, checkFlash=false

const timerStr=computed(()=>{const m=Math.floor(timerSec.value/60),s=timerSec.value%60;return`${m}:${s.toString().padStart(2,'0')}`})

const flatCells=computed(()=>{
  if(!puzzle.value)return[]
  const cells=[]
  for(let r=0;r<9;r++)for(let c=0;c<9;c++){
    const v=puzzle.value[r][c]
    const isSel=selected.value&&selected.value[0]===r&&selected.value[1]===c
    const isHL=selected.value&&!isSel&&(selected.value[0]===r||selected.value[1]===c||(Math.floor(selected.value[0]/3)===Math.floor(r/3)&&Math.floor(selected.value[1]/3)===Math.floor(c/3)))
    const isGiven=given.value[r][c]
    let cls=[]
    if(isGiven)cls.push('given')
    else if(v)cls.push('user-input')
    if(isSel)cls.push('selected')
    else if(isHL)cls.push('highlight')
    if(c===2||c===5)cls.push('sdk-box-r')
    if(r===2||r===5)cls.push('sdk-box-b')
    if(checkFlash&&!isGiven&&v&&v!==solution.value[r][c])cls.push('error')
    if(checkFlash&&!isGiven&&v&&v===solution.value[r][c])cls.push('correct')
    cells.push({val:v||'',cls:cls.join(' ')})
  }
  return cells
})

const genSolution=()=>{
  const b=Array.from({length:9},()=>Array(9).fill(0))
  const valid=(b,r,c,n)=>{for(let i=0;i<9;i++)if(b[r][i]===n||b[i][c]===n)return false;const br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(b[br+i][bc+j]===n)return false;return true}
  const solve=(b)=>{for(let r=0;r<9;r++)for(let c=0;c<9;c++){if(b[r][c]===0){const nums=[1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5);for(const n of nums){if(valid(b,r,c,n)){b[r][c]=n;if(solve(b))return true;b[r][c]=0}}return false}}return true}
  solve(b);return b
}

const sdkStart=()=>{
  const sol=genSolution()
  const p=sol.map(r=>[...r])
  const rm=diff.value==='easy'?35:diff.value==='medium'?45:52
  let cnt=0;while(cnt<rm){const r=Math.floor(Math.random()*9),c=Math.floor(Math.random()*9);if(p[r][c]!==0){p[r][c]=0;cnt++}}
  solution.value=sol;puzzle.value=p;given.value=p.map(r=>r.map(v=>v!==0))
  errors.value=0;hints.value=3;timerSec.value=0;selected.value=null;phase.value='playing'
  clearInterval(timerInt);timerInt=setInterval(()=>timerSec.value++,1000)
}

const sdkSelect=(r,c)=>{selected.value=[r,c]}

const sdkInput=(n)=>{
  if(!selected.value||!puzzle.value)return
  const[r,c]=selected.value;if(given.value[r][c])return
  const np=puzzle.value.map(row=>[...row]);np[r][c]=n;puzzle.value=np
  if(solution.value[r][c]!==n)errors.value++
  if(np.every((row,ri)=>row.every((v,ci)=>v===solution.value[ri][ci]))){clearInterval(timerInt);setTimeout(()=>phase.value='win',300)}
}

const sdkErase=()=>{
  if(!selected.value||!puzzle.value)return
  const[r,c]=selected.value;if(!given.value[r][c]){const np=puzzle.value.map(row=>[...row]);np[r][c]=0;puzzle.value=np}
}

const sdkHint=()=>{
  if(hints.value<=0||!puzzle.value)return
  const emp=[];for(let r=0;r<9;r++)for(let c=0;c<9;c++)if(!given.value[r][c]&&puzzle.value[r][c]!==solution.value[r][c])emp.push([r,c])
  if(!emp.length)return
  const[r,c]=emp[Math.floor(Math.random()*emp.length)]
  const np=puzzle.value.map(row=>[...row]);np[r][c]=solution.value[r][c];puzzle.value=np;hints.value--;selected.value=[r,c]
}

const sdkCheck=()=>{
  checkFlash=true; puzzle.value=[...puzzle.value]
  setTimeout(()=>{checkFlash=false;puzzle.value=[...puzzle.value]},1200)
}

const onKey=(e)=>{
  if(phase.value!=='playing')return
  if(e.key>='1'&&e.key<='9')sdkInput(parseInt(e.key))
  if(e.code==='Delete'||e.code==='Backspace')sdkErase()
}
onMounted(()=>window.addEventListener('keydown',onKey))
onUnmounted(()=>{clearInterval(timerInt);window.removeEventListener('keydown',onKey)})
</script>
