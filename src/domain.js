import {defaultState,initialSchedule,PROGRAM_VERSION,DEFAULT_GOAL,LOAD_GUIDE_VERSION,WEEKLY_PLAN_VERSION,STRENGTH_PLAN_VERSION,KIT_PLATES,WATER_GOAL,LOAD_GUIDES,templates as currentTemplates,exercises as currentExercises} from './data.js';
export const TZ='America/Sao_Paulo';
export const uid=()=>globalThis.crypto?.randomUUID?.()??String(Date.now())+'-'+Math.random().toString(36).slice(2);
export const dateKey=(time=Date.now())=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(time));
export const shiftDate=(key,n)=>{const d=new Date(key+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
export const weekday=key=>new Date(key+'T12:00:00Z').getUTCDay();
export const weekStart=key=>shiftDate(key,-((weekday(key)+6)%7));
export const cycleWeek=(s,key=dateKey())=>s.cycleStart?Math.min(4,Math.max(1,Math.floor((Date.parse(key)-Date.parse(s.cycleStart))/604800000)+1)):1;
export const canAdvance=(s,key=dateKey())=>!!s.cycleStart&&key>=shiftDate(s.cycleStart,14)&&!s.active;
export const effectiveSets=(s,item,key=dateKey())=>cycleWeek(s,key)<=2||!s.fullSets||!s.programConfirmedOn||key<s.programConfirmedOn?Math.min(2,item.sets):item.sets;
export const plannedPhase=(s,key=dateKey())=>s.programConfirmedOn&&key>=s.programConfirmedOn?'regular':'adaptation';
function programPosition(key){return Math.floor(Date.parse(weekStart(key))/604800000)*3+Math.max(0,[1,3,5].indexOf(weekday(key)))}
export function alternatingTemplate(key,anchor){let first=anchor;while(![1,3,5].includes(weekday(first)))first=shiftDate(first,1);const delta=programPosition(key)-programPosition(first);return ((delta%2)+2)%2===0?'a':'b'}
function archivedSchedule(s,key){return (s.scheduleHistory??[]).findLast(h=>key>=h.from&&key<h.until)}
export function eventsFor(s,key){
 const archived=archivedSchedule(s,key),schedule=archived?.schedule??s.schedule,anchor=archived?.anchor??s.programAnchor??s.scheduleSince??key;
 const recurrences=schedule.filter(e=>(archived||key>=(s.scheduleSince??key)||!e.managed)&&e.day===weekday(key)&&!s.exceptions.some(x=>x.date===key&&x.sourceId===e.id)).map(e=>({...e,templateId:e.alternate?alternatingTemplate(key,anchor):e.templateId,date:key,sourceId:e.id}));
 const explicit=s.exceptions.filter(e=>e.date===key&&!e.deleted);
 const manualWorkout=[...recurrences,...explicit].some(e=>e.type==='workout'&&!e.managed);
 return [...recurrences.filter(e=>!(manualWorkout&&e.managed&&['workout','rest'].includes(e.type))),...explicit]
 .filter(e=>e.type!=='workout'||s.templates.some(t=>t.id===e.templateId)||(s.sessions??[]).some(a=>a.date===key&&a.templateId===e.templateId));
}
function archiveSchedule(s,key){
 s.scheduleHistory??=[];
 if(s.scheduleSince&&s.scheduleSince<key)s.scheduleHistory.push({from:s.scheduleSince,until:key,anchor:s.programAnchor??s.scheduleSince,schedule:structuredClone(s.schedule)});
 s.scheduleSince=key;
}
const legacyManaged=e=>/^plan-[0-6]$|^walk-[0-6]$/.test(e.id);
function setProgramSchedule(s,phase,key){
 archiveSchedule(s,key);
 const previous=s.schedule;
 const plan=initialSchedule(phase).map(e=>{const matching=previous.find(x=>x.day===e.day&&x.type===e.type&&(x.managed||legacyManaged(x)));return matching?{...e,time:matching.time,reminder:matching.reminder}:e});
 const custom=previous.filter(e=>!e.managed&&!legacyManaged(e));
 s.schedule=[...plan.filter(e=>!custom.some(x=>x.id===e.id)),...custom];
 s.goals.workouts=5;
 s.goals.rest=2;
}
export function confirmProgram(s,key=dateKey()){
 if(s.programConfirmedOn)return false;
 if(!canAdvance(s,key))throw Error('Complete duas semanas de adaptação e finalize a sessão em andamento antes de avançar.');
 setProgramSchedule(s,'regular',key);s.programConfirmedOn=key;s.fullSets=true;return true;
}
export function restartProgram(s,key=dateKey()){
 if(s.active)throw Error('Finalize a sessão atual antes de reiniciar o programa.');
 setProgramSchedule(s,'adaptation',key);s.cycleStart=null;s.programAnchor=key;s.programConfirmedOn=null;s.fullSets=false;
}
function migrateLoadGuide(old){
 if(old.loadGuideVersion===LOAD_GUIDE_VERSION)return old;
 const s=structuredClone(old);
 if(!s.equipment.plates.length)s.equipment.plates=structuredClone(KIT_PLATES);
 s.loadGuideVersion=LOAD_GUIDE_VERSION;
 return s;
}
function migrateWeeklyPlan(old,key){
 if(old.weeklyPlanVersion===WEEKLY_PLAN_VERSION)return old;
 const s=structuredClone(old);
 if(!s.templates.some(t=>t.id==='recovery'))s.templates.push(structuredClone(currentTemplates.find(t=>t.id==='recovery')));
 setProgramSchedule(s,s.programConfirmedOn&&key>=s.programConfirmedOn?'regular':'adaptation',key);
 if(s.goals.walks===1&&s.goals.minutes===25){s.goals.walks=0;s.goals.minutes=0}
 s.weeklyPlanVersion=WEEKLY_PLAN_VERSION;
 return s;
}
// Instala as fichas novas (peito, martelo, abdômen com peso e corda) guardando as antigas em "Fichas anteriores".
function migrateStrengthPlan(old,key){
 if(old.strengthPlanVersion===STRENGTH_PLAN_VERSION)return old;
 const s=structuredClone(old),builtIn=new Set(currentTemplates.map(t=>t.id)),previous=s.templates.filter(t=>['a','b'].includes(t.id));
 refreshExercises(s);
 s.archivedTemplates=[...(s.archivedTemplates??[]),...structuredClone(previous)];
 const loads=new Map(previous.flatMap(t=>t.items).filter(i=>i.load>0).map(i=>[i.exerciseId,i]));
 s.templates=[...structuredClone(currentTemplates).map(t=>({...t,items:t.items.map(i=>{const mine=loads.get(i.exerciseId);return mine?{...i,load:mine.load,reference:mine.reference}:i})})),...s.templates.filter(t=>!builtIn.has(t.id))];
 setProgramSchedule(s,s.programConfirmedOn&&key>=s.programConfirmedOn?'regular':'adaptation',key);
 ropeInsteadOfWalk(s,key);
 s.strengthPlanVersion=STRENGTH_PLAN_VERSION;
 return s;
}
function refreshExercises(s){const byId=new Map(currentExercises.map(e=>[e.id,e]));s.exercises=[...s.exercises.map(e=>byId.has(e.id)?structuredClone(byId.get(e.id)):e),...currentExercises.filter(e=>!s.exercises.some(x=>x.id===e.id)).map(e=>structuredClone(e))]}
// Caminhadas já registradas ficam no histórico; só o que está planejado daqui para a frente vira corda.
function ropeInsteadOfWalk(s,key){
 for(const e of [...s.schedule,...s.exceptions.filter(e=>e.date>=key)])if(e.type==='walk'&&!e.managed&&/^caminhada/i.test(e.title??'')){e.title='Pular corda';e.minutes=Math.min(e.minutes||10,10)}
 if(!s.goals.walks&&!s.goals.minutes){s.goals.walks=2;s.goals.minutes=20}
 const a=s.activeWalk;if(a&&!a.rounds){const duration=Math.min(elapsed(a.timer),(a.planned||25)*60000);if(duration>=60000)s.walks.push({id:a.id,date:a.date,duration,planned:a.planned,distance:a.distanceGps>0?a.distanceGps:null,notes:''});s.activeWalk=null}
}
export function migrateState(old,key=dateKey()){
 if(!old)return defaultState(key);
 if(old.programVersion===PROGRAM_VERSION)return migrateStrengthPlan(migrateWeeklyPlan(migrateLoadGuide(old),key),key);
 if(old.version!==1||!old.profile||!Array.isArray(old.templates)||!Array.isArray(old.schedule)||!Array.isArray(old.exercises))throw Error('Versão de dados incompatível.');
 const s=structuredClone(old);s.archivedTemplates=[...(s.archivedTemplates??[]),...s.templates.filter(t=>['a','b'].includes(t.id)).map(t=>structuredClone(t))];
 // Preserve old sessions (including active snapshots), custom fichas, exceptions, measures and settings.
 refreshExercises(s);
 s.templates=[...structuredClone(currentTemplates.filter(t=>!['recovery','abs'].includes(t.id)||!s.templates.some(x=>x.id===t.id))),...s.templates.filter(t=>!['a','b'].includes(t.id))];
 s.profile={...s.profile};
 if(!s.profile.goal||/emagrecimento|redução de gordura/i.test(s.profile.goal))s.profile.goal=DEFAULT_GOAL;
 s.profileReview=true;
 s.scheduleHistory??=[];setProgramSchedule(s,'adaptation',key);
 s.programVersion=PROGRAM_VERSION;s.programAnchor=key;s.programConfirmedOn=null;s.cycleStart=null;s.fullSets=false;
 // Personal walking records and custom scheduled activities are retained.
 s.goals.walks=0;s.goals.minutes=0;ropeInsteadOfWalk(s,key);s.strengthPlanVersion=STRENGTH_PLAN_VERSION;s.weeklyPlanVersion=WEEKLY_PLAN_VERSION;
 return migrateLoadGuide(s);
}
export const elapsed=(timer,now=Date.now())=>Math.max(0,(timer.accumulated??0)+(timer.runningSince==null?0:now-timer.runningSince));
export const timerStart=(now=Date.now())=>({accumulated:0,runningSince:now});
export const timerPause=(t,now=Date.now())=>({accumulated:elapsed(t,now),runningSince:null});
export const timerResume=(t,now=Date.now())=>({...t,runningSince:t.runningSince??now});
export const sec=(ms)=>Math.max(0,Math.floor(ms/1000));
export const clock=(ms)=>{const n=sec(ms),h=Math.floor(n/3600),m=Math.floor(n/60)%60;return (h?h+':':'')+String(m).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
export const getExercise=(s,id)=>s.exercises.find(e=>e.id===id);
export function newSession(s,template,date=dateKey(),now=Date.now()){
  if(!s.cycleStart)s.cycleStart=date;
  return {id:uid(),templateId:template.id,name:template.name,date,startedAt:now,timer:timerStart(now),exerciseTimer:timerStart(now),index:0,paused:false,rest:null,side:0,draft:{},items:template.items.map(i=>({...structuredClone(i),sets:effectiveSets(s,i,date),exercise:structuredClone(getExercise(s,i.exerciseId)),records:[],skipped:false})),status:'active',light:!!template.light,warmup:template.warmup};
}
export const currentItem=a=>a?.items[a.index];
export const completedSets=a=>a.items.reduce((v,i)=>v+i.records.length,0);
export const totalSets=a=>a.items.reduce((v,i)=>v+i.sets,0);
export function completeSet(a,{reps,load,rir,quality},now=Date.now()){
  const i=currentItem(a);if(!i||a.paused||a.rest||i.records.length>=i.sets)return false;
  const record={reps:Number(reps),load:Number(load),rir:Number(rir),quality:!!quality,time:now};
  if(!Number.isFinite(record.reps)||record.reps<1||record.reps>999||!Number.isFinite(record.load)||record.load<0||record.load>1000||!Number.isFinite(record.rir)||record.rir<0||record.rir>10)return false;
  if(i.exercise.kind.startsWith('side')&&a.side===0){a.draft=record;a.side=1;a.exerciseTimer=timerStart(now);return 'side';}
  if(i.exercise.kind.startsWith('side'))record.left={...a.draft};
  i.records.push(record);a.side=0;a.draft={};a.rest={duration:i.rest*1000,timer:timerStart(now)};a.exerciseTimer=timerPause(a.exerciseTimer,now);return true;
}
export const restRemaining=(a,now=Date.now())=>a.rest?Math.max(0,a.rest.duration-elapsed(a.rest.timer,now)):0;
export function endRest(a,now=Date.now()){a.rest=null;const i=currentItem(a);if(i&&i.records.length>=i.sets&&a.index<a.items.length-1)a.index++;a.exerciseTimer=timerStart(now);a.side=0;}
export function pauseSession(a,now=Date.now()){a.paused=true;a.timer=timerPause(a.timer,now);a.exerciseTimer=timerPause(a.exerciseTimer,now);if(a.rest)a.rest.timer=timerPause(a.rest.timer,now)}
export function resumeSession(a,now=Date.now()){a.paused=false;a.timer=timerResume(a.timer,now);if(a.rest)a.rest.timer=timerResume(a.rest.timer,now);else a.exerciseTimer=timerResume(a.exerciseTimer,now)}
export function finishSession(s,status='completed',difficulty=null,notes='',now=Date.now()){const a=s.active;if(!a)return null;const report={...structuredClone(a),status,duration:elapsed(a.timer,now),difficulty,notes,endedAt:now};s.sessions.push(report);s.active=null;s.lastReport=report.id;return report}
// Resume only the exact session selected. Other sessions require an explicit switch.
export function sessionStartDecision(s,templateId,date=dateKey()){
 return !s.active?'start':s.active.templateId===templateId&&s.active.date===date?'resume':'conflict';
}
export function startWorkout(s,templateId,date=dateKey(),{confirmSwitch=false,now=Date.now()}={}){
 const template=s.templates.find(t=>t.id===templateId);
 if(!template||!template.items.length||template.items.some(i=>!getExercise(s,i.exerciseId)))throw Error('Ficha indisponível ou com exercícios inválidos.');
 const decision=sessionStartDecision(s,templateId,date);
 if(decision==='resume'||(decision==='conflict'&&!confirmSwitch))return {decision,session:s.active};
 let previous=null;
 if(decision==='conflict'){
  const complete=s.active.items.every(i=>i.records.length>=i.sets);
  previous=finishSession(s,complete?'completed':'cancelled',null,'Encerrado ao confirmar a troca de ficha. Séries registradas preservadas.',now);
 }
 s.active=newSession(s,template,date,now);
 return {decision:'started',session:s.active,previous};
}
export function restoreOriginalTemplates(s){
 const ids=new Set(currentTemplates.map(t=>t.id));
 s.archivedTemplates??=[];
 s.archivedTemplates.push(...s.templates.filter(t=>ids.has(t.id)).map(t=>structuredClone(t)));
 s.templates=[...structuredClone(currentTemplates),...s.templates.filter(t=>!ids.has(t.id))];
}
export const weekStats=(s,key=dateKey())=>{const start=weekStart(key),end=shiftDate(start,6);const sessions=s.sessions.filter(x=>x.date>=start&&x.date<=end&&x.status==='completed');const walks=s.walks.filter(x=>x.date>=start&&x.date<=end);return {sessions:sessions.length,walks:walks.length,minutes:Math.floor(walks.reduce((n,w)=>n+w.duration,0)/60000),sets:sessions.reduce((n,a)=>n+completedSets(a),0),duration:sessions.reduce((n,a)=>n+a.duration,0)}};
export function strengthStats(s,key=dateKey()){
 const completed=s.sessions.filter(a=>a.status==='completed').sort((a,b)=>a.date.localeCompare(b.date)||(a.endedAt??0)-(b.endedAt??0));
 const start=weekStart(key),end=shiftDate(start,6),byExercise=new Map();let reps=0;
 for(const a of completed){for(const i of a.items){
  if(i.exercise.kind.toLowerCase().includes('time'))continue;
  const records=i.records.flatMap(r=>r.left?[r.left,r]:[r]);
  if(a.date>=start&&a.date<=end)reps+=records.reduce((n,r)=>n+r.reps,0);
  if(!records.length)continue;
  const best=records.reduce((r,x)=>x.load>r.load||x.load===r.load&&x.reps>r.reps?x:r);
  let stat=byExercise.get(i.exerciseId);
  if(!stat){stat={id:i.exerciseId,name:i.exercise.name,bestLoad:best.load,bestReps:best.reps,firstLoad:best.load,lastLoad:best.load,lastReps:best.reps,date:a.date};byExercise.set(i.exerciseId,stat)}
  else {if(best.load>stat.bestLoad||best.load===stat.bestLoad&&best.reps>stat.bestReps){stat.bestLoad=best.load;stat.bestReps=best.reps}stat.lastLoad=best.load;stat.lastReps=best.reps;stat.date=a.date}
 }}
 return {reps,records:[...byExercise.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.name.localeCompare(b.name))};
}
export function progression(item){return !item.light&&item.sets>0&&!item.skipped&&item.records.length===item.sets&&item.records.every(r=>r.reps>=item.max&&r.quality&&r.rir>=2&&r.rir<=3&&(!r.left||(r.left.reps>=item.max&&r.left.quality&&r.left.rir>=2&&r.left.rir<=3)))}
export function balanced(plates,base,target,count=1,max=0){
 const ceiling=Math.min(target,max>0?max:Infinity);if(base>ceiling)return null;
 const cap=Math.min(50000,Math.max(0,Math.floor((ceiling-base)*100+0.00001))),nodes=Array(cap+1).fill(null);nodes[0]={prev:null,weight:0,count:0};
 const pairs=plates.filter(p=>Number(p.weight)>0&&Number(p.qty)>=2*count).slice(0,12);
 for(const p of pairs){let remaining=Math.min(100,Math.floor(Number(p.qty)/(2*count))),block=1;const cents=Math.round(Number(p.weight)*200);
  if(cents<=0)continue;while(remaining>0){const n=Math.min(block,remaining),cost=cents*n;for(let v=cap;v>=cost;v--)if(!nodes[v]&&nodes[v-cost])nodes[v]={prev:nodes[v-cost],weight:Number(p.weight),count:n};remaining-=n;block*=2}}
 let best=cap;while(best>0&&!nodes[best])best--;const side=new Map();for(let p=nodes[best];p?.prev;p=p.prev)side.set(p.weight,(side.get(p.weight)||0)+p.count);
 return {load:Math.round((base+best/100)*100)/100,side:[...side].map(([weight,count])=>({weight,count}))}
}
// Enumerate smallest distinct plate-only loads for simultaneously assembled, symmetric dumbbells.
export function plateCombinations(plates,count=2,limit=12){
 if(!Number.isInteger(count)||count<1||count>2)return [];
 let combos=[{load:0,side:[]}];
 for(const p of plates){
  const cents=Math.round(Number(p.weight)*200),n=Math.min(100,Math.floor(Number(p.qty)/(2*count)));
  if(!Number.isFinite(cents)||cents<=0||!Number.isFinite(n)||n<1)continue;
  const unique=new Map();
  for(const c of combos)for(let j=0;j<=n;j++){
   const key=Math.round(c.load*100)+cents*j;
   if(!unique.has(key))unique.set(key,{load:key/100,side:j?[...c.side,{weight:Number(p.weight),count:j}]:c.side});
  }
  combos=[...unique.values()].sort((a,b)=>a.load-b.load).slice(0,limit+1);
 }
 return combos.filter(c=>c.load>0).slice(0,limit);
}
// Suggestions are plate-only until the empty handle including collars has a known mass.
export function exerciseLoadGuide(s,item){
 const plan=LOAD_GUIDES[item.exerciseId];
 if(!plan)return null;
 if(!plan.count)return {count:0,choices:[]};
 const e=s.equipment,base=Number(e.handleWeight)>0?Number(e.handleWeight):null,max=Number(e.maxLoad)>0?Number(e.maxLoad):null;
 if(Number(e.handles)<plan.count)return {...plan,base,max,unavailable:true,choices:[]};
 if(base!==null&&max!==null&&base>max)return {...plan,base,max,unavailable:true,choices:[]};
 const make=(target)=>{
  const maximum=max!==null?Math.max(0,max-(base??0)):0;
  const goal=target>0&&max!==null?Math.min(target,maximum):target;
  const combo=balanced(e.plates,0,goal,plan.count);
  return {...combo,requested:target,total:base===null?null:Math.round((base+combo.load)*100)/100};
 };
 const choices=[make(plan.plateTarget)];
 if(plan.alternative!=null){const alt=make(plan.alternative);if(alt.load>choices[0].load)choices.push(alt)}
 return {...plan,base,max,choices};
}
/** Carga sugerida a partir do que foi registrado: a última sessão ou, se já houver séries hoje, a de agora. */
export function loadAdvice(s,item){
 const plan=LOAD_GUIDES[item.exerciseId],kind=getExercise(s,item.exerciseId)?.kind??item.exercise?.kind??'';
 if(!plan?.count||item.light||kind.toLowerCase().includes('time'))return null;
 const past=item.records?.length?item:[...s.sessions].sort((a,b)=>b.endedAt-a.endedAt).flatMap(a=>a.items).find(i=>i.exerciseId===item.exerciseId&&i.records.length);
 if(!past)return null;
 const sides=past.records.flatMap(r=>r.left?[r,r.left]:[r]),from=Math.max(...sides.map(r=>r.load)),reps=Math.min(...sides.filter(r=>r.load===from).map(r=>r.reps));
 if(!from)return null;
 const base=Number(s.equipment.handleWeight)||0,max=Number(s.equipment.maxLoad)||Infinity;
 const options=[{load:0,side:[]},...plateCombinations(s.equipment.plates,plan.count,60)].map(c=>({...c,load:Math.round((c.load+base)*100)/100})).filter(c=>c.load<=max);
 const same=options.find(c=>c.load===from)??{load:from,side:null},result=(direction,c)=>({direction,from,reps,load:c.load,side:c.side});
 if(reps<item.min){
  // Estimativa de Epley: carga com que o topo da faixa ainda deixa duas repetições de sobra.
  const goal=from*(1+reps/30)/(1+(item.max+2)/30),lower=options.filter(c=>c.load<from),pick=lower.filter(c=>c.load<=goal).at(-1)??lower[0];
  return pick?result('down',pick):result('keep',same);
 }
 const next=options.find(c=>c.load>from);
 return s.programConfirmedOn&&next&&past.records.every(r=>r.load===from)&&progression({...past,min:item.min,max:item.max})?result('up',next):result('keep',same);
}
// Corda: preparação, rodadas de pulo e descansos, tudo derivado do cronômetro (sobrevive a recarregar a página).
export const ROPE_PREP=10;
export const ropeTotal=a=>a.rounds*a.work+(a.rounds-1)*a.rest;
export function ropeState(a,now=Date.now()){
 const t=elapsed(a.timer,now)/1000-ROPE_PREP,total=ropeTotal(a);
 if(t<0)return {phase:'prep',round:1,left:-t,active:0,jumped:0};
 if(t>=total)return {phase:'done',round:a.rounds,left:0,active:total,jumped:a.rounds*a.work};
 const lap=a.work+a.rest,n=Math.floor(t/lap),x=t-n*lap,jumping=x<a.work;
 return {phase:jumping?'jump':'rest',round:n+(jumping?1:2),left:jumping?a.work-x:lap-x,active:t,jumped:n*a.work+Math.min(x,a.work)};
}
export const newRope=(rounds,work,rest,date=dateKey(),now=Date.now())=>({id:uid(),date,kind:'rope',rounds,work,rest,timer:timerStart(now)});
export function finishRope(s,{jumps=null,notes=''}={},now=Date.now()){
 const a=s.activeWalk;if(!a)return null;const st=ropeState(a,now);
 const record={id:a.id,date:a.date,kind:'rope',duration:Math.round(st.active*1000),jumped:Math.floor(st.jumped),rounds:a.rounds,work:a.work,rest:a.rest,complete:st.phase==='done',jumps,notes};
 s.walks.push(record);s.activeWalk=null;return record;
}
export const asNumber=(v,min=0,max=1e5)=>v!==''&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
export function validateBackup(data){
 const s=data?.state??data;const fail=()=>{throw Error('Backup inválido ou versão não suportada.')};
 if(!s||s.version!==1||!s.profile||!s.settings||!s.equipment||!s.goals)fail();
 const str=(v,max=12000)=>typeof v==='string'&&v.length<=max;const day=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v));
 const arrays=['exercises','templates','schedule','exceptions','sessions','walks','measures','habits'];for(const k of arrays)if(!Array.isArray(s[k])||s[k].length>10000)fail();
 if((s.profile.age!=null&&asNumber(s.profile.age,1,120)==null)||(s.profile.weight!=null&&asNumber(s.profile.weight,1,500)==null)||(s.profile.height!=null&&asNumber(s.profile.height,50,250)==null)||!str(s.profile.name,100)||!['dark','light'].includes(s.settings.theme)||['workouts','walks','minutes','rest'].some(k=>asNumber(s.goals[k],k==='workouts'?1:0,2000)==null))fail();
 const validEx=e=>e&&typeof e.id==='string'&&typeof e.name==='string'&&['reps','side','time','sideTime'].includes(e.kind)&&Array.isArray(e.steps)&&Array.isArray(e.errors)&&Array.isArray(e.alt)&&Array.isArray(e.secondary)&&[...e.steps,...e.errors,...e.alt,...e.secondary].every(x=>str(x))&&str(e.muscle)&&str(e.equipment)&&str(e.difficulty)&&str(e.name,200)&&str(e.breathing)&&str(e.safety);
 const ids=new Set(s.exercises.map(e=>e.id));if(!s.exercises.every(validEx)||ids.size!==s.exercises.length)fail();
 const validItem=i=>i&&typeof i.exerciseId==='string'&&asNumber(i.sets,1,30)!=null&&asNumber(i.min,1,999)!=null&&asNumber(i.max,i.min,999)!=null&&asNumber(i.rest,0,900)!=null&&asNumber(i.load,0,1000)!=null;
 if(!s.templates.every(t=>t&&typeof t.id==='string'&&typeof t.name==='string'&&Array.isArray(t.items)&&t.items.every(i=>validItem(i)&&ids.has(i.exerciseId))))fail();
 const validTimer=t=>t&&Number.isFinite(t.accumulated)&&t.accumulated>=0&&(t.runningSince===null||Number.isFinite(t.runningSince));
 const validSession=a=>a&&typeof a.id==='string'&&typeof a.date==='string'&&validTimer(a.timer)&&Array.isArray(a.items)&&a.items.every(i=>validItem(i)&&validEx(i.exercise)&&Array.isArray(i.records)&&i.records.every(r=>asNumber(r.reps,1,999)!=null&&asNumber(r.load,0,1000)!=null));
 if(!s.sessions.every(a=>validSession(a)&&asNumber(a.duration,0,1e12)!=null&&['completed','cancelled'].includes(a.status)&&day(a.date))||s.active&&(!validSession(s.active)||!validTimer(s.active.exerciseTimer)||!Number.isInteger(s.active.index)||s.active.index<0||s.active.index>=s.active.items.length||s.active.rest&&(!validTimer(s.active.rest.timer)||asNumber(s.active.rest.duration,0,1e8)==null)))fail();
 if(!s.walks.every(w=>w&&typeof w.date==='string'&&asNumber(w.duration,0,86400000)!=null)||s.activeWalk&&(!validTimer(s.activeWalk.timer)||s.activeWalk.rounds!=null&&(asNumber(s.activeWalk.rounds,1,60)==null||asNumber(s.activeWalk.work,5,600)==null||asNumber(s.activeWalk.rest,0,600)==null)))fail();
 if(!s.measures.every(m=>m&&day(m.date)&&['weight','height','abdomen','waist','chest','arms','forearms','thighs','calves'].every(k=>m[k]==null||asNumber(m[k],.1,500)!=null)&&(!m.photo||typeof m.photo==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(m.photo))))fail();
 if(!s.habits.every(h=>h&&day(h.date)&&str(h.id,200)))fail();
 if(s.water!==undefined&&(!s.water||asNumber(s.water.goal,250,10000)==null||!s.water.days||typeof s.water.days!=='object'||Array.isArray(s.water.days)||!Object.entries(s.water.days).every(([k,v])=>day(k)&&v&&asNumber(v.ml,0,WATER_MAX)!=null&&asNumber(v.goal,250,10000)!=null)))fail();
 if(!s.schedule.every(e=>e&&typeof e.id==='string'&&asNumber(e.day,0,6)!=null&&['workout','walk','rest','custom'].includes(e.type)&&/^\d\d:\d\d$/.test(e.time))||!s.exceptions.every(e=>e&&day(e.date)&&str(e.id,200)&&(e.deleted||['workout','walk','rest','custom'].includes(e.type))))fail();
 if(!Array.isArray(s.equipment.plates)||!s.equipment.plates.every(p=>asNumber(p.weight,0.01,100)!=null&&asNumber(p.qty,1,100)!=null))fail();
 if(s.programVersion!=null&&s.programVersion!==PROGRAM_VERSION)fail();
 if(s.loadGuideVersion!=null&&s.loadGuideVersion!==LOAD_GUIDE_VERSION)fail();
 if(s.weeklyPlanVersion!=null&&s.weeklyPlanVersion!==WEEKLY_PLAN_VERSION)fail();
 if(s.strengthPlanVersion!=null&&s.strengthPlanVersion!==STRENGTH_PLAN_VERSION)fail();
 if(s.scheduleHistory!=null&&(!Array.isArray(s.scheduleHistory)||s.scheduleHistory.length>10000||!s.scheduleHistory.every(h=>h&&day(h.from)&&day(h.until)&&h.from<h.until&&day(h.anchor)&&Array.isArray(h.schedule)&&h.schedule.every(e=>e&&str(e.id,200)&&asNumber(e.day,0,6)!=null&&['workout','walk','rest','custom'].includes(e.type)))))fail();
 if(s.archivedTemplates!=null&&(!Array.isArray(s.archivedTemplates)||s.archivedTemplates.length>1000||!s.archivedTemplates.every(t=>t&&str(t.id,200)&&str(t.name,200)&&Array.isArray(t.items)&&t.items.every(validItem))))fail();
 if(s.programVersion===PROGRAM_VERSION&&(!day(s.programAnchor)||s.programConfirmedOn!=null&&!day(s.programConfirmedOn)))fail();
 // Do not merge in the current programVersion when restoring a legacy backup before migration.
 return migrateState({...defaultState(),...structuredClone(s),programVersion:s.programVersion,loadGuideVersion:s.loadGuideVersion,weeklyPlanVersion:s.weeklyPlanVersion,strengthPlanVersion:s.strengthPlanVersion});
}
// Água: total e meta de cada dia, em ml. A meta fica gravada no dia para que mudá-la não reescreva o passado.
export const WATER_MAX=15000;
export const waterGoal=s=>s.water?.goal??WATER_GOAL;
export function waterDay(s,key=dateKey()){
 const saved=s.water?.days?.[key],old=saved?null:s.habits.filter(h=>h.date===key&&h.water!=null).at(-1);
 const ml=saved?.ml??Math.round((old?.water??0)*1000),goal=key===dateKey()?waterGoal(s):saved?.goal??waterGoal(s);
 return {date:key,ml,goal,done:ml>=goal,left:Math.max(0,goal-ml)};
}
export function setWater(s,ml,key=dateKey()){
 const day=waterDay(s,key);s.water??={goal:WATER_GOAL,days:{}};
 s.water.days[key]={ml:Math.max(0,Math.min(WATER_MAX,Math.round(ml))),goal:day.goal};
 return {...waterDay(s,key),reached:!day.done&&waterDay(s,key).done};
}
export const addWater=(s,ml,key=dateKey())=>setWater(s,waterDay(s,key).ml+ml,key);
export function setWaterGoal(s,goal,key=dateKey()){s.water??={goal:WATER_GOAL,days:{}};s.water.goal=goal;if(s.water.days[key])s.water.days[key].goal=goal}
/** Dias seguidos com a meta batida; hoje só conta depois de batida, sem quebrar a sequência antes disso. */
export function waterStreak(s,key=dateKey()){let k=waterDay(s,key).done?key:shiftDate(key,-1),n=0;while(n<3650&&waterDay(s,k).done){n++;k=shiftDate(k,-1)}return n}
