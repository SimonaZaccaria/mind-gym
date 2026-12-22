'use strict';

// Ogni giornata contiene tutte e quattro le aree. Le descrizioni sono suggerimenti:
// nei 45 minuti di Fisica / QuLTRA puoi scegliere liberamente su cosa lavorare.
const days = [
  {name:'Lunedì',items:[['⚛️','Fisica / QuLTRA','Scegli un obiettivo concreto: teoria, esercizi, simulazioni o flussi esterni.','focus'],['♟️','Scacchi','Risolvi alcuni problemi tattici con calma; calcola prima di muovere.','chess'],['📖','Lettura','Leggi il tuo libro senza fretta e segna un passaggio interessante.','reading'],['↩','Memoria e richiamo','Senza appunti, ricostruisci tre idee ricordate da ieri.','memory']]},
  {name:'Martedì',items:[['⚛️','Fisica / QuLTRA','Scegli tu tra corso di quantum hardware, esercizi o lavoro sul progetto.','focus'],['♟️','Scacchi','Fai esercizi tattici e prova a spiegare perché la mossa funziona.','chess'],['📖','Lettura','Prosegui la lettura cercando di seguire il filo del ragionamento.','reading'],['↩','Memoria e richiamo','Richiama un concetto studiato e spiegalo con parole tue.','memory']]},
  {name:'Mercoledì',items:[['⚛️','Fisica / QuLTRA','Dedica la sessione al tema che in questo momento richiede più attenzione.','focus'],['♟️','Scacchi','Alterna puzzle e analisi di una posizione difficile.','chess'],['📖','Lettura','Leggi in continuità, senza controllare continuamente quante pagine mancano.','reading'],['↩','Memoria e richiamo','Scrivi ciò che ricordi della lettura o dello studio, poi verifica.','memory']]},
  {name:'Giovedì',items:[['⚛️','Fisica / QuLTRA','Lavora su teoria, calcoli, codice o simulazioni: scegli un solo obiettivo.','focus'],['♟️','Scacchi','Risolvi tattiche e calcola almeno due mosse candidate prima di scegliere.','chess'],['📖','Lettura','Continua il libro e individua l’idea centrale delle pagine lette.','reading'],['↩','Memoria e richiamo','Prova a ricostruire un argomento senza consultare il materiale.','memory']]},
  {name:'Venerdì',items:[['⚛️','Fisica / QuLTRA','Consolida un argomento o porta avanti un piccolo risultato verificabile.','focus'],['♟️','Scacchi','Rivedi una partita o una posizione e individua un errore da capire.','chess'],['📖','Lettura','Dedica il tempo alla lettura piacevole e concentrata.','reading'],['↩','Memoria e richiamo','Richiama tre concetti della settimana e i collegamenti tra loro.','memory']]},
  {name:'Sabato',items:[['⚛️','Fisica / QuLTRA','Scegli liberamente il lavoro più importante della settimana.','focus'],['♟️','Scacchi','Fai una partita breve oppure una serie di esercizi ragionati.','chess'],['📖','Lettura','Goditi una sessione di lettura senza fretta.','reading'],['↩','Memoria e richiamo','Riassumi a memoria ciò che hai imparato durante la settimana.','memory']]},
  {name:'Domenica',items:[['⚛️','Fisica / QuLTRA','Riprendi un punto rimasto aperto oppure approfondisci ciò che ti interessa.','focus'],['♟️','Scacchi','Rivedi gli esercizi della settimana e gli errori ricorrenti.','chess'],['📖','Lettura','Leggi e scegli un passaggio che vuoi ricordare.','reading'],['↩','Memoria e richiamo','Fai il richiamo settimanale e annota cosa ricordi meglio.','memory']]}
];

// Durata totale quotidiana: 95, 95, 100, 100, 105, 105, 110, 110, 115, 115, 120, 120 minuti.
// La sessione Fisica / QuLTRA include una pausa centrale di 5 minuti.
const levels = [
  {focus:45,first:20,second:20,chess:15,reading:25,memory:10},
  {focus:45,first:20,second:20,chess:15,reading:25,memory:10},
  {focus:45,first:20,second:20,chess:20,reading:25,memory:10},
  {focus:45,first:20,second:20,chess:20,reading:25,memory:10},
  {focus:45,first:20,second:20,chess:20,reading:30,memory:10},
  {focus:45,first:20,second:20,chess:20,reading:30,memory:10},
  {focus:45,first:20,second:20,chess:25,reading:30,memory:10},
  {focus:45,first:20,second:20,chess:25,reading:30,memory:10},
  {focus:50,first:25,second:20,chess:25,reading:30,memory:10},
  {focus:50,first:25,second:20,chess:25,reading:30,memory:10},
  {focus:50,first:25,second:20,chess:25,reading:35,memory:10},
  {focus:50,first:25,second:20,chess:25,reading:35,memory:10}
];
const STORAGE_KEY = 'mindgym-v1';
function load(){
  try { const s=JSON.parse(localStorage.getItem(STORAGE_KEY)); if(s&&typeof s==='object') return {planVersion:2,week:Math.min(12,Math.max(1,Number(s.week)||1)),done:s.planVersion===2?(s.done||{}):{},journals:Array.isArray(s.journals)?s.journals:[],minutes:s.planVersion===2?(Number(s.minutes)||0):0}; }
  catch(e) { console.warn('Dati locali non leggibili:',e); }
  return {planVersion:2,week:1,done:{},journals:[],minutes:0};
}
const state=load();
let currentWeek=state.week, selectedRating=3, timerSeconds=20*60, timerRemaining=timerSeconds, timerInterval=null, timerRunning=false, timerDeadline=0, deferredPrompt=null;
function key(w,d,i){return `w${w}-d${d}-i${i}`;}
function doneCount(w){let n=0;days.forEach((d,di)=>d.items.forEach((x,i)=>{if(state.done[key(w,di,i)])n++;}));return n;}
function totalCount(){return days.reduce((n,d)=>n+d.items.length,0);}
function percent(w){return Math.round(doneCount(w)/totalCount()*100);}
function todayIndex(){return (new Date().getDay()+6)%7;}
function fmtDate(){return new Intl.DateTimeFormat('it-IT',{weekday:'short',day:'numeric',month:'short'}).format(new Date());}
function duration(w,type){return levels[Math.min(11,Math.max(0,w-1))][type]||0;}
function durationLabel(w,type){if(type==='focus'){const l=levels[w-1];return `${l.focus} min (${l.first} + 5 pausa + ${l.second})`;}return `${duration(w,type)} min`;}
function recalcMinutes(){let total=0;Object.keys(state.done).forEach(k=>{if(!state.done[k])return;const m=k.match(/^w(\d+)-d(\d+)-i(\d+)$/);if(!m)return;const w=+m[1],d=+m[2],i=+m[3],item=days[d]?.items[i];if(item)total+=duration(w,item[3]);});state.minutes=total;}
function renderHome(){
  document.getElementById('heroWeek').textContent=`Settimana ${currentWeek}`;
  document.getElementById('heroProgress').textContent=percent(currentWeek)+'%';
  document.getElementById('todayDate').textContent=fmtDate();
  const di=todayIndex(),d=days[di];document.getElementById('todayTitle').textContent=d.name;
  document.getElementById('todayCards').innerHTML=d.items.map((it,i)=>workoutHTML(it,currentWeek,di,i)).join('');
  document.getElementById('progressTitle').textContent=`Settimana ${currentWeek} di 12`;
  document.getElementById('progressSubtitle').textContent=percent(currentWeek)>=70?'Buon lavoro: valuta se il carico è stato gestibile.':'La base è la costanza, non la velocità.';
  document.getElementById('totalProgress').textContent=percent(currentWeek)+'%';
  document.getElementById('progressBar').style.width=percent(currentWeek)+'%';
  document.getElementById('levelDots').innerHTML=levels.map((_,i)=>`<span class="level-dot ${i+1<currentWeek?'passed':i+1===currentWeek?'current':''}">${i+1}</span>`).join('');
}
function workoutHTML(it,w,d,i){const k=key(w,d,i),done=!!state.done[k],min=durationLabel(w,it[3]);return `<div class="workout"><div class="workout-icon">${it[0]}</div><div class="workout-main"><strong>${it[1]}</strong><small>${min} · ${it[2]}</small></div><button class="check-btn ${done?'done':''}" onclick="toggleTask(${w},${d},${i})" aria-label="${done?'Segna da fare':'Completa'}">${done?'✓':'○'}</button></div>`;}
function renderPlan(){
  document.getElementById('planWeek').textContent=`Settimana ${currentWeek}`;
  document.getElementById('prevWeek').disabled=currentWeek===1;
  document.getElementById('nextWeek').disabled=currentWeek===12;
  document.getElementById('weekPlan').innerHTML=days.map((d,di)=>`<div class="day-card"><div class="day-head"><strong>${d.name}</strong><small>${d.items.filter((it,i)=>state.done[key(currentWeek,di,i)]).length}/${d.items.length} completate</small></div><div class="day-tasks">${d.items.map((it,i)=>`<div class="task-line"><span class="task-icon">${it[0]}</span><div><strong>${it[1]}</strong><small>${durationLabel(currentWeek,it[3])} · ${it[2]}</small></div><button class="${state.done[key(currentWeek,di,i)]?'done':''}" onclick="toggleTask(${currentWeek},${di},${i})" aria-label="Segna ${state.done[key(currentWeek,di,i)]?'da fare':'completata'}">${state.done[key(currentWeek,di,i)]?'✓':'○'}</button></div>`).join('')}</div></div>`).join('');
}
function renderJournal(){document.getElementById('journalEntries').innerHTML=state.journals.slice().reverse().map(e=>`<div class="entry"><strong>${escapeHtml(e.date)} · ${'★'.repeat(e.rating)}${'☆'.repeat(5-e.rating)}</strong><p>${escapeHtml(e.note||'Nessuna nota aggiunta.')}</p></div>`).join('')||'<p class="muted">Le tue riflessioni appariranno qui.</p>';}
function renderStats(){const all=Object.values(state.done).filter(Boolean).length;document.getElementById('statDone').textContent=all;document.getElementById('statMinutes').textContent=state.minutes||0;document.getElementById('statWeek').textContent=currentWeek+'/12';document.getElementById('statDays').textContent=new Set(Object.keys(state.done).filter(k=>state.done[k]).map(k=>k.split('-').slice(0,2).join('-'))).size;document.getElementById('statsWeeks').innerHTML=levels.map((_,i)=>`<div class="stats-week"><strong>Settimana ${i+1}</strong><div class="track"><div style="width:${percent(i+1)}%"></div></div><small>${percent(i+1)}%</small></div>`).join('');}
function renderAll(){renderHome();renderPlan();renderJournal();renderStats();}
function save(){recalcMinutes();try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(e){console.error('Impossibile salvare i progressi',e);alert('Non è stato possibile salvare i dati sul dispositivo. Esporta i progressi per sicurezza.');}renderAll();}
function toggleTask(w,d,i){const k=key(w,d,i);if(state.done[k])delete state.done[k];else state.done[k]=true;save();}
function showScreen(name){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===name));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.screen===name));window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>showScreen(t.dataset.screen)));
document.getElementById('menuBtn').addEventListener('click',()=>showScreen('plan'));
document.getElementById('prevWeek').onclick=()=>{currentWeek=Math.max(1,currentWeek-1);renderAll();};
document.getElementById('nextWeek').onclick=()=>{currentWeek=Math.min(12,currentWeek+1);renderAll();};
function showModal(html){document.getElementById('modalContent').innerHTML=html;document.getElementById('modal').classList.add('open');document.getElementById('modal').setAttribute('aria-hidden','false');}
document.getElementById('closeModal').onclick=()=>{document.getElementById('modal').classList.remove('open');document.getElementById('modal').setAttribute('aria-hidden','true');};
document.getElementById('modal').onclick=e=>{if(e.target.id==='modal')document.getElementById('closeModal').click();};
function setTimer(min){stopTimer();timerSeconds=min*60;timerRemaining=timerSeconds;updateTimer();document.querySelectorAll('.timer-presets button').forEach(b=>b.classList.toggle('selected',+b.dataset.min===min));document.getElementById('timerMode').textContent='CONCENTRAZIONE';document.getElementById('timerSub').textContent='Tempo per una sola attività';}
function updateTimer(){const m=Math.floor(timerRemaining/60),s=timerRemaining%60;document.getElementById('timerDisplay').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');}
function stopTimer(){if(timerInterval)clearInterval(timerInterval);timerInterval=null;timerRunning=false;const b=document.getElementById('startTimer');if(b)b.textContent='Riprendi';}
function tickTimer(){timerRemaining=Math.max(0,Math.ceil((timerDeadline-Date.now())/1000));updateTimer();if(timerRemaining<=0){stopTimer();document.getElementById('timerMode').textContent='SESSIONE COMPLETATA';document.getElementById('timerSub').textContent='Ben fatto. Prenditi una pausa.';document.getElementById('startTimer').textContent='Completato';try{navigator.vibrate?.([150,80,150]);}catch(e){}}}
document.getElementById('startTimer').onclick=()=>{if(timerRunning){timerRemaining=Math.max(0,Math.ceil((timerDeadline-Date.now())/1000));stopTimer();updateTimer();return;}if(timerRemaining<=0){timerRemaining=timerSeconds;updateTimer();}timerRunning=true;document.getElementById('startTimer').textContent='Pausa';timerDeadline=Date.now()+timerRemaining*1000;timerInterval=setInterval(tickTimer,250);};
document.getElementById('resetTimer').onclick=()=>{setTimer(timerSeconds/60);};
document.querySelectorAll('.timer-presets button').forEach(b=>b.onclick=()=>setTimer(+b.dataset.min));
document.querySelectorAll('.rating button').forEach(b=>b.onclick=()=>{selectedRating=+b.dataset.v;document.querySelectorAll('.rating button').forEach(x=>x.classList.toggle('chosen',x===b));});
document.getElementById('saveJournal').onclick=()=>{const note=document.getElementById('focusNote').value.trim();state.journals.push({date:new Date().toLocaleDateString('it-IT'),rating:selectedRating,note});save();document.getElementById('focusNote').value='';document.getElementById('journalSaved').textContent='Nota salvata sul dispositivo.';};
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
document.getElementById('exportData').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mind-gym-progressi.json';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);};
document.getElementById('resetData').onclick=()=>{if(confirm('Vuoi davvero cancellare tutti i progressi e le note? Questa operazione non si può annullare.')){localStorage.removeItem(STORAGE_KEY);location.reload();}};
function reviewWeek(){const p=percent(currentWeek),isCurrent=currentWeek===state.week;showModal(`<span class="eyebrow">CHECK-IN SETTIMANALE</span><h2>Come sta andando?</h2><p>Hai completato il ${p}% delle attività di questa settimana.</p><div class="task-description"><strong>Il carico ti è sembrato gestibile?</strong><p>Considera attenzione, stanchezza e tempo disponibile. Non devi forzarti ad aumentare.</p></div><button class="primary-btn full" id="manageableYes" ${p<70||!isCurrent?'disabled':''}>Sì, è stato gestibile</button><button class="secondary-btn full" id="manageableNo">No, preferisco ripetere</button><p class="muted">${!isCurrent?'Stai consultando una settimana precedente: torna alla settimana corrente per avanzare.':p<70?'Per avanzare servono almeno il 70% delle attività completate. Puoi comunque ripetere il livello.':'Avanzi soltanto se hai completato almeno il 70% e confermi che il carico è stato gestibile.'}</p>`);document.getElementById('manageableYes').onclick=()=>{if(p>=70&&currentWeek===state.week&&currentWeek<12){currentWeek++;state.week=currentWeek;save();document.getElementById('closeModal').click();}else if(currentWeek===12&&currentWeek===state.week&&p>=70){document.getElementById('closeModal').click();showScreen('stats');}};document.getElementById('manageableNo').onclick=()=>{document.getElementById('closeModal').click();showScreen('plan');};}
const reviewButton=document.createElement('button');reviewButton.className='primary-btn full';reviewButton.textContent='Valuta la settimana';reviewButton.onclick=reviewWeek;document.querySelector('#plan .note-box').after(reviewButton);
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('Service worker non registrato:',err)));}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;document.getElementById('installBtn').hidden=false;});
document.getElementById('installBtn').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;document.getElementById('installBtn').hidden=true;}else alert('Da Chrome: menu ⋮ → Installa app oppure Aggiungi a schermata Home.');};
renderAll();setTimer(20);
