import test from 'node:test';import assert from 'node:assert/strict';import {defaultState,templates,exercises} from '../src/data.js';import * as D from '../src/domain.js';import * as V from '../src/views.js';import * as P from '../src/pages.js';
const date='2026-12-15',first='2026-12-14',now=Date.UTC(2026,11,15,15,0),state=()=>defaultState(first);
test('A, B e C nunca reutilizam silenciosamente a sessão anterior',()=>{
 const s=state(),wed='2026-12-16',thu='2026-12-17';
 const a=D.startWorkout(s,'a',date,{now}).session;
 assert.equal(a.items[0].exerciseId,'floor');
 D.completeSet(a,{reps:10,load:2.5,rir:3,quality:true},now+1000);
 assert.equal(D.startWorkout(s,'a',date,{now:now+2000}).decision,'resume');
 assert.equal(D.startWorkout(s,'a',wed,{now}).decision,'conflict');
 assert.equal(D.startWorkout(s,'b',wed,{now}).decision,'conflict');
 assert.equal(s.active.id,a.id);assert.equal(s.sessions.length,0);
 const b=D.startWorkout(s,'b',wed,{confirmSwitch:true,now:now+86400000}).session;
 assert.equal(b.items[0].exerciseId,'goblet');assert.equal(b.records,undefined);
 assert.notEqual(b.id,a.id);assert.equal(b.date,wed);assert.equal(D.completedSets(b),0);
 assert.equal(s.sessions[0].id,a.id);assert.equal(s.sessions[0].status,'cancelled');
 assert.equal(s.sessions[0].items[0].records[0].load,2.5);
 D.finishSession(s,'completed',null,'',now+86410000);
 const c=D.startWorkout(s,'recovery',thu,{now:now+172800000}).session;
 assert.deepEqual(c.items.map(i=>i.exerciseId),['bird','deadbug']);assert.equal(c.light,true);
 assert.equal(s.sessions.length,2);assert.equal(s.sessions[1].templateId,'b');
 assert.equal(D.completedSets(c),0);
});
test('troca confirmada conserva uma sessão totalmente concluída',()=>{
 const s=state(),a=D.startWorkout(s,'recovery',date,{now}).session;
 for(const i of a.items)i.records=Array.from({length:i.sets},()=>({reps:8,load:0,rir:3,quality:true}));
 const n=D.startWorkout(s,'b',D.shiftDate(date,1),{confirmSwitch:true,now:now+10000});
 assert.equal(n.previous.status,'completed');assert.equal(D.completedSets(n.previous),2);
 assert.equal(n.session.templateId,'b');
});
test('dashboard oferece ficha programada e não um botão de retomada incorreto',()=>{
 const s=state();D.startWorkout(s,'a',first,{now});
 const h=V.dashboard(s,date);
 assert.match(h,/data-action="start" data-id="recovery">Iniciar Treino C/);
 assert.match(h,/Bird dog/);assert.doesNotMatch(h,/Retomar Treino A/);
 assert.match(V.sessionDayContext(s,date),/Abrir Treino C de hoje/);
 assert.match(V.dashboard(s,first),/data-action="resume" data-id="a">Retomar Treino A/);
});
test('restauração de A/B/C arquiva fichas divergentes, elimina duplicatas e mantém histórico',()=>{
 const s=state();s.templates.find(t=>t.id==='b').items=structuredClone(s.templates[0].items);
 s.templates.push(structuredClone(s.templates.find(t=>t.id==='recovery')));
 s.templates.push({...structuredClone(s.templates[0]),id:'personal'});
 const old=D.startWorkout(s,'b',date,{now}).session;
 D.finishSession(s,'completed',null,'',now+1000);
 D.restoreOriginalTemplates(s);
 assert.deepEqual(s.templates.map(t=>t.id),['a','b','recovery','personal']);
 assert.equal(s.templates.find(t=>t.id==='b').items[0].exerciseId,'goblet');
 assert.equal(s.sessions[0].id,old.id);assert.equal(s.sessions[0].items[0].exerciseId,'floor');
 assert.equal(s.archivedTemplates.length,4);
});
test('perfil inicial privado, fichas e biblioteca sem histórico fictício',()=>{const s=state();assert.equal(s.profile.age,null);assert.equal(s.profile.weight,null);assert.equal(s.profile.height,null);assert.equal(s.profileReview,true);assert.equal(s.sessions.length,0);assert.equal(s.walks.length,0);assert.equal(s.templates[0].items.reduce((n,i)=>n+i.sets,0),14);assert.equal(s.templates[1].items.reduce((n,i)=>n+i.sets,0),17);assert.equal(s.exercises.length,25);assert.match(s.profile.goal,/força/);assert.ok(!/emagrecimento|redução de gordura/i.test(s.profile.goal))});
test('seleção automática da adaptação no fuso São Paulo, A/B alterna entre semanas',()=>{const s=state();assert.equal(D.dateKey(Date.UTC(2026,11,16,1)),date);assert.equal(D.weekStart(date),first);const training=Array.from({length:14},(_,i)=>D.shiftDate(first,i)).flatMap(day=>D.eventsFor(s,day).filter(e=>e.type==='workout'));assert.deepEqual(training.map(e=>e.date),['2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25']);assert.deepEqual(training.map(e=>e.templateId),['a','recovery','b','recovery','a','b','recovery','a','recovery','b']);assert.equal(D.eventsFor(s,date).find(e=>e.type==='workout').templateId,'recovery');assert.deepEqual(D.eventsFor(s,'2026-12-19').map(e=>e.type),['rest']);assert.deepEqual(D.eventsFor(s,'2026-12-20').map(e=>e.type),['rest'])});
test('agenda exceção e reagendamento preserva recorrência',()=>{const s=state();s.exceptions.push({id:'x',date:first,sourceId:'program-1',deleted:true},{id:'y',date:'2026-12-16',type:'workout',templateId:'a',time:'11:00'});assert.equal(D.eventsFor(s,first).some(e=>e.type==='workout'),false);assert.deepEqual(D.eventsFor(s,'2026-12-16').filter(e=>e.type==='workout').map(e=>e.templateId),['a']);assert.equal(D.eventsFor(s,'2026-12-21').find(e=>e.type==='workout').templateId,'b')});
test('adaptação mantém 2 séries por 2 semanas e exige confirmação explícita',()=>{const s=state();s.cycleStart=first;assert.equal(D.cycleWeek(s,first),1);const week2=D.shiftDate(first,7),week3=D.shiftDate(first,14);assert.equal(D.cycleWeek(s,week2),2);assert.equal(D.effectiveSets(s,templates[0].items[0],week2),2);assert.throws(()=>D.confirmProgram(s,week2),/duas semanas/);assert.equal(D.effectiveSets(s,templates[0].items[0],week3),2);assert.equal(D.eventsFor(s,D.shiftDate(week3,1)).find(e=>e.type==='workout').templateId,'recovery');assert.equal(D.confirmProgram(s,week3),true);assert.equal(s.goals.workouts,5);assert.equal(s.goals.rest,2);assert.equal(D.effectiveSets(s,templates[0].items[0],week3),3);assert.equal(D.effectiveSets(s,templates[0].items[0],week2),2);assert.deepEqual(Array.from({length:7},(_,i)=>D.eventsFor(s,D.shiftDate(week3,i))).flat().filter(e=>e.type==='workout').map(e=>[D.weekday(e.date),e.templateId]),[[1,'a'],[2,'b'],[3,'recovery'],[4,'a'],[5,'b']]);assert.equal(D.eventsFor(s,week2).find(e=>e.type==='workout').templateId,'b');assert.equal(D.confirmProgram(s,week3),false)});
test('sessão usa snapshot e cronômetro real',()=>{const s=state(),a=D.newSession(s,s.templates[0],date,now);s.templates[0].items[0].load=90;assert.equal(a.items[0].load,0);assert.equal(D.totalSets(a),12);assert.equal(D.elapsed(a.timer,now+2000),2000);assert.equal(D.completeSet(a,{reps:10,load:2.5,rir:2,quality:true},now+2500),true);assert.equal(a.items[0].records[0].load,2.5);assert.equal(D.restRemaining(a,now+3500),119000);assert.equal(D.completedSets(a),1)});
test('unilateral exige os dois lados',()=>{const s=state(),a=D.newSession(s,s.templates[0],date,now);a.index=1;assert.equal(D.completeSet(a,{reps:12,load:3,rir:2,quality:true},now),'side');assert.equal(D.completedSets(a),0);assert.equal(a.side,1);assert.equal(D.completeSet(a,{reps:11,load:2,rir:3,quality:true},now+1000),true);assert.equal(D.completedSets(a),1);assert.equal(a.items[1].records[0].left.reps,12);assert.equal(a.items[1].records[0].reps,11)});
test('pausa e retomada não contam tempo pausado',()=>{const s=state(),a=D.newSession(s,s.templates[0],date,now);D.completeSet(a,{reps:12,load:2,rir:2,quality:true},now+1000);D.pauseSession(a,now+2000);assert.equal(D.elapsed(a.timer,now+9000),2000);assert.equal(D.restRemaining(a,now+9000),119000);D.resumeSession(a,now+9000);assert.equal(D.restRemaining(a,now+10000),118000)});
test('serialização recupera estado e cronômetros após reinício',()=>{const s=state();s.active=D.newSession(s,s.templates[0],date,now);D.completeSet(s.active,{reps:12,load:2,rir:2,quality:true},now+2000);const restored=D.validateBackup(JSON.parse(JSON.stringify({state:s})));assert.equal(D.completedSets(restored.active),1);assert.equal(D.restRemaining(restored.active,now+12000),110000)});
test('fim do descanso avança quando série final é concluída',()=>{const s=state(),a=D.newSession(s,s.templates[0],date,now);for(let j=0;j<2;j++){D.completeSet(a,{reps:12,load:2,rir:2,quality:true},now+j*100000);D.endRest(a,now+j*100000+90000)}assert.equal(a.index,1)});
test('prancha e cronômetro específico',()=>{const s=state(),a=D.newSession(s,s.templates[1],date,now);a.index=6;assert.equal(a.items[6].exercise.kind,'time');assert.equal(D.elapsed(a.exerciseTimer,now+25000),25000);D.completeSet(a,{reps:25,load:0,rir:2,quality:true},now+25000);assert.equal(a.items[6].records[0].reps,25)});
test('finalização, relatório e histórico semanal',()=>{const s=state();s.active=D.newSession(s,s.templates[1],date,now);D.completeSet(s.active,{reps:12,load:4,rir:2,quality:true},now+5000);const a=D.finishSession(s,'completed',4,'Bem',now+10000);assert.equal(a.duration,10000);assert.equal(s.active,null);assert.equal(D.weekStats(s,date).sessions,1);assert.equal(D.weekStats(s,date).sets,1);assert.match(P.report(s,a),/Agachamento goblet/)});
test('caminhada e distância de GPS',()=>{const s=state();s.walks.push({id:'w',date,duration:1500000,distance:2,planned:25});assert.equal(D.weekStats(s,date).minutes,25);assert.equal(D.weekStats(s,date).walks,1);assert.ok(Math.abs(D.distanceKm({lat:0,lon:0},{lat:0,lon:1})-111.195)<.1)});
test('progressão requer todas as séries, alvo, qualidade e RIR',()=>{const item={sets:2,max:12,records:[{reps:12,quality:true,rir:2},{reps:12,quality:true,rir:3}]};assert.equal(D.progression(item),true);item.records[1].quality=false;assert.equal(D.progression(item),false)});
test('distribuição equilibrada respeita dois halteres e limite',()=>{const r=D.balanced([{weight:2,qty:4},{weight:1,qty:4}],1,8,2,6);assert.equal(r.load,5);assert.deepEqual(r.side,[{weight:2,count:1}]);assert.equal(D.balanced([{weight:2,qty:2}],1,10,2).load,1)});
test('backup rejeita formato, carga e imagens não permitidos',()=>{assert.throws(()=>D.validateBackup({}));const s=state();s.measures.push({date,photo:'data:image/svg+xml;base64,AAAA'});assert.throws(()=>D.validateBackup(s));s.measures=[];assert.equal(D.validateBackup(s).profile.weight,null);s.templates[0].items[0].load=-10;assert.throws(()=>D.validateBackup(s))});
test('entradas escapadas e gráficos sem valores simulados',()=>{const s=state();s.profile.name='<img src=x onerror=alert(1)>';assert.ok(V.dashboard(s).includes('&lt;img'));assert.ok(!V.dashboard(s).includes('<img src=x'));assert.match(P.history(s,{range:'30'}),/Nenhum treino/);assert.match(P.evolution(s,{}),/Sem dados/);assert.match(P.cardio(s),/Nenhuma caminhada/)});
test('telas principais renderizam com dados iniciais',()=>{const s=state();for(const view of [V.dashboard,V.workouts,P.profile,P.equipment,P.habits,P.cardio])assert.ok(view(s).includes('class="card'));assert.ok(V.library(s,{}).includes('Supino'));assert.ok(P.agenda(s,{date,month:true}).includes('Agenda'));s.active=D.newSession(s,s.templates[0],date,now);assert.ok(V.session(s).includes('Concluir série'));});

test('fichas têm exercícios, séries, repetições e descansos exatos, sem carga inicial presumida',()=>{
 const s=state();const simplify=t=>t.items.map(i=>[i.exerciseId,i.sets,i.min,i.max,i.rest]);
 assert.deepEqual(simplify(s.templates[0]),[['floor',3,8,12,120],['row',3,8,12,120],['shoulder',2,8,12,120],['lateral',2,12,15,60],['curl',2,10,12,90],['triceps',2,10,15,90]]);
 assert.deepEqual(simplify(s.templates[1]),[['goblet',3,8,12,120],['rdl',3,8,12,120],['lunge',2,8,12,120],['bridge',2,10,15,90],['calf',3,12,20,60],['crunch',2,12,15,60],['plank',2,20,40,60]]);
 assert.ok(s.templates.every(t=>t.warmup>=5&&t.warmup<=10&&t.items.every(i=>i.load===0)));
});
test('alternância começa por A na primeira data planejada após instalação no meio da semana',()=>{
 const s=defaultState(date);assert.equal(D.eventsFor(s,first).some(e=>e.type==='workout'),false);
 assert.equal(D.eventsFor(s,'2026-12-16').find(e=>e.type==='workout').templateId,'a');
 assert.equal(D.eventsFor(s,'2026-12-18').find(e=>e.type==='workout').templateId,'b');
 assert.equal(D.eventsFor(s,'2026-12-21').find(e=>e.type==='workout').templateId,'a');
});
test('migração não apaga sessões, medidas, fotos, fichas personalizadas, agendamentos e perfil',()=>{
 const legacy=state();delete legacy.programVersion;delete legacy.programAnchor;delete legacy.programConfirmedOn;delete legacy.profileReview;delete legacy.archivedTemplates;delete legacy.scheduleHistory;
 legacy.profile={...legacy.profile,name:'Perfil Teste',age:30,weight:70,height:175,goal:'Desenvolvimento muscular e redução de gordura'};
 legacy.schedule=[{id:'plan-1',day:1,type:'workout',templateId:'a',time:'11:00',minutes:45},{id:'custom-rec',day:6,type:'custom',title:'Compromisso',time:'12:00',minutes:20}];
 legacy.scheduleSince=first;legacy.templates[0].items[0].load=6;legacy.templates.push({...structuredClone(legacy.templates[0]),id:'custom',name:'Minha ficha'});
 legacy.active=D.newSession(legacy,legacy.templates[0],first,now);D.completeSet(legacy.active,{reps:11,load:6,rir:2,quality:true},now);D.finishSession(legacy,'completed',4,'Registro real de teste',now+10000);
 legacy.active=D.newSession(legacy,legacy.templates[1],date,now);D.completeSet(legacy.active,{reps:10,load:3,rir:2,quality:true},now);
 legacy.measures=[{id:'synthetic',date:first,weight:70,photo:'data:image/png;base64,AAAA'}];legacy.habits=[{id:'h',date:first,sleep:8}];legacy.walks=[{id:'w',date:first,duration:10000}];legacy.exceptions=[{id:'e',date:'2026-12-20',type:'custom',title:'Evento preservado'}];
 const before=structuredClone(legacy),up=D.migrateState(legacy,date);assert.deepEqual(legacy,before);assert.deepEqual(up.sessions,legacy.sessions);assert.deepEqual(up.active,legacy.active);assert.deepEqual(up.measures,legacy.measures);assert.deepEqual(up.habits,legacy.habits);assert.deepEqual(up.walks,legacy.walks);assert.deepEqual(up.exceptions,legacy.exceptions);assert.equal(up.profile.weight,70);assert.equal(up.profile.age,30);assert.equal(up.profileReview,true);assert.match(up.profile.goal,/ganhar força/i);assert.equal(up.cycleStart,null);assert.equal(up.fullSets,false);assert.equal(up.archivedTemplates[0].items[0].load,6);assert.equal(up.templates[0].items[0].load,0);assert.ok(up.templates.some(t=>t.id==='custom'));assert.ok(up.schedule.some(e=>e.id==='custom-rec'));assert.equal(D.eventsFor(up,first).find(e=>e.type==='workout').time,'11:00');assert.equal(D.migrateState(up,date),up);
 const imported=D.validateBackup({state:legacy});assert.deepEqual(imported.sessions,legacy.sessions);assert.deepEqual(imported.active,legacy.active);assert.equal(imported.programVersion,2);
});
test('não confirma ciclo com sessão em andamento e reinício preserva histórico',()=>{
 const s=state();s.cycleStart=first;const key=D.shiftDate(first,14);s.active=D.newSession(s,s.templates[0],key,now);assert.throws(()=>D.confirmProgram(s,key));assert.throws(()=>D.restartProgram(s,key));D.finishSession(s,'completed',3,'',now+1000);D.confirmProgram(s,key);const sessions=structuredClone(s.sessions);
 D.restartProgram(s,D.shiftDate(key,2));assert.equal(s.programConfirmedOn,null);assert.equal(s.fullSets,false);assert.equal(s.goals.workouts,5);assert.equal(s.goals.rest,2);assert.deepEqual(s.sessions,sessions);
});
test('indicadores de força registram somente sessões concluídas, ambos lados e sem segundos de prancha',()=>{
 const s=state();s.active=D.newSession(s,s.templates[0],first,now);D.completeSet(s.active,{reps:10,load:3,rir:2,quality:true},now);D.finishSession(s,'completed',3,'',now+1000);
 s.active=D.newSession(s,s.templates[0],date,now+5000);s.active.index=1;D.completeSet(s.active,{reps:9,load:4,rir:2,quality:true},now+5000);D.completeSet(s.active,{reps:10,load:5,rir:2,quality:true},now+6000);D.finishSession(s,'completed',3,'',now+7000);
 s.active=D.newSession(s,s.templates[1],date,now+8000);s.active.index=6;D.completeSet(s.active,{reps:30,load:0,rir:2,quality:true},now+9000);D.finishSession(s,'completed',3,'',now+10000);
 const out=D.strengthStats(s,date);assert.equal(out.reps,29);assert.equal(out.records.length,2);assert.equal(out.records.find(e=>e.id==='row').bestLoad,5);
 assert.equal(s.templates[0].items[1].load,0);
 assert.match(V.dashboard(s),/Força e desempenho/);assert.match(V.dashboard(s),/Recuperação e evolução corporal/);
});
test('dados pessoais ausentes não exibem peso fictício e formulário aceita cadastro local',()=>{
 const s=state();assert.match(V.dashboard(s),/Atualize seu perfil privado/);assert.match(V.dashboard(s),/Não informado/);assert.ok(!V.dashboard(s).includes('0 kg'));assert.match(P.evolution(s,{}),/Não informado/);assert.match(P.profile(s),/Confirme seus dados pessoais/);
 s.profile.age=25;s.profile.height=172;s.profile.weight=68;s.profileReview=false;assert.match(V.dashboard(s),/68 kg/);assert.equal(D.validateBackup(s).profile.weight,68);
});

test('kit confirmado com 19 kg de anilhas e todas as sete montagens dos dois halteres',()=>{
 const s=state(),p=s.equipment.plates;assert.deepEqual(p,[{weight:1.25,qty:4},{weight:1.5,qty:4},{weight:2,qty:4}]);assert.equal(p.reduce((n,x)=>n+x.weight*x.qty,0),19);
 const combos=D.plateCombinations(p,2);assert.deepEqual(combos.map(c=>c.load),[2.5,3,4,5.5,6.5,7,9.5]);
 for(const c of combos){assert.equal(c.side.reduce((n,x)=>n+2*x.count*x.weight,0),c.load);for(const x of c.side)assert.ok(x.count*4<=p.find(y=>y.weight===x.weight).qty)}
 assert.match(P.equipment(s),/19 kg de anilhas no total/);assert.match(P.equipment(s),/9,5 kg em anilhas/);
});
test('montagem sugerida usa os dois lados e não presume massa da barra',()=>{
 const s=state(),i=s.templates[0].items[0];
 let g=D.exerciseLoadGuide(s,i);assert.equal(g.count,2);assert.equal(g.choices[0].load,2.5);assert.deepEqual(g.choices[0].side,[{weight:1.25,count:1}]);assert.equal(g.choices[0].total,null);
 assert.match(V.loadGuideMarkup(s,i,true),/1 × 1,25 kg em cada lado/);assert.ok(!V.loadGuideMarkup(s,i,true).includes('use-load-guide'));
 s.equipment.handleWeight=.8;g=D.exerciseLoadGuide(s,i);assert.equal(g.choices[0].total,3.3);assert.match(V.loadGuideMarkup(s,i,true),/Usar 3,3 kg/);
 s.equipment.maxLoad=3;g=D.exerciseLoadGuide(s,i);assert.equal(g.choices[0].load,0);assert.equal(g.choices[0].total,.8);assert.ok(g.choices[0].total<=3);
 s.equipment.maxLoad=.5;assert.equal(D.exerciseLoadGuide(s,i).unavailable,true);
 s.equipment.maxLoad=0;s.equipment.handles=1;assert.equal(D.exerciseLoadGuide(s,i).unavailable,true);
 assert.equal(D.exerciseLoadGuide(s,s.templates[0].items[1]).count,1);
});
test('guia oferece barra vazia, alternativas conservadoras e peso corporal',()=>{
 const s=state(),a=s.templates[0].items,b=s.templates[1].items;
 assert.deepEqual(D.exerciseLoadGuide(s,a[2]).choices.map(c=>c.load),[0,2.5]);assert.deepEqual(D.exerciseLoadGuide(s,a[3]).choices.map(c=>c.load),[0]);assert.deepEqual(D.exerciseLoadGuide(s,b[0]).choices.map(c=>c.load),[0,2.5]);assert.equal(D.exerciseLoadGuide(s,b[0]).bodyOption,true);
 assert.equal(D.exerciseLoadGuide(s,b[2]).count,0);assert.match(V.loadGuideMarkup(s,b[2]),/peso corporal/);
 s.equipment.plates=[];assert.equal(D.exerciseLoadGuide(s,a[0]).choices[0].load,0);assert.match(V.loadGuideMarkup(s,a[0]),/adaptado ao inventário/);
 s.active=D.newSession(s,s.templates[0],date,now);const output=V.session(s);assert.match(output,/Montagem sugerida/);assert.match(output,/Sem anilhas/);assert.match(output,/name="load" type="number" value=""/);
});
test('migração de inventário não reinicia ciclo, altera cargas editadas ou registra séries',()=>{
 const old=state();delete old.loadGuideVersion;old.equipment.plates=[];old.cycleStart=first;old.fullSets=true;old.programConfirmedOn=D.shiftDate(first,14);old.templates[0].items[0].load=3.25;old.active=D.newSession(old,old.templates[0],date,now);D.completeSet(old.active,{reps:10,load:3.25,rir:2,quality:true},now);
 const before=structuredClone(old),s=D.migrateState(old,date);assert.deepEqual(old,before);assert.deepEqual(s.equipment.plates,state().equipment.plates);for(const k of ['cycleStart','fullSets','programConfirmedOn','templates','active','sessions','profile','schedule'])assert.deepEqual(s[k],old[k]);assert.deepEqual(D.validateBackup(old).equipment.plates,s.equipment.plates);
 s.equipment.plates=[];assert.equal(D.migrateState(s,date),s);assert.deepEqual(D.validateBackup(s).equipment.plates,[]);
 old.equipment.plates=[{weight:3,qty:4}];assert.deepEqual(D.migrateState(old,date).equipment.plates,old.equipment.plates);
});

test('Treino C é sessão leve real, com instruções, cronômetro e sem progressão de carga',()=>{
 const s=state(),c=s.templates.find(t=>t.id==='recovery');assert.equal(c.light,true);assert.equal(c.items.length,2);assert.ok(c.items.every(i=>i.light&&i.load===0&&i.sets===1&&D.getExercise(s,i.exerciseId).equipment==='Peso corporal'));
 const a=D.newSession(s,c,'2026-12-15',now);assert.equal(a.light,true);assert.equal(D.totalSets(a),2);s.active=a;assert.match(V.session(s),/Sessão leve de recuperação ativa/);assert.equal(D.progression({...a.items[0],records:[{reps:8,load:0,rir:2,quality:true,left:{reps:8,rir:2,quality:true}}]}),false);assert.equal(D.exerciseLoadGuide(s,a.items[0]).count,0);
});
test('migração da agenda antiga para 5 dias preserva ciclo confirmado, histórico, horário, fichas e sessão ativa',()=>{
 const old=state();delete old.weeklyPlanVersion;old.templates=old.templates.filter(t=>t.id!=='recovery');old.cycleStart=first;old.fullSets=true;old.programConfirmedOn=D.shiftDate(first,14);
 old.schedule=[{id:'program-1',day:1,type:'workout',templateId:'a',time:'11:30',minutes:45,managed:true},{id:'program-3',day:3,type:'rest',title:'Recuperação',time:'10:00',minutes:0,managed:true},{id:'program-walk-6',day:6,type:'walk',title:'Caminhada opcional',time:'16:00',minutes:25,managed:true},{id:'custom-test',day:2,type:'custom',title:'Compromisso',time:'15:00',minutes:30}];
 old.goals={workouts:4,rest:3,walks:1,minutes:25};old.templates[0].items[0].sets=4;const key='2026-12-29';old.active=D.newSession(old,old.templates[0],key,now);
 const before=structuredClone(old),s=D.migrateState(old,key);assert.deepEqual(old,before);assert.equal(s.programConfirmedOn,old.programConfirmedOn);assert.equal(s.cycleStart,old.cycleStart);assert.equal(s.fullSets,true);assert.deepEqual(s.active,old.active);assert.deepEqual(s.sessions,old.sessions);assert.equal(s.templates[0].items[0].sets,4);assert.equal(s.templates.filter(t=>t.id==='recovery').length,1);assert.equal(s.goals.workouts,5);assert.equal(s.goals.rest,2);assert.equal(s.schedule.find(e=>e.id==='program-1').time,'11:30');assert.equal(s.schedule.some(e=>e.id==='custom-test'),true);assert.deepEqual(D.eventsFor(s,'2027-01-02').map(e=>e.type),['rest']);assert.equal(D.eventsFor(s,'2026-12-19').find(e=>e.type==='walk').title,'Caminhada opcional');assert.equal(D.eventsFor(s,'2026-12-30').find(e=>e.type==='workout').templateId,'recovery');assert.equal(D.migrateState(s,key),s);assert.equal(D.validateBackup({state:s}).weeklyPlanVersion,s.weeklyPlanVersion);
});

test('cabeçalho do treino mostra data brasileira, plano do dia e sessão diferente sem alterar agenda',()=>{
 const s=state(),a=D.newSession(s,s.templates[0],date,now);s.active=a;
 const h=V.sessionDayContext(s,date);
 assert.match(h,/Terça-feira, 15 de dezembro de 2026/i);assert.match(h,/Programado:/);assert.match(h,/Treino C/);assert.match(h,/Sessão atual: Treino A/);assert.match(h,/v1\.5\.0/);
 const out=V.session(s);assert.ok(out.indexOf('session-day')<out.indexOf('Montagem sugerida'));assert.ok(out.indexOf('Montagem sugerida')<out.indexOf('Demonstração esquemática'));assert.match(out,/1 × 1,25 kg em cada lado/);
 assert.match(V.sessionDayContext(s,'2026-12-19'),/Descanso ou atividade livre/);assert.match(V.sessionDayContext(s,'2026-12-19'),/Sessão iniciada em/);
 assert.equal(s.active.id,a.id);assert.equal(s.sessions.length,0);
});
