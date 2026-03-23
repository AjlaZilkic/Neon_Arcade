

export const GAMES = [
  {id:"snake",name:"SNAKE",desc:"Eat, grow, survive. Classic grid-based snake.",tags:["1 PLAYER","KEYBOARD"],color:"#00ff88",emoji:"🐍",bg:"#001a0d"},
  {id:"memory",name:"MEMORY MATCH",desc:"Flip cards and find all matching pairs.",tags:["1 PLAYER","MOUSE"],color:"#ff00aa",emoji:"🃏",bg:"#1a001a"},
  {id:"ttt",name:"TIC-TAC-TOE",desc:"Three-in-a-row. Play vs AI or a friend.",tags:["1–2 PLAYERS","MOUSE"],color:"#aa88ff",emoji:"❌",bg:"#0d0a1a"},
  {id:"elem",name:"FLAME & FLOW",desc:"2-player co-op platformer. Fire & Water heroes.",tags:["2 PLAYERS","WASD+ARROWS"],color:"#ff3300",emoji:"🔥",bg:"#1a0500"},
  {id:"sudoku",name:"SUDOKU",desc:"Fill the 9×9 grid. Every row, column and box 1–9.",tags:["1 PLAYER","MOUSE"],color:"#00e5cc",emoji:"🔢",bg:"#001a18"},
  {id:"hangman",name:"HANGMAN",desc:"Guess the word before the figure is complete!",tags:["1 PLAYER","KEYBOARD"],color:"#ffdd00",emoji:"🪢",bg:"#1a1600"},
  {id:"wordscramble",name:"WORD SCRAMBLE",desc:"Unscramble letters against the clock.",tags:["1 PLAYER","KEYBOARD"],color:"#88ffaa",emoji:"🔤",bg:"#001a08"},
  {id:"puzzle",name:"SLIDING PUZZLE",desc:"Slide tiles into the correct order.",tags:["1 PLAYER","MOUSE"],color:"#ff88cc",emoji:"🟪",bg:"#1a0011"},
  {id:"maze",name:"MAZE RUNNER",desc:"Navigate the procedurally generated maze.",tags:["1 PLAYER","ARROWS"],color:"#aaff44",emoji:"🌀",bg:"#0a1a00"},
  {id:"chess",name:"CHESS",desc:"Full chess with AI opponent or 2-player mode.",tags:["1–2 PLAYERS","MOUSE"],color:"#ddaa44",emoji:"♟",bg:"#100e00"},
]

export const fmtTime = (s) => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`
