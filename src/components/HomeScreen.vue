<template>
  <div class="home-root">
    <header class="home-header">
      <div class="home-logo">NEON ARCADE</div>
      <div class="home-sub">SELECT YOUR GAME</div>
    </header>
    <main class="home-main">
      <div class="games-grid">
        <div v-for="g in GAMES" :key="g.id" class="game-card" @click="$emit('launch', g.id)">
          <div class="card-thumb" :style="{background: g.bg}">
            <component :is="g.svg" />
          </div>
          <div class="card-body">
            <div class="card-name">{{g.name}}</div>
            <div class="card-desc">{{g.desc}}</div>
            <div class="card-tags">
              <span v-for="t in g.tags" :key="t" class="card-tag" :style="{color:g.color, borderColor:g.color+'55'}">{{t}}</span>
            </div>
          </div>
          <button class="card-btn" :style="{'--gc': g.color}" @click.stop="$emit('launch', g.id)">PLAY</button>
        </div>
      </div>
    </main>
    <footer class="home-footer">NEON ARCADE © 2026</footer>
  </div>
</template>

<script setup>
import { defineComponent, h } from 'vue'
defineEmits(['launch'])

const SnakeSVG = defineComponent({ render() { return h('svg', { viewBox:'0 0 120 80', xmlns:'http://www.w3.org/2000/svg', style:'width:100%;height:100%;' }, [
    ...[...Array(6)].flatMap((_,gy)=>[...Array(8)].map((_,gx)=> h('circle',{cx:10+gx*15,cy:10+gy*12,r:1,fill:'#00ff8822'}))),
    h('rect',{x:70,y:34,width:12,height:12,rx:3,fill:'#00ff88',opacity:.5}),
    h('rect',{x:55,y:34,width:12,height:12,rx:3,fill:'#00ff88',opacity:.65}),
    h('rect',{x:40,y:34,width:12,height:12,rx:3,fill:'#00ff88',opacity:.8}),
    h('rect',{x:40,y:20,width:12,height:12,rx:3,fill:'#00ff88',opacity:.9}),
    h('rect',{x:55,y:20,width:14,height:14,rx:4,fill:'#00ff88'}),
    h('circle',{cx:60,cy:25,r:2,fill:'#000'}),
    h('circle',{cx:66,cy:25,r:2,fill:'#000'}),
    h('circle',{cx:90,cy:27,r:6,fill:'#ff5500'}),
  ]) }})

const MemorySVG = defineComponent({ render() { return h('svg', { viewBox:'0 0 120 80', xmlns:'http://www.w3.org/2000/svg', style:'width:100%;height:100%;' }, [
    ...[
      {x:8,y:10,f:true,sym:'★'},{x:35,y:10,f:false,sym:'?'},{x:62,y:10,f:true,sym:'★'},{x:89,y:10,f:false,sym:'?'},
      {x:8,y:46,f:false,sym:'?'},{x:35,y:46,f:true,sym:'◆'},{x:62,y:46,f:false,sym:'?'},{x:89,y:46,f:true,sym:'◆'},
    ].flatMap(c=>[
      h('rect',{x:c.x,y:c.y,width:24,height:30,rx:4,fill:c.f?'#130a1a':'#0d1117',stroke:c.f?'#ff00aa':'#1e2a38','stroke-width':1.5}),
      h('text',{x:c.x+12,y:c.y+20,'text-anchor':'middle','font-size':14,fill:c.f?'#ff00aa':'#4a6278','font-family':'sans-serif'},c.sym)
    ])
  ]) }})

const TttSVG = defineComponent({ render() { return h('svg', { viewBox:'0 0 120 80', xmlns:'http://www.w3.org/2000/svg', style:'width:100%;height:100%;' }, [
    h('line',{x1:47,y1:8,x2:47,y2:72,stroke:'#aa88ff',opacity:.4,'stroke-width':2}),
    h('line',{x1:73,y1:8,x2:73,y2:72,stroke:'#aa88ff',opacity:.4,'stroke-width':2}),
    h('line',{x1:21,y1:30,x2:99,y2:30,stroke:'#aa88ff',opacity:.4,'stroke-width':2}),
    h('line',{x1:21,y1:52,x2:99,y2:52,stroke:'#aa88ff',opacity:.4,'stroke-width':2}),
    h('line',{x1:27,y1:14,x2:41,y2:26,stroke:'#aa88ff','stroke-width':2.5,'stroke-linecap':'round'}),
    h('line',{x1:41,y1:14,x2:27,y2:26,stroke:'#aa88ff','stroke-width':2.5,'stroke-linecap':'round'}),
    h('line',{x1:79,y1:36,x2:93,y2:48,stroke:'#aa88ff','stroke-width':2.5,'stroke-linecap':'round'}),
    h('line',{x1:93,y1:36,x2:79,y2:48,stroke:'#aa88ff','stroke-width':2.5,'stroke-linecap':'round'}),
    h('line',{x1:53,y1:58,x2:67,y2:70,stroke:'#aa88ff','stroke-width':2.5,'stroke-linecap':'round'}),
    h('line',{x1:67,y1:58,x2:53,y2:70,stroke:'#aa88ff','stroke-width':2.5,'stroke-linecap':'round'}),
    h('circle',{cx:60,cy:20,r:8,fill:'none',stroke:'#00f5ff','stroke-width':2.5}),
    h('circle',{cx:34,cy:42,r:8,fill:'none',stroke:'#00f5ff','stroke-width':2.5}),
    h('line',{x1:60,y1:8,x2:60,y2:72,stroke:'#aa88ff',opacity:.6,'stroke-width':2}),
  ]) }})

const FlameSVG = defineComponent({ render() { return h('svg', { viewBox:'0 0 120 80', xmlns:'http://www.w3.org/2000/svg', style:'width:100%;height:100%;' }, [
    h('rect',{x:0,y:62,width:120,height:8,rx:2,fill:'#2a4a22'}),
    h('rect',{x:18,y:46,width:36,height:6,rx:2,fill:'#2a4a22'}),
    h('rect',{x:66,y:46,width:36,height:6,rx:2,fill:'#2a4a22'}),
    h('polygon',{points:'30,40 34,46 30,52 26,46',fill:'#ff5500'}),
    h('polygon',{points:'90,40 94,46 90,52 86,46',fill:'#4488ff'}),
    h('rect',{x:18,y:36,width:14,height:18,rx:3,fill:'#ff5500'}),
    h('circle',{cx:25,cy:33,r:7,fill:'#ff5500'}),
    h('circle',{cx:23,cy:31,r:2,fill:'#000'}),
    h('circle',{cx:27,cy:31,r:2,fill:'#000'}),
    h('rect',{x:88,y:36,width:14,height:18,rx:3,fill:'#4488ff'}),
    h('circle',{cx:95,cy:33,r:7,fill:'#4488ff'}),
    h('circle',{cx:93,cy:31,r:2,fill:'#000'}),
    h('circle',{cx:97,cy:31,r:2,fill:'#000'}),
    h('rect',{x:50,y:62,width:20,height:8,rx:1,fill:'#ff330055'}),
    h('polygon',{points:'54,62 58,54 62,62',fill:'#ff5500',opacity:.9}),
    h('polygon',{points:'60,62 64,52 68,62',fill:'#ff8800',opacity:.9}),
  ]) }})

const SudokuSVG = defineComponent({ render() {
    const nums=[[5,3,0,0,7,0],[6,0,0,1,9,5],[0,9,8,0,0,0],[8,0,0,0,6,0],[4,0,0,8,0,3],[7,0,0,0,2,0]]
    return h('svg',{viewBox:'0 0 120 80',xmlns:'http://www.w3.org/2000/svg',style:'width:100%;height:100%;'},[
      h('rect',{x:5,y:3,width:110,height:74,rx:4,fill:'#00e5cc0a',stroke:'#00e5cc22','stroke-width':1}),
      ...nums.flatMap((row,ry)=>row.map((n,cx)=>
          n ? h('text',{x:14+cx*17,y:19+ry*11,'text-anchor':'middle','font-size':9,'font-family':'Orbitron,sans-serif',fill:n===5||n===9||n===8?'#00e5cc':'#ffffff88','font-weight':n===5||n===9||n===8?'700':'400'},n) : null
      )),
      h('line',{x1:39,y1:3,x2:39,y2:77,stroke:'#00e5cc',opacity:.4,'stroke-width':1.5}),
      h('line',{x1:73,y1:3,x2:73,y2:77,stroke:'#00e5cc',opacity:.4,'stroke-width':1.5}),
      h('line',{x1:5,y1:36,x2:115,y2:36,stroke:'#00e5cc',opacity:.4,'stroke-width':1.5}),
      h('line',{x1:5,y1:58,x2:115,y2:58,stroke:'#00e5cc',opacity:.4,'stroke-width':1.5}),
    ])
  }})

const HangmanSVG = defineComponent({ render() { return h('svg', { viewBox:'0 0 120 80', xmlns:'http://www.w3.org/2000/svg', style:'width:100%;height:100%;' }, [
    h('line',{x1:15,y1:74,x2:65,y2:74,stroke:'#ffdd0066','stroke-width':2}),
    h('line',{x1:30,y1:74,x2:30,y2:8,stroke:'#ffdd0066','stroke-width':2}),
    h('line',{x1:30,y1:8,x2:65,y2:8,stroke:'#ffdd0066','stroke-width':2}),
    h('line',{x1:65,y1:8,x2:65,y2:20,stroke:'#ffdd0066','stroke-width':2}),
    h('circle',{cx:65,cy:28,r:8,fill:'none',stroke:'#ffdd00','stroke-width':2}),
    h('line',{x1:65,y1:36,x2:65,y2:54,stroke:'#ffdd00','stroke-width':2}),
    h('line',{x1:65,y1:42,x2:55,y2:50,stroke:'#ffdd00','stroke-width':2}),
    h('line',{x1:65,y1:42,x2:75,y2:50,stroke:'#ffdd00','stroke-width':2}),
    h('line',{x1:65,y1:54,x2:57,y2:64,stroke:'#ffdd00','stroke-width':2}),
    h('line',{x1:65,y1:54,x2:73,y2:64,stroke:'#ffdd00','stroke-width':2}),
    ...[80,91,102].map(x=>h('line',{x1:x,y1:62,x2:x+8,y2:62,stroke:'#ffdd0066','stroke-width':1.5})),
    h('text',{x:82,y:60,'font-size':8,fill:'#ffdd00aa','font-family':'Orbitron,sans-serif'},'W'),
  ]) }})

const ScrambleSVG = defineComponent({ render() { return h('svg', { viewBox:'0 0 120 80', xmlns:'http://www.w3.org/2000/svg', style:'width:100%;height:100%;' }, [
    ...['C','Y','B','E','R'].map((l,i)=>
        h('text',{x:14+i*22,y:26+[5,-4,7,-2,5][i],'font-size':15,'font-family':'Orbitron,sans-serif',fill:'#88ffaa','font-weight':'700','text-anchor':'middle',transform:`rotate(${[-8,5,-10,7,-5][i]},${14+i*22},${26+[5,-4,7,-2,5][i]})`},l)
    ),
    h('path',{d:'M18,40 Q60,52 102,40',fill:'none',stroke:'#88ffaa44','stroke-width':1.5,'stroke-dasharray':'3 2'}),
    h('polygon',{points:'102,36 108,40 102,44',fill:'#88ffaa55'}),
    ...['C','Y','B','E','R'].map((l,i)=>
        h('text',{x:14+i*22,y:66,'font-size':15,'font-family':'Orbitron,sans-serif',fill:'#88ffaa','font-weight':'700','text-anchor':'middle'},l)
    ),
    h('line',{x1:5,y1:70,x2:115,y2:70,stroke:'#88ffaa44','stroke-width':1}),
  ]) }})

const PuzzleSVG = defineComponent({ render() {
    const board=[1,2,3,4,5,6,7,8,0]
    return h('svg',{viewBox:'0 0 120 80',xmlns:'http://www.w3.org/2000/svg',style:'width:100%;height:100%;'},[
      h('rect',{x:20,y:5,width:80,height:70,rx:6,fill:'#ff88cc0a',stroke:'#ff88cc22','stroke-width':1}),
      ...board.map((n,i)=>{
        const col=i%3, row=Math.floor(i/3), x=24+col*26, y=9+row*22
        if(n===0) return h('rect',{x,y,width:24,height:20,rx:3,fill:'#0d0a11'})
        return [
          h('rect',{x,y,width:24,height:20,rx:3,fill:n===i+1?'#ff88cc18':'#131920',stroke:'#ff88cc33','stroke-width':1.2}),
          h('text',{x:x+12,y:y+13,'text-anchor':'middle','font-size':10,'font-family':'Orbitron,sans-serif',fill:n===i+1?'#00ff88':'#ff88cc','font-weight':'700'},n)
        ]
      }),
      h('line',{x1:76,y1:40,x2:76,y2:24,stroke:'#ff88cc55','stroke-width':1.5,'stroke-dasharray':'2 2'}),
      h('polygon',{points:'73,24 76,18 79,24',fill:'#ff88cc44'}),
    ])
  }})

const MazeSVG = defineComponent({ render() {
    return h('svg',{viewBox:'0 0 120 80',xmlns:'http://www.w3.org/2000/svg',style:'width:100%;height:100%;'},[
      h('rect',{x:5,y:5,width:110,height:70,rx:3,fill:'#060a06'}),
      ...[
        [10,10,100,10],[10,10,10,70],[10,70,100,70],[100,10,100,70],
        [10,30,40,30],[60,30,100,30],[40,10,40,50],[70,50,100,50],
        [10,50,30,50],[60,10,60,30],[70,30,70,70],
      ].map(([x1,y1,x2,y2])=>h('line',{x1,y1,x2,y2,stroke:'#aaff44',opacity:.5,'stroke-width':2,'stroke-linecap':'round'})),
      h('circle',{cx:20,cy:20,r:5,fill:'#aaff44'}),
      h('rect',{x:86,y:56,width:12,height:12,rx:2,fill:'#aaff4422',stroke:'#aaff44','stroke-width':1.5}),
      h('polyline',{points:'20,20 20,40 40,40 40,60 60,60 60,40 80,40 80,60',fill:'none',stroke:'#aaff44',opacity:.25,'stroke-width':1.5,'stroke-dasharray':'2 3'}),
    ])
  }})

const FtdSVG = defineComponent({ render() { return h('svg',{viewBox:'0 0 120 80',xmlns:'http://www.w3.org/2000/svg',style:'width:100%;height:100%;'},[
    h('rect',{x:4,y:5,width:52,height:70,rx:4,fill:'#1a0900',stroke:'#ff880033','stroke-width':1}),
    h('circle',{cx:30,cy:28,r:10,fill:'#ff4444',opacity:.85}),
    h('rect',{x:11,y:46,width:16,height:16,rx:2,fill:'#44aaff',opacity:.85}),
    h('circle',{cx:44,cy:54,r:8,fill:'#44ff88',opacity:.85}),
    h('rect',{x:64,y:5,width:52,height:70,rx:4,fill:'#1a0900',stroke:'#ff880033','stroke-width':1}),
    h('circle',{cx:90,cy:28,r:10,fill:'#4488ff',opacity:.85}),
    h('rect',{x:71,y:46,width:16,height:16,rx:2,fill:'#44aaff',opacity:.85}),
    h('circle',{cx:104,cy:54,r:8,fill:'#44ff88',opacity:.85}),
    h('circle',{cx:90,cy:28,r:14,fill:'none',stroke:'#ff8800','stroke-width':1.5,'stroke-dasharray':'3 2'}),
    h('line',{x1:58,y1:5,x2:58,y2:75,stroke:'#ff880033','stroke-width':1,'stroke-dasharray':'2 2'}),
  ]) }})

const ChessSVG = defineComponent({ render() {
    const sq=[]
    for(let r=0;r<5;r++) for(let c=0;c<6;c++)
      sq.push(h('rect',{x:15+c*16,y:8+r*14,width:16,height:14,fill:(r+c)%2===0?'#1a1408':'#0d0a04'}))
    const pieces=[
      {x:23,y:18,s:'♜',c:'#888'},{x:39,y:18,s:'♞',c:'#888'},{x:55,y:18,s:'♛',c:'#888'},
      {x:71,y:18,s:'♝',c:'#888'},{x:87,y:18,s:'♜',c:'#888'},
      {x:55,y:32,s:'♟',c:'#888'},{x:71,y:32,s:'♟',c:'#888'},
      {x:47,y:46,s:'♙',c:'#f0d9b5'},{x:63,y:46,s:'♙',c:'#f0d9b5'},
      {x:23,y:60,s:'♖',c:'#f0d9b5'},{x:39,y:60,s:'♘',c:'#f0d9b5'},
      {x:55,y:60,s:'♕',c:'#f0d9b5'},{x:71,y:60,s:'♗',c:'#f0d9b5'},{x:87,y:60,s:'♖',c:'#f0d9b5'},
    ]
    return h('svg',{viewBox:'0 0 120 80',xmlns:'http://www.w3.org/2000/svg',style:'width:100%;height:100%;'},[
      h('rect',{x:13,y:6,width:96,height:72,fill:'none',stroke:'#ddaa4433','stroke-width':1.5}),
      ...sq,
      ...pieces.map(p=>h('text',{x:p.x,y:p.y,'text-anchor':'middle','font-size':12,fill:p.c,'font-family':'sans-serif'},p.s)),
      h('rect',{x:63,y:46,width:16,height:14,fill:'none',stroke:'#ddaa44','stroke-width':1.5,opacity:.8}),
    ])
  }})

const GAMES = [
  {id:'snake',        name:'SNAKE',          desc:'Eat, grow, survive. Classic grid-based snake.',           tags:['1 PLAYER','KEYBOARD'],     color:'#00ff88', bg:'#001a0d', svg:SnakeSVG},
  {id:'memory',       name:'MEMORY MATCH',   desc:'Flip cards and find all matching pairs.',                 tags:['1 PLAYER','MOUSE'],        color:'#ff00aa', bg:'#1a001a', svg:MemorySVG},
  {id:'ttt',          name:'TIC-TAC-TOE',    desc:'Three-in-a-row. Play vs AI or a friend.',                tags:['1–2 PLAYERS','MOUSE'],     color:'#aa88ff', bg:'#0d0a1a', svg:TttSVG},
  {id:'elem',         name:'FLAME & FLOW',   desc:'2-player co-op platformer. Fire & Water heroes.',         tags:['2 PLAYERS','WASD+ARROWS'], color:'#ff5500', bg:'#1a0500', svg:FlameSVG},
  {id:'sudoku',       name:'SUDOKU',         desc:'Fill the 9×9 grid. Every row, column and box 1–9.',      tags:['1 PLAYER','MOUSE'],        color:'#00e5cc', bg:'#001a18', svg:SudokuSVG},
  {id:'hangman',      name:'HANGMAN',        desc:'Guess the word before the figure is complete!',           tags:['1 PLAYER','KEYBOARD'],     color:'#ffdd00', bg:'#1a1600', svg:HangmanSVG},
  {id:'wordscramble', name:'WORD SCRAMBLE',  desc:'Unscramble letters against the clock.',                   tags:['1 PLAYER','KEYBOARD'],     color:'#88ffaa', bg:'#001a08', svg:ScrambleSVG},
  {id:'puzzle',       name:'SLIDING PUZZLE', desc:'Slide tiles into the correct order.',                     tags:['1 PLAYER','MOUSE'],        color:'#ff88cc', bg:'#1a0011', svg:PuzzleSVG},
  {id:'maze',         name:'MAZE RUNNER',    desc:'Navigate the procedurally generated maze.',               tags:['1 PLAYER','ARROWS'],       color:'#aaff44', bg:'#0a1a00', svg:MazeSVG},
  {id:'ftd',          name:'FIND DIFFERENCE',desc:'Spot all differences between two images.',                tags:['1 PLAYER','MOUSE'],        color:'#ff8800', bg:'#1a0900', svg:FtdSVG},
  {id:'chess',        name:'CHESS',          desc:'Full chess with AI opponent or 2-player mode.',           tags:['1–2 PLAYERS','MOUSE'],     color:'#ddaa44', bg:'#100e00', svg:ChessSVG},
]
</script>

<style scoped>
.home-root{min-height:100vh;background:var(--bg);position:relative;z-index:1;display:flex;flex-direction:column;}
.home-header{text-align:center;padding:3.5rem 1rem 2rem;}
.home-logo{font-family:'Orbitron',sans-serif;font-size:clamp(2rem,7vw,4.5rem);font-weight:900;letter-spacing:.15em;background:linear-gradient(135deg,var(--cyan) 0%,var(--pink) 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 30px rgba(0,245,255,.25));}
.home-sub{margin-top:.6rem;font-family:'Share Tech Mono',monospace;font-size:.75rem;letter-spacing:.5em;color:var(--dim);}
.home-main{flex:1;max-width:1200px;width:100%;margin:0 auto;padding:0 1.5rem 4rem;}
.games-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1.2rem;}
.game-card{position:relative;background:#0d1117;border:1px solid #1e2a38;border-radius:16px;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;transition:transform .25s,border-color .25s,box-shadow .25s;}
.game-card:hover{transform:translateY(-6px);border-color:#ffffff14;box-shadow:0 24px 60px rgba(0,0,0,.6);}
.card-thumb{height:140px;display:flex;align-items:center;justify-content:center;padding:1rem;transition:filter .2s;}
.game-card:hover .card-thumb{filter:brightness(1.15);}
.card-body{padding:1rem 1.2rem .8rem;display:flex;flex-direction:column;gap:.4rem;flex:1;}
.card-name{font-family:'Orbitron',sans-serif;font-size:.8rem;font-weight:700;letter-spacing:.1em;color:#fff;}
.card-desc{font-family:'Share Tech Mono',monospace;font-size:.7rem;color:var(--dim);line-height:1.6;}
.card-tags{display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.2rem;}
.card-tag{font-family:'Share Tech Mono',monospace;font-size:.6rem;letter-spacing:.12em;padding:2px 8px;border-radius:100px;border:1px solid;}
.card-btn{font-family:'Orbitron',sans-serif;font-size:.65rem;font-weight:700;letter-spacing:.3em;padding:.65rem 1rem;border:none;background:var(--gc);color:#000;cursor:pointer;transition:opacity .15s,filter .15s;width:100%;margin-top:auto;}
.card-btn:hover{opacity:.85;filter:brightness(1.1);}
.home-footer{text-align:center;padding:1.5rem;font-family:'Share Tech Mono',monospace;font-size:.65rem;letter-spacing:.3em;color:var(--dim);border-top:1px solid var(--border);}
</style>