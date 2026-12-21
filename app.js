'use strict';

const days = [
  {name:'Lunedì',items:[['🧪','QuLTRA · Flussi esterni','Scegli un obiettivo concreto: esplora o implementa un singolo aspetto dei flussi esterni.','focus'],['📖','Lettura','Leggi con calma e poi richiama tre idee senza guardare il testo.','light']]},
  {name:'Martedì',items:[['⚛️','Quantum hardware · Teoria','Segui una lezione del corso. Prendi appunti essenziali, senza trascrivere tutto.','focus'],['✓','Quiz di ripasso','Rispondi senza consultare gli appunti; poi rivedi gli errori.','light']]},
  {name:'Mercoledì',items:[['🧪','QuLTRA · Flussi esterni','Riprendi il lavoro con un piccolo obiettivo verificabile.','focus'],['♟️','Scacchi · Tattica','Fai pochi puzzle con calma: calcola prima di muovere.','light']]},
  {name:'Giovedì',items:[['⚛️','Quantum hardware · Teoria','Prosegui il corso e prova a spiegare un concetto con parole tue.','focus'],['📖','Lettura','Una sessione tranquilla, senza obiettivi di velocità.','light']]},
  {name:'Venerdì',items:[['🧪','QuLTRA · Revisione','Rivedi ciò che hai fatto, annota risultati e prossimo passo.','focus'],['♟️','Scacchi · Analisi','Rivedi una partita e cerca un momento decisionale importante.','light']]},
  {name:'Sabato',items:[['🧪','QuLTRA · Blocco principale','Dedica un blocco al lavoro più importante sui flussi esterni.','focus'],['⚛️','Quantum hardware · Studio','Una lezione o un argomento del corso, con una pausa tra i blocchi.','focus'],['♟️','Scacchi · Tattica','Allenamento breve e ragionato.','light'],['📖','Lettura','Leggi per piacere e annota un pensiero interessante.','light']]},
  {name:'Domenica',items:[['⚛️','Quantum hardware · Ripasso','Riprendi i concetti della settimana e prova i quiz.','focus'],['🧪','QuLTRA · Consolidamento','Riordina appunti, risultati e prossime attività.','focus'],['📖','Lettura e memoria','Richiama ciò che ricordi e scrivi tre idee.','light'],['✦','Revisione settimanale','Valuta il carico e scegli se ripetere o avanzare.','light']]}
];
const levelMinutes = [20,25,30,35,40,45,50,55];
const STORAGE_KEY = 'mindgym-v1';
function load(){
  try { const s=JSON.parse(localStorage.getItem(STORAGE_KEY)); if(s&&typeof s==='object') return {week:Math.min(8,Math.max(1,Number(s.week)||1)),done:s.done||{},journals:Array.isArray(s.journals)?s.journals:[],minutes:Number(s.minutes)||0}; }
  catch(e) { console.warn('Dati locali non leggibili:',e); }
  return {week:1,done:{},journals:[],minutes:0};
}
const state=load();
let currentWeek=state.week, selectedRating=3, timerSeconds=levelMinutes[currentWeek-1]*60, timerRemaining=timerSeconds, timerInterval=null, timerRunning=false, timerDeadline=0, deferredPrompt=null;
function key(w,d,i){return `w${w}-d${d}-i${i}`;}
function doneCount(w){let n=0;days.forEach((d,di)=>d.items.forEach((x,i)=>{if(state.done[key(w,di,i)])n++;}));return n;}
function totalCount(){return days.reduce((n,d)=>n+d.items.length,0);}
function percent(w){return Math.round(doneCount(w)/totalCount()*100);}
function todayIndex(){return (new Date().getDay()+6)%7;}
function fmtDate(){return new Intl.DateTimeFormat('it-IT',{weekday:'short',day:'numeric',month:'short'}).format(new Date());}
function recalcMinutes(){let total=0;Object.keys(state.done).forEach(k=>{if(!state.done[k])return;const m=k.match(/^w(\d+)-d(\d+)-i(\d+)$/);if(!m)return;const w=+m[1],d=+m[2],i=+m[3],item=days[d]?.items[i];if(item)total+=item[3]==='focus'?(levelMinutes[w-1]||0):10;});state.minutes=total;}
function renderHome(){
  document.getElementById('heroWeek').textContent=`Settimana ${currentWeek}`;
  document.getElementById('heroProgress').textContent=percent(currentWeek)+'%';
  document.getElementById('todayDate').textContent=fmtDate();
  const di=todayIndex(),d=days[di];document.getElementById('todayTitle').textContent=d.name;
  document.getElementById('todayCards').innerHTML=d.items.map((it,i)=>workoutHTML(it,currentWeek,di,i)).join('');
  document.getElementById('progressTitle').textContent=`Settimana ${currentWeek} di 8`;
  document.getElementById('progressSubtitle').textContent=percent(currentWeek)>=70?'Buon lavoro: valuta se il carico è stato gestibile.':'La base è la costanza, non la velocità.';
  document.getElementById('totalProgress').textContent=percent(currentWeek)+'%';
  document.getElementById('progressBar').style.width=percent(currentWeek)+'%';
  document.getElementById('levelDots').innerHTML=levelMinutes.map((_,i)=>`<span class="level-dot ${i+1<currentWeek?'passed':i+1===currentWeek?'current':''}">${i+1}</span>`).join('');
}
function workoutHTML(it,w,d,i){const k=key(w,d,i),done=!!state.done[k],min=it[3]==='focus'?levelMinutes[w-1]:10;return `<div class="workout"><div class="workout-icon">${it[0]}</div><div class="workout-main"><strong>${it[1]}</strong><small>${min} min · ${it[2]}</small></div><button class="check-btn ${done?'done':''}" onclick="toggleTask(${w},${d},${i})" aria-label="${done?'Segna da fare':'Completa'}">${done?'✓':'○'}</button></div>`;}
function renderPlan(){
  document.getElementById('planWeek').textContent=`Settimana ${currentWeek}`;
  document.getElementById('prevWeek').disabled=currentWeek===1;
  document.getElementById('nextWeek').disabled=currentWeek===8;
  document.getElementById('weekPlan').innerHTML=days.map((d,di)=>`<div class="day-card"><div class="day-head"><strong>${d.name}</strong><small>${d.items.filter((it,i)=>state.done[key(currentWeek,di,i)]).length}/${d.items.length} completate</small></div><div class="day-tasks">${d.items.map((it,i)=>`<div class="task-line"><span class="task-icon">${it[0]}</span><div><strong>${it[1]}</strong><small>${it[3]==='focus'?levelMinutes[currentWeek-1]+' min':'10–15 min'} · ${it[2]}</small></div><button class="${state.done[key(currentWeek,di,i)]?'done':''}" onclick="toggleTask(${currentWeek},${di},${i})" aria-label="Segna ${state.done[key(currentWeek,di,i)]?'da fare':'completata'}">${state.done[key(currentWeek,di,i)]?'✓':'○'}</button></div>`).join('')}</div></div>`).join('');
}
function renderJournal(){document.getElementById('journalEntries').innerHTML=state.journals.slice().reverse().map(e=>`<div class="entry"><strong>${escapeHtml(e.date)} · ${'★'.repeat(e.rating)}${'☆'.repeat(5-e.rating)}</strong><p>${escapeHtml(e.note||'Nessuna nota aggiunta.')}</p></div>`).join('')||'<p class="muted">Le tue riflessioni appariranno qui.</p>';}
function renderStats(){const all=Object.values(state.done).filter(Boolean).length;document.getElementById('statDone').textContent=all;document.getElementById('statMinutes').textContent=state.minutes||0;document.getElementById('statWeek').textContent=currentWeek+'/8';document.getElementById('statDays').textContent=new Set(Object.keys(state.done).filter(k=>state.done[k]).map(k=>k.split('-').slice(0,2).join('-'))).size;document.getElementById('statsWeeks').innerHTML=levelMinutes.map((_,i)=>`<div class="stats-week"><strong>Settimana ${i+1}</strong><div class="track"><div style="width:${percent(i+1)}%"></div></div><small>${percent(i+1)}%</small></div>`).join('');}
function renderAll(){renderHome();renderPlan();renderJournal();renderStats();}
function save(){recalcMinutes();try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(e){console.error('Impossibile salvare i progressi',e);alert('Non è stato possibile salvare i dati sul dispositivo. Esporta i progressi per sicurezza.');}renderAll();}
function toggleTask(w,d,i){const k=key(w,d,i);if(state.done[k])delete state.done[k];else state.done[k]=true;save();}
function showScreen(name){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===name));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.screen===name));window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>showScreen(t.dataset.screen)));
document.getElementById('menuBtn').addEventListener('click',()=>showScreen('plan'));
document.getElementById('prevWeek').onclick=()=>{currentWeek=Math.max(1,currentWeek-1);renderAll();};
document.getElementById('nextWeek').onclick=()=>{currentWeek=Math.min(8,currentWeek+1);renderAll();};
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
function reviewWeek(){const p=percent(currentWeek),isCurrent=currentWeek===state.week;showModal(`<span class="eyebrow">CHECK-IN SETTIMANALE</span><h2>Come sta andando?</h2><p>Hai completato il ${p}% delle attività di questa settimana.</p><div class="task-description"><strong>Il carico ti è sembrato gestibile?</strong><p>Considera attenzione, stanchezza e tempo disponibile. Non devi forzarti ad aumentare.</p></div><button class="primary-btn full" id="manageableYes" ${p<70||!isCurrent?'disabled':''}>Sì, è stato gestibile</button><button class="secondary-btn full" id="manageableNo">No, preferisco ripetere</button><p class="muted">${!isCurrent?'Stai consultando una settimana precedente: torna alla settimana corrente per avanzare.':p<70?'Per avanzare servono almeno il 70% delle attività completate. Puoi comunque ripetere il livello.':'Avanzi soltanto se hai completato almeno il 70% e confermi che il carico è stato gestibile.'}</p>`);document.getElementById('manageableYes').onclick=()=>{if(p>=70&&currentWeek===state.week&&currentWeek<8){currentWeek++;state.week=currentWeek;save();document.getElementById('closeModal').click();}else if(currentWeek===8&&currentWeek===state.week&&p>=70){document.getElementById('closeModal').click();showScreen('stats');}};document.getElementById('manageableNo').onclick=()=>{document.getElementById('closeModal').click();showScreen('plan');};}
const reviewButton=document.createElement('button');reviewButton.className='primary-btn full';reviewButton.textContent='Valuta la settimana';reviewButton.onclick=reviewWeek;document.querySelector('#plan .note-box').after(reviewButton);
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('Service worker non registrato:',err)));}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;document.getElementById('installBtn').hidden=false;});
document.getElementById('installBtn').onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;document.getElementById('installBtn').hidden=true;}else alert('Da Chrome: menu ⋮ → Installa app oppure Aggiungi a schermata Home.');};
renderAll();setTimer(levelMinutes[currentWeek-1]);
