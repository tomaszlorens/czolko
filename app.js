const state={mode:"teams",teams:[],teamIndex:0,round:1,maxRounds:5,duration:60,remaining:60,timerId:null,score:0,used:new Set(),words:[],current:null,category:"",difficulty:"all",roundScores:[],lastResults:[]};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const screens=["home-screen","setup-screen","admin-screen","play-screen","round-end-screen","results-screen"];
function show(id){screens.forEach(x=>$("#"+x).classList.toggle("active",x===id));window.scrollTo(0,0)}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function loadWords(){try{const r=await fetch("./words.json");if(!r.ok)throw Error();const base=await r.json();state.baseWords=base;const saved=localStorage.getItem("czolko-words-v1");state.words=saved?JSON.parse(saved):base;if(!Array.isArray(state.words))throw Error("Nieprawidłowa baza")}catch(e){if(!state.words.length)$("#current-word").textContent="Nie udało się wczytać haseł";}}
function getCategories(){return [...new Set(state.words.map(w=>w.category))].sort((a,b)=>a.localeCompare(b,"pl"))}
function renderCategories(){const cats=getCategories();$("#category-list").innerHTML=cats.map((c,i)=>`<label class="category-option"><input type="checkbox" value="${escapeHtml(c)}" ${i<Math.min(8,cats.length)?"checked":""}><span>${escapeHtml(c)}</span></label>`).join("")}
function renderTeamInputs(){const n=Number($("#team-count").value);$("#team-names").innerHTML=Array.from({length:n},(_,i)=>`<input aria-label="Nazwa drużyny ${i+1}" maxlength="20" value="Drużyna ${i+1}" data-team-name="${i}">`).join("")}
function openSetup(mode){state.mode=mode;$("#setup-title").textContent=mode==="teams"?"Gra drużynowa":"Klasyczne Czółko";$("#team-settings").classList.toggle("hidden",mode!=="teams");$("#team-turn").classList.toggle("hidden",mode!=="teams");renderCategories();if(mode==="teams")renderTeamInputs();show("setup-screen")}
function selectedWords(){const cats=$$("#category-list input:checked").map(x=>x.value);return state.words.filter(w=>(!cats.length||cats.includes(w.category))&&(state.difficulty==="all"||w.difficulty===state.difficulty))}
function startGame(){const pool=selectedWords();if(!pool.length){alert("Wybierz przynajmniej jedną kategorię i sprawdź poziom trudności.");return}state.pool=pool;state.used=new Set();state.teamIndex=0;state.round=1;state.maxRounds=state.mode==="teams"?Number($("#round-count").value):1;state.duration=Number($("#round-duration").value);state.teams=state.mode==="teams"?$$("[data-team-name]").map((x,i)=>({name:x.value.trim()||`Drużyna ${i+1}`,score:0})): [{name:"Wynik",score:0}];state.roundScores=[];state.lastResults=[];startTurn()}
function nextWord(){const available=state.pool.filter(w=>!state.used.has(w.word));if(!available.length){state.used.clear()}const list=state.pool.filter(w=>!state.used.has(w.word));const w=list[Math.floor(Math.random()*list.length)];state.used.add(w.word);state.current=w;$("#current-word").textContent=w.word;$("#word-category").textContent=w.category}
function startTurn(){clearInterval(state.timerId);state.remaining=state.duration;state.score=0;state.lastResults=[];document.body.classList.toggle("forehead-mode",state.mode==="forehead");$("#timer").textContent=state.remaining;$("#timer").classList.remove("urgent");$("#live-score").textContent=state.score+" pkt";$("#round-label").textContent=state.mode==="teams"?`RUNDA ${state.round} / ${state.maxRounds}`:"CZÓŁKO";$("#team-turn").textContent=state.mode==="teams"?state.teams[state.teamIndex].name:"PRZYŁÓŻ TELEFON DO CZOŁA";$("#team-controls").classList.toggle("hidden",state.mode!=="teams");$("#forehead-controls").classList.toggle("hidden",state.mode!=="forehead");$("#enable-tilt").classList.toggle("hidden",state.mode!=="forehead");$("#play-hint").textContent=state.mode==="teams"?"Podpowiadaj bez używania hasła ani jego części.":"Przechyl telefon w dół, aby zatwierdzić. Przechyl w górę, aby pominąć. Możesz też użyć przycisków.";nextWord();show("play-screen");state.timerId=setInterval(()=>{state.remaining--;$("#timer").textContent=state.remaining;if(state.remaining<=10)$("#timer").classList.add("urgent");if(state.remaining<=0)endTurn()},1000)}
function mark(correct){if(correct){state.score++;state.teams[state.mode==="teams"?state.teamIndex:0].score++}$("#live-score").textContent=state.score+" pkt";state.lastResults.push({word:state.current.word,correct});nextWord()}
function endTurn(){clearInterval(state.timerId);$("#round-points").textContent=state.score;$("#round-summary").textContent=`${state.lastResults.filter(x=>!x.correct).length} pominiętych haseł. Łącznie ${state.lastResults.length} prób.`;show("round-end-screen")}
function next(){if(state.mode==="forehead"){showResults();return}if(state.teamIndex<state.teams.length-1){state.teamIndex++;startTurn();return}state.teamIndex=0;state.round++;if(state.round>state.maxRounds){showResults();return}startTurn()}
function showResults(){clearInterval(state.timerId);const sorted=[...state.teams].sort((a,b)=>b.score-a.score);$("#final-scores").innerHTML=sorted.map((t,i)=>`<div class="score-row"><span>${i+1}. ${escapeHtml(t.name)}</span><b>${t.score} pkt</b></div>`).join("");show("results-screen")}
function quit(){clearInterval(state.timerId);if(confirm("Zakończyć bieżącą grę?"))show("home-screen")}
$$("[data-mode]").forEach(b=>b.addEventListener("click",()=>openSetup(b.dataset.mode)));
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.go)));
$("#team-count").addEventListener("change",renderTeamInputs);$("#select-all-categories").addEventListener("click",()=>{$$("#category-list input").forEach(x=>x.checked=true)});
$("#start-game").addEventListener("click",()=>{state.difficulty=$("#difficulty").value;startGame()});
$("#correct-word").addEventListener("click",()=>mark(true));$("#skip-word").addEventListener("click",()=>mark(false));
$("#forehead-correct").addEventListener("click",()=>mark(true));$("#forehead-skip").addEventListener("click",()=>mark(false));
$("#next-round").addEventListener("click",next);$("#quit-game").addEventListener("click",quit);$("#play-again").addEventListener("click",()=>openSetup(state.mode));
let tiltReady=false,tiltArmed=false,tiltCandidate=0,tiltSamples=0,tiltBaseline=null;
async function enableTilt(){
 if(typeof DeviceOrientationEvent==="undefined"){alert("Ta przeglądarka nie obsługuje czujnika ruchu. Użyj przycisków na ekranie.");return}
 try{
  if(typeof DeviceOrientationEvent.requestPermission==="function"){
   const permission=await DeviceOrientationEvent.requestPermission();
   if(permission!=="granted")throw Error("Brak zgody na czujnik");
  }
  window.removeEventListener("deviceorientation",onTilt);
  tiltReady=true;tiltArmed=false;tiltCandidate=0;tiltSamples=0;tiltBaseline=null;
  window.addEventListener("deviceorientation",onTilt);
  $("#enable-tilt").textContent="Przechylenie aktywne ✓";
 }catch(e){alert("Nie udało się włączyć czujnika. Możesz nadal używać przycisków.")}
}
function onTilt(e){
 if(!tiltReady||state.mode!=="forehead"||!$("#play-screen").classList.contains("active"))return;
 const angle=Number(screen.orientation?.angle ?? window.orientation ?? 0);
 const isLandscape=window.innerWidth>window.innerHeight;
 let value=isLandscape?e.gamma:e.beta;
 if(isLandscape&&((angle%360+360)%360)===270)value=-value;
 if(value===null||value===undefined)return;

 // Ustal pozycję bazową telefonu po aktywacji czujnika.
 if(tiltBaseline===null){tiltBaseline=value;tiltArmed=true;return}
 const delta=value-tiltBaseline;

 // Po każdym geście wróć w okolice pozycji bazowej, aby uzbroić następny.
 if(Math.abs(delta)<10){tiltArmed=true;tiltSamples=0;tiltCandidate=0;return}
 if(!tiltArmed)return;

 // Ruch o co najmniej 25 stopni, potwierdzony w 3 kolejnych odczytach.
 if(Math.abs(delta)<25){tiltSamples=0;return}
 const direction=delta>0?1:-1;
 if(direction!==tiltCandidate){tiltCandidate=direction;tiltSamples=1;return}
 tiltSamples++;
 if(tiltSamples>=3){
  tiltArmed=false;tiltSamples=0;
  mark(direction>0);
 }
}
$("#enable-tilt").addEventListener("click",enableTilt);

// Panel zarządzania bazą haseł
let editingWord=null;
function persistWords(){localStorage.setItem("czolko-words-v1",JSON.stringify(state.words));}
function refreshAdminFilters(){
 const cats=getCategories();$("#category-suggestions").innerHTML=cats.map(c=>'<option value="'+escapeHtml(c)+'"></option>').join("");
 const selected=$("#word-filter-category").value;
 $("#word-filter-category").innerHTML='<option value="">Wszystkie kategorie</option>'+cats.map(c=>'<option value="'+escapeHtml(c)+'">'+escapeHtml(c)+'</option>').join("");
 $("#word-filter-category").value=cats.includes(selected)?selected:"";
 $("#admin-total").textContent=state.words.length;$("#admin-categories").textContent=cats.length;
}
function renderAdminWords(){
 refreshAdminFilters();
 const q=$("#word-search").value.trim().toLocaleLowerCase("pl"),cat=$("#word-filter-category").value,diff=$("#word-filter-difficulty").value;
 const found=state.words.map((w,i)=>({...w,index:i})).filter(w=>(!q||w.word.toLocaleLowerCase("pl").includes(q))&&(!cat||w.category===cat)&&(!diff||w.difficulty===diff));
 const shown=found.slice(0,100);
 $("#admin-word-list").innerHTML=shown.length?shown.map(w=>'<div class="admin-word-row"><div class="admin-word-info"><strong>'+escapeHtml(w.word)+'</strong><small>'+escapeHtml(w.category)+' · '+escapeHtml(w.difficulty)+'</small></div><div class="admin-word-actions"><button data-edit-word="'+w.index+'" aria-label="Edytuj '+escapeHtml(w.word)+'" title="Edytuj">✎</button><button data-delete-word="'+w.index+'" aria-label="Usuń '+escapeHtml(w.word)+'" title="Usuń">×</button></div></div>').join(""):'<p class="admin-empty">Brak haseł pasujących do filtrów.</p>';
 $("#admin-list-count").textContent="Wyświetlono "+shown.length+" z "+found.length+" wyników"+(found.length>100?". Zawęź wyszukiwanie, aby zobaczyć kolejne.":".");
}
function resetWordForm(){editingWord=null;$("#word-form").reset();$("#word-difficulty").value="Średnie";$("#word-form-title").textContent="Dodaj hasło";$("#save-word").textContent="Dodaj hasło";$("#cancel-edit").classList.add("hidden")}
function openAdmin(){renderAdminWords();resetWordForm();show("admin-screen")}
$("#open-admin").addEventListener("click",openAdmin);
$("#word-form").addEventListener("submit",e=>{
 e.preventDefault();const word=$("#word-input").value.trim(),category=$("#word-category-input").value.trim(),difficulty=$("#word-difficulty").value;
 if(!word||!category)return;
 const duplicate=state.words.findIndex((w,i)=>w.word.toLocaleLowerCase("pl")===word.toLocaleLowerCase("pl")&&i!==editingWord);
 if(duplicate!==-1){alert("Takie hasło już istnieje w bazie.");return}
 const entry={word,category,difficulty};
 if(editingWord===null)state.words.push(entry);else state.words[editingWord]=entry;
 persistWords();renderAdminWords();renderCategories();resetWordForm();
});
$("#cancel-edit").addEventListener("click",resetWordForm);
$("#admin-word-list").addEventListener("click",e=>{
 const edit=e.target.closest("[data-edit-word]"),del=e.target.closest("[data-delete-word]");
 if(edit){const i=Number(edit.dataset.editWord),w=state.words[i];editingWord=i;$("#word-input").value=w.word;$("#word-category-input").value=w.category;$("#word-difficulty").value=w.difficulty;$("#word-form-title").textContent="Edytuj hasło";$("#save-word").textContent="Zapisz zmiany";$("#cancel-edit").classList.remove("hidden");$("#word-input").focus();return}
 if(del){const i=Number(del.dataset.deleteWord),w=state.words[i];if(confirm('Usunąć hasło "'+w.word+'"?')){state.words.splice(i,1);persistWords();if(editingWord===i)resetWordForm();renderAdminWords();renderCategories()}}
});
["#word-search","#word-filter-category","#word-filter-difficulty"].forEach(s=>$(s).addEventListener(s==="#word-search"?"input":"change",renderAdminWords));
$("#export-words").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(state.words,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="czolko-words.json";a.click();URL.revokeObjectURL(url)});
$("#import-words").addEventListener("click",()=>$("#import-file").click());
$("#import-file").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const parsed=JSON.parse(await file.text());if(!Array.isArray(parsed)||parsed.some(w=>!w||typeof w.word!=="string"||typeof w.category!=="string"||!["Łatwe","Średnie","Trudne"].includes(w.difficulty)))throw Error("Nieprawidłowy format");const seen=new Set();const clean=parsed.filter(w=>{const k=w.word.trim().toLocaleLowerCase("pl");if(!k||seen.has(k))return false;seen.add(k);w.word=w.word.trim();w.category=w.category.trim();return !!w.category});if(!clean.length)throw Error("Plik nie zawiera prawidłowych haseł");if(confirm("Zaimportować "+clean.length+" unikalnych haseł? Obecna baza zostanie zastąpiona.")){state.words=clean;persistWords();renderAdminWords();renderCategories();alert("Zaimportowano "+clean.length+" haseł.")}}catch(err){alert("Nie udało się zaimportować pliku: "+err.message)}e.target.value=""});
$("#reset-words").addEventListener("click",()=>{if(confirm("Przywrócić oryginalną bazę? Wszystkie lokalne zmiany zostaną utracone.")){state.words=[...state.baseWords];persistWords();renderAdminWords();renderCategories();resetWordForm()}});
loadWords().then(renderCategories);
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));