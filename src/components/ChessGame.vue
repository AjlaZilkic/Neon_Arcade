<template>
  <div style="min-height:100vh;position:relative;z-index:1;">
    <nav><button class="back-btn" style="color:#ddaa44" @click="$emit('back')">← ARCADE</button><span class="nav-title">CHESS</span></nav>
    <div class="chess-wrap">
      <div id="ch-status" style="color:#ddaa44;font-family:'Orbitron',sans-serif;font-size:.75rem;letter-spacing:.15em;">{{chStatus}}</div>
      <div class="chess-captured" style="color:#fff;justify-content:center;">
        <span style="color:var(--dim);font-size:.6rem;letter-spacing:.2em;">CAP: </span>
        <span v-for="(p,i) in capW" :key="i">{{CH_PIECES['w'+p]}}</span>
      </div>
      <div id="chess-board">
        <div v-for="(p,idx) in flatBoard" :key="idx" class="ch-cell"
          :class="cellClass(Math.floor(idx/8),idx%8)"
          :style="{color:p?(p[0]==='w'?'#f0d9b5':'#1a1008'):''}"
          @click="chClick(Math.floor(idx/8),idx%8)">
          {{p?CH_PIECES[p]:''}}
        </div>
      </div>
      <div class="chess-captured" style="color:#888;justify-content:center;">
        <span style="color:var(--dim);font-size:.6rem;letter-spacing:.2em;">CAP: </span>
        <span v-for="(p,i) in capB" :key="i">{{CH_PIECES['b'+p]}}</span>
      </div>
      <div class="chess-mode-btns">
        <button class="chess-mode-btn" :class="{active:chMode==='ai'}" @click="chSetMode('ai')">VS AI</button>
        <button class="chess-mode-btn" :class="{active:chMode==='2p'}" @click="chSetMode('2p')">2 PLAYERS</button>
      </div>
      <button class="reset-btn" style="border-color:#ddaa4444;color:var(--dim)" @click="chNewGame">↺ NEW GAME</button>
    </div>
    <div v-if="phase!=='playing'" class="overlay">
      <h2 style="color:#ddaa44">CHESS</h2>
      <p>CLASSIC CHESS · CLICK TO SELECT & MOVE<br>AI PLAYS AS BLACK</p>
      <div class="chess-mode-btns">
        <button class="chess-mode-btn" :class="{active:chMode==='ai'}" @click="chMode='ai'">VS AI</button>
        <button class="chess-mode-btn" :class="{active:chMode==='2p'}" @click="chMode='2p'">2 PLAYERS</button>
      </div>
      <button class="btn" style="border-color:#ddaa44;color:#ddaa44" @click="chStart">▶ START GAME</button>
      <button class="btn" style="border-color:var(--dim);color:var(--dim);margin-top:.3rem" @click="$emit('back')">← ARCADE</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
defineEmits(['back'])

const CH_PIECES={wK:'♔',wQ:'♕',wR:'♖',wB:'♗',wN:'♘',wP:'♙',bK:'♚',bQ:'♛',bR:'♜',bB:'♝',bN:'♞',bP:'♟'}
const CH_INIT=[['bR','bN','bB','bQ','bK','bB','bN','bR'],['bP','bP','bP','bP','bP','bP','bP','bP'],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],['wP','wP','wP','wP','wP','wP','wP','wP'],['wR','wN','wB','wQ','wK','wB','wN','wR']]

const chMode=ref('ai'), board=ref(CH_INIT.map(r=>r.map(c=>c))), turn=ref('w')
const chSel=ref(null), chLegal=ref([]), chStatus=ref("WHITE'S TURN"), chLastMove=ref(null)
const capW=ref([]), capB=ref([]), over=ref(false), phase=ref('intro')

const flatBoard=computed(()=>board.value.flat())
const chCol=(p)=>p?p[0]:null

const chGetMoves=(brd,r,c,ck=true)=>{
  const p=brd[r][c];if(!p)return[]
  const pc=chCol(p),type=p[1];const moves=[]
  const add=(nr,nc)=>{if(nr<0||nr>7||nc<0||nc>7)return false;const t=brd[nr][nc];if(t&&chCol(t)===pc)return false;moves.push([nr,nc]);return !t}
  const slide=(dr,dc)=>{for(let i=1;i<8;i++){if(!add(r+dr*i,c+dc*i))break}}
  if(type==='P'){const dir=pc==='w'?-1:1,st=pc==='w'?6:1;if(!brd[r+dir]?.[c]){add(r+dir,c);if(r===st&&!brd[r+dir*2]?.[c])add(r+dir*2,c)}[[r+dir,c-1],[r+dir,c+1]].forEach(([nr,nc])=>{if(nr>=0&&nr<8&&nc>=0&&nc<8&&brd[nr][nc]&&chCol(brd[nr][nc])!==pc)moves.push([nr,nc])})}
  else if(type==='N')[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr,dc])=>add(r+dr,c+dc))
  else if(type==='B')[[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([dr,dc])=>slide(dr,dc))
  else if(type==='R')[[0,1],[0,-1],[1,0],[-1,0]].forEach(([dr,dc])=>slide(dr,dc))
  else if(type==='Q')[[-1,-1],[-1,1],[1,-1],[1,1],[0,1],[0,-1],[1,0],[-1,0]].forEach(([dr,dc])=>slide(dr,dc))
  else if(type==='K')[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(([dr,dc])=>add(r+dr,c+dc))
  if(!ck)return moves
  return moves.filter(([nr,nc])=>{const nb=brd.map(r=>[...r]);nb[nr][nc]=nb[r][c];nb[r][c]=null;return !chIsCheck(nb,pc)})
}

const chIsCheck=(brd,pc)=>{
  let kr=-1,kc=-1;for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(brd[r][c]===pc+'K'){kr=r;kc=c}
  if(kr<0)return true;const opp=pc==='w'?'b':'w'
  for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(brd[r][c]&&chCol(brd[r][c])===opp)if(chGetMoves(brd,r,c,false).some(([mr,mc])=>mr===kr&&mc===kc))return true
  return false
}
const chHasLegal=(brd,pc)=>{for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(brd[r][c]&&chCol(brd[r][c])===pc)if(chGetMoves(brd,r,c).length)return true;return false}

const cellClass=(r,c)=>{
  const isLight=(r+c)%2===0
  const p=board.value[r][c]
  return{
    light:isLight,dark:!isLight,
    selected:chSel.value&&chSel.value[0]===r&&chSel.value[1]===c,
    legal:chLegal.value.some(([mr,mc])=>mr===r&&mc===c),
    'last-move':chLastMove.value&&((chLastMove.value[0]===r&&chLastMove.value[1]===c)||(chLastMove.value[2]===r&&chLastMove.value[3]===c)),
    'in-check':p&&p[1]==='K'&&chIsCheck(board.value,chCol(p))&&chCol(p)===turn.value
  }
}

const chMove=(sr,sc,tr,tc)=>{
  const nb=board.value.map(r=>[...r])
  const p=nb[sr][sc],cap=nb[tr][tc]
  nb[tr][tc]=p;nb[sr][sc]=null
  if(p[1]==='P'&&(tr===0||tr===7))nb[tr][tc]=p[0]+'Q'
  if(cap){if(chCol(cap)==='w')capB.value=[...capB.value,cap[1]];else capW.value=[...capW.value,cap[1]]}
  board.value=nb;chSel.value=null;chLegal.value=[];chLastMove.value=[sr,sc,tr,tc]
  const next=turn.value==='w'?'b':'w';turn.value=next
  if(!chHasLegal(nb,next)){
    over.value=true
    const inChk=chIsCheck(nb,next)
    chStatus.value=inChk?`CHECKMATE — ${next==='w'?'BLACK':'WHITE'} WINS!`:'STALEMATE — DRAW!'
    return
  }
  if(chIsCheck(nb,next))chStatus.value=`${next==='w'?'WHITE':'BLACK'} IN CHECK!`
  else chStatus.value=`${next==='w'?'WHITE':'BLACK'}'S TURN`
}

const chClick=(r,c)=>{
  if(over.value||phase.value!=='playing')return
  if(chMode.value==='ai'&&turn.value==='b')return
  if(chSel.value){
    const[sr,sc]=chSel.value
    if(chLegal.value.some(([mr,mc])=>mr===r&&mc===c)){chMove(sr,sc,r,c);return}
  }
  const p=board.value[r][c]
  if(p&&chCol(p)===turn.value){chSel.value=[r,c];chLegal.value=chGetMoves(board.value,r,c)}
  else{chSel.value=null;chLegal.value=[]}
}

const chAIMove=()=>{
  if(over.value)return
  const moves=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(board.value[r][c]&&chCol(board.value[r][c])==='b'){chGetMoves(board.value,r,c).forEach(([mr,mc])=>moves.push({sr:r,sc:c,tr:mr,tc:mc,cap:!!board.value[mr][mc]}))}
  if(!moves.length)return
  const scored=moves.map(m=>{let s=Math.random();if(m.cap)s+=2;const nb=board.value.map(r=>[...r]);nb[m.tr][m.tc]=nb[m.sr][m.sc];nb[m.sr][m.sc]=null;if(chIsCheck(nb,'w'))s+=1.5;return{...m,s}})
  scored.sort((a,b)=>b.s-a.s);const best=scored[0];chMove(best.sr,best.sc,best.tr,best.tc)
}

watch(turn,(t)=>{if(chMode.value==='ai'&&t==='b'&&!over.value&&phase.value==='playing')setTimeout(chAIMove,400)})

const chNewGame=()=>{board.value=CH_INIT.map(r=>r.map(c=>c));turn.value='w';chSel.value=null;chLegal.value=[];chStatus.value="WHITE'S TURN";chLastMove.value=null;capW.value=[];capB.value=[];over.value=false}
const chSetMode=(m)=>{chMode.value=m;chNewGame()}
const chStart=()=>{chNewGame();phase.value='playing'}
</script>
