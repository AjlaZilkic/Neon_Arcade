<template>
  <div class="lb-overlay" @click.self="$emit('close')">
    <div class="lb-modal">
      <div class="lb-header">
        <div class="lb-title">LEADERBOARD</div>
        <button class="lb-close" @click="$emit('close')">✕</button>
      </div>


      <div class="lb-filters">
        <button v-for="g in GAMES" :key="g.id" class="lb-filter-btn"
                :class="{active: selectedGame===g.id}"
                :style="selectedGame===g.id ? {borderColor:g.color,color:g.color} : {}"
                @click="selectedGame=g.id; loadScores()">
          {{ g.name }}
        </button>
      </div>


      <div class="lb-table-wrap">
        <div v-if="loading" class="lb-empty">LOADING...</div>
        <div v-else-if="scores.length===0" class="lb-empty">NO SCORES YET — BE THE FIRST!</div>
        <table v-else class="lb-table">
          <thead>
          <tr>
            <th>#</th>
            <th>PLAYER</th>
            <th>SCORE</th>
            <th>DATE</th>
          </tr>
          </thead>
          <tbody>
          <tr v-for="(s,i) in scores" :key="s.id"
              :class="{highlight: s.user_id===currentUserId}">
            <td class="rank">
              <span v-if="i===0" class="medal gold">①</span>
              <span v-else-if="i===1" class="medal silver">②</span>
              <span v-else-if="i===2" class="medal bronze">③</span>
              <span v-else class="rank-num">{{ i+1 }}</span>
            </td>
            <td class="player">{{ s.username }}</td>
            <td class="score-col">{{ s.score.toLocaleString() }}</td>
            <td class="date">{{ formatDate(s.created_at) }}</td>
          </tr>
          </tbody>
        </table>
      </div>

      <!-- save score panel -->
      <div v-if="currentUserId && pendingScore" class="lb-submit">
        <div class="lb-submit-info">
          Save your score: <strong>{{ pendingScore }}</strong> in <strong>{{ selectedGame.toUpperCase() }}</strong>
        </div>
        <button class="lb-submit-btn" :disabled="submitting || saved" @click="submitScore">
          {{ saved ? '✓ SAVED!' : submitting ? 'SAVING...' : '▶ SAVE TO LEADERBOARD' }}
        </button>
        <div v-if="submitMsg" class="lb-submit-msg" :style="{color: submitOk?'var(--green)':'#ff4444'}">
          {{ submitMsg }}
        </div>
      </div>

      <div v-else-if="!currentUserId && pendingScore" class="lb-login-prompt">
        LOGIN to save your score of <strong>{{ pendingScore }}</strong>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { supabase } from '../supabase.js'

const props = defineProps({
  currentUserId:   { type: String,  default: null },
  currentUsername: { type: String,  default: 'GUEST' },
  pendingScore:    { type: Number,  default: null },
  pendingGame:     { type: String,  default: null },
})
defineEmits(['close'])

const GAMES = [
  {id:'snake',        name:'SNAKE',    color:'#00ff88'},
  {id:'memory',       name:'MEMORY',   color:'#ff00aa'},
  {id:'ttt',          name:'TTT',      color:'#aa88ff'},
  {id:'elem',         name:'FLAME',    color:'#ff5500'},
  {id:'sudoku',       name:'SUDOKU',   color:'#00e5cc'},
  {id:'hangman',      name:'HANGMAN',  color:'#ffdd00'},
  {id:'wordscramble', name:'SCRAMBLE', color:'#88ffaa'},
  {id:'puzzle',       name:'PUZZLE',   color:'#ff88cc'},
  {id:'maze',         name:'MAZE',     color:'#aaff44'},
  {id:'ftd',          name:'FIND',     color:'#ff8800'},
  {id:'chess',        name:'CHESS',    color:'#ddaa44'},
]

const selectedGame = ref(props.pendingGame || 'snake')
const scores       = ref([])
const loading      = ref(false)
const submitting   = ref(false)
const saved        = ref(false)
const submitMsg    = ref('')
const submitOk     = ref(false)

const loadScores = async () => {
  loading.value = true
  const { data, error } = await supabase
      .from('leaderboard')
      .select('*')
      .eq('game', selectedGame.value)
      .order('score', { ascending: false })
      .limit(20)
  if (!error) scores.value = data || []
  loading.value = false
}

const submitScore = async () => {
  if (!props.currentUserId || !props.pendingScore || saved.value) return
  submitting.value = true
  submitMsg.value = ''

  const { error } = await supabase.from('leaderboard').insert({
    user_id:  props.currentUserId,
    username: props.currentUsername,
    game:     props.pendingGame || selectedGame.value,
    score:    props.pendingScore,
  })

  if (error) {
    submitMsg.value = 'Error: ' + error.message
    submitOk.value = false
  } else {
    submitMsg.value = 'Score saved! 🎉'
    submitOk.value = true
    saved.value = true
    // switch to the game's tab and reload
    selectedGame.value = props.pendingGame || selectedGame.value
    await loadScores()
  }
  submitting.value = false
}

const formatDate = (d) => {
  const dt = new Date(d)
  return `${dt.getDate()}/${dt.getMonth()+1}/${String(dt.getFullYear()).slice(2)}`
}

// when opened with a pending game, show that game's scores
watch(() => props.pendingGame, (g) => { if (g) { selectedGame.value = g; loadScores() } })

onMounted(loadScores)
</script>

<style scoped>
.lb-overlay {
  position:fixed; inset:0; background:rgba(0,0,0,.88);
  display:flex; align-items:center; justify-content:center;
  z-index:1000; backdrop-filter:blur(6px);
}
.lb-modal {
  background:#0d1117; border:1px solid #1e2a38;
  border-radius:16px; padding:1.5rem;
  width:min(620px,95vw); max-height:88vh;
  display:flex; flex-direction:column; gap:1rem; overflow:hidden;
}
.lb-header { display:flex; align-items:center; justify-content:space-between; }
.lb-title {
  font-family:'Orbitron',sans-serif; font-size:1rem; font-weight:900; letter-spacing:.2em;
  background:linear-gradient(90deg,var(--cyan),var(--pink));
  -webkit-background-clip:text; -webkit-text-fill-color:transparent;
}
.lb-close { background:none; border:none; color:var(--dim); font-size:1rem; cursor:pointer; }
.lb-close:hover { color:#fff; }
.lb-filters { display:flex; gap:.4rem; flex-wrap:wrap; }
.lb-filter-btn {
  font-family:'Orbitron',sans-serif; font-size:.55rem; letter-spacing:.12em;
  padding:.3rem .7rem; border-radius:100px;
  border:1px solid #1e2a38; color:var(--dim);
  background:transparent; cursor:pointer; transition:all .15s;
}
.lb-filter-btn:hover { border-color:#fff; color:#fff; }
.lb-filter-btn.active { font-weight:700; }
.lb-table-wrap { overflow-y:auto; flex:1; min-height:200px; }
.lb-empty {
  text-align:center; padding:2.5rem;
  font-family:'Orbitron',sans-serif; font-size:.7rem; letter-spacing:.2em; color:var(--dim);
}
.lb-table { width:100%; border-collapse:collapse; font-family:'Share Tech Mono',monospace; font-size:.82rem; }
.lb-table thead tr { border-bottom:1px solid #1e2a38; }
.lb-table th {
  font-family:'Orbitron',sans-serif; font-size:.58rem; letter-spacing:.2em;
  color:var(--dim); padding:.5rem .8rem; text-align:left; font-weight:400;
}
.lb-table td { padding:.6rem .8rem; border-bottom:1px solid #0d0e12; }
.lb-table tbody tr:hover td { background:#131920; }
.lb-table tbody tr.highlight td { background:#001a1a; }
.rank { width:44px; }
.rank-num { color:var(--dim); font-size:.75rem; }
.medal { font-size:1rem; }
.gold { color: #65409d; }  .silver { color: #65409d; }  .bronze { color: #65409d; }
.player { color:#fff; }
.score-col { color:var(--cyan); font-family:'Orbitron',sans-serif; font-size:.85rem; font-weight:700; }
.date { color:var(--dim); font-size:.7rem; }
.lb-submit {
  border-top:1px solid #1e2a38; padding-top:1rem;
  display:flex; flex-direction:column; gap:.6rem;
}
.lb-submit-info {
  font-size:.75rem; color:var(--dim); text-align:center;
  font-family:'Share Tech Mono',monospace;
}
.lb-submit-info strong { color:var(--cyan); }
.lb-submit-btn {
  width:100%; padding:.7rem; background:var(--cyan); color:#000;
  font-family:'Orbitron',sans-serif; font-size:.7rem; font-weight:700; letter-spacing:.2em;
  border:none; border-radius:8px; cursor:pointer; transition:opacity .15s;
}
.lb-submit-btn:hover { opacity:.85; }
.lb-submit-btn:disabled { opacity:.5; cursor:not-allowed; }
.lb-submit-msg { font-size:.72rem; text-align:center; font-family:'Share Tech Mono',monospace; }
.lb-login-prompt {
  border-top:1px solid #1e2a38; padding-top:1rem;
  text-align:center; font-size:.72rem; color:var(--dim);
  font-family:'Share Tech Mono',monospace;
}
.lb-login-prompt strong { color:var(--cyan); }
</style>