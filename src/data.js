const ex=(id,name,muscle,secondary,equipment,kind,steps,errors,alt,pose)=>({id,name,muscle,secondary,equipment,kind,difficulty:'Iniciante',steps:steps.split('|'),errors:errors.split('|'),breathing:'Expire durante o esforço e inspire na volta, sem prender a respiração.',safety:'Use carga leve, amplitude confortável e controle. Confira presilhas e estabilidade; interrompa se sentir dor ou mal-estar.',alt,pose});
export const exercises=[
ex('floor','Supino com halteres no chão','Peito',['Tríceps','Ombros'],'Halteres','reps','Deite com joelhos flexionados, pés firmes.|Segure os halteres sobre o peito, punhos neutros.|Desça os braços até tocar suavemente o chão e pressione para cima.','Abrir demais os cotovelos|Arquear a lombar',['push'],'press'),
ex('row','Remada unilateral','Costas',['Bíceps','Antebraços'],'Halteres','side','Afaste os pés, flexione quadris e apoie a mão livre na própria coxa.|Mantenha a coluna neutra e puxe o halter em direção ao quadril.|Desça devagar e repita do outro lado.','Girar o tronco|Puxar com impulso',['bentrow'],'row'),
ex('shoulder','Desenvolvimento de ombros','Ombros',['Tríceps'],'Halteres','reps','Fique em pé com pés firmes e halteres junto aos ombros.|Empurre para cima mantendo abdômen ativo.|Retorne com controle.','Arquear as costas|Forçar amplitude',['lateral'],'overhead'),
ex('curl','Rosca direta','Bíceps',['Antebraços'],'Halteres','reps','Em pé, braços próximos ao corpo e palmas à frente.|Flexione os cotovelos sem balançar o tronco.|Retorne lentamente.','Elevar os cotovelos|Balançar o corpo',['hammer','concentration'],'curl'),
ex('triceps','Tríceps francês','Tríceps',['Ombros'],'Halteres','reps','Segure um halter seguro com as duas mãos acima da cabeça.|Flexione os cotovelos, baixando o halter atrás da cabeça.|Estenda suavemente sem abrir os cotovelos.','Arquear a lombar|Abrir cotovelos',['skull'],'overhead'),
ex('lateral','Elevação lateral','Ombros',['Trapézio'],'Halteres','reps','Em pé, halteres ao lado do corpo e cotovelos levemente flexionados.|Eleve lateralmente até uma altura confortável, cerca dos ombros.|Desça de forma controlada.','Dar impulso|Encolher ombros',['reversefly'],'lateral'),
ex('crunch','Abdominal tradicional','Abdômen',[],'Peso corporal','reps','Deite com joelhos dobrados e pés no chão.|Contraia o abdômen e eleve levemente os ombros.|Retorne sem puxar o pescoço.','Puxar a cabeça|Subir todo o tronco',['reversecrunch'],'crunch'),
ex('plank','Prancha','Abdômen',['Ombros'],'Peso corporal','time','Apoie antebraços e pontas dos pés.|Alinhe ombros, quadris e tornozelos.|Respire normalmente e mantenha a posição.','Quadril muito alto|Lombar caída',['bird','sideplank'],'plank'),
ex('goblet','Agachamento goblet','Quadríceps',['Glúteos','Abdômen'],'Halteres / kettlebell','reps','Segure a carga junto ao peito.|Flexione quadris e joelhos, mantendo os pés firmes.|Suba empurrando o chão.','Joelhos colapsarem para dentro|Calcanhares levantarem',['sumo','squat'],'squat'),
ex('rdl','Levantamento terra romeno','Posterior de coxa',['Glúteos','Costas'],'Halteres / barra','reps','Segure os pesos à frente das coxas.|Leve os quadris para trás, joelhos levemente flexionados.|Suba contraindo glúteos, sem arredondar a coluna.','Curvar a lombar|Descer além do controle',['bridge'],'hinge'),
ex('lunge','Afundo reverso','Quadríceps',['Glúteos'],'Peso corporal','side','Dê um passo para trás mantendo equilíbrio.|Flexione os joelhos até amplitude confortável.|Retorne e alterne o lado.','Perder equilíbrio|Joelho da frente colapsar',['squat'],'lunge'),
ex('bridge','Elevação pélvica','Glúteos',['Posterior de coxa'],'Peso corporal / halter','reps','Deite com joelhos dobrados e pés firmes.|Eleve o quadril, contraindo glúteos.|Desça sem arquear a lombar.','Hiperestender a lombar|Empurrar pelo pescoço',['rdl'],'bridge'),
ex('calf','Elevação de panturrilha','Panturrilhas',[],'Peso corporal','reps','Em pé, pés paralelos; use parede para equilíbrio se necessário.|Eleve calcanhares lentamente.|Desça com controle.','Quicar|Tombar os tornozelos',['calf'],'calf'),
ex('deadbug','Dead bug','Abdômen',[],'Peso corporal','side','Deite com braços para cima e pernas a 90 graus.|Estenda braço e perna opostos sem arquear a lombar.|Retorne e alterne.','Soltar a lombar|Mover rápido',['bird'],'deadbug'),
ex('hammer','Rosca martelo','Bíceps',['Antebraços'],'Halteres','reps','Mantenha palmas voltadas entre si.|Flexione cotovelos junto ao tronco.|Desça controladamente.','Balançar o corpo|Dobrar punhos',['curl'],'curl'),
ex('concentration','Rosca concentrada','Bíceps',['Antebraços'],'Halteres','side','Sente-se no chão com joelhos flexionados, apoiando cotovelo na parte interna da coxa.|Flexione o cotovelo sem mover o ombro.|Desça e troque de lado.','Impulsionar o tronco|Dobrar punho',['curl'],'curl'),
ex('skull','Tríceps testa no chão','Tríceps',[],'Halteres','reps','Deite com pesos acima dos ombros.|Flexione apenas os cotovelos, aproximando pesos das laterais da cabeça.|Estenda com controle.','Deixar pesos cair|Abrir cotovelos',['triceps'],'press'),
ex('push','Flexão de braços','Peito',['Tríceps','Ombros'],'Peso corporal','reps','Mãos no chão sob os ombros, joelhos apoiados se necessário.|Flexione os cotovelos mantendo tronco alinhado.|Empurre o chão para retornar.','Quadril caído|Cotovelos muito abertos',['floor'],'plank'),
ex('bentrow','Remada curvada','Costas',['Bíceps'],'Halteres / barra','reps','Incline o tronco pelo quadril com coluna neutra.|Puxe os pesos próximos ao tronco.|Desça sem balanço.','Arredondar lombar|Dar impulso',['row'],'row'),
ex('reversefly','Crucifixo invertido','Ombros',['Costas'],'Halteres','reps','Incline o tronco com coluna neutra.|Abra os braços para os lados com cotovelos levemente flexionados.|Retorne lentamente.','Encolher ombros|Usar impulso',['lateral'],'lateral'),
ex('sumo','Agachamento sumô','Quadríceps',['Glúteos'],'Halteres / kettlebell','reps','Afaste os pés com pontas levemente para fora.|Segure a carga junto ao corpo e agache.|Suba mantendo joelhos alinhados.','Forçar abertura|Levantar calcanhares',['goblet'],'squat'),
ex('squat','Agachamento com halteres','Quadríceps',['Glúteos'],'Halteres','reps','Segure halteres ao lado do corpo.|Agache com pés firmes e joelhos alinhados.|Suba com controle.','Arredondar coluna|Perder equilíbrio',['goblet'],'squat'),
ex('reversecrunch','Abdominal reverso','Abdômen',[],'Peso corporal','reps','Deite com joelhos dobrados.|Contraia o abdômen e eleve levemente o quadril.|Retorne sem balanço.','Impulsionar pernas|Forçar pescoço',['crunch'],'crunch'),
ex('sideplank','Prancha lateral','Abdômen',['Ombros'],'Peso corporal','sideTime','Apoie antebraço e joelhos ou pés.|Eleve quadril mantendo o corpo alinhado.|Respire e repita do outro lado.','Girar tronco|Afundar quadril',['plank'],'plank'),
ex('bird','Bird dog','Abdômen',['Costas','Glúteos'],'Peso corporal','side','Em quatro apoios, mãos sob ombros e joelhos sob quadris.|Estenda braço e perna opostos sem girar o tronco.|Volte e troque de lado.','Arquear lombar|Girar quadril',['deadbug'],'deadbug')
];
const poses={triceps:'triceps',concentration:'concentration',skull:'skull',push:'push',reversefly:'reversefly',reversecrunch:'reversecrunch',sideplank:'sideplank',bird:'bird',sumo:'squat',squat:'squat'};for(const e of exercises)if(poses[e.id])e.pose=poses[e.id];
const item=(exerciseId,sets,min,max,rest,load=0,reference='Escolha uma carga leve que permita boa técnica e 2–3 RIR')=>({exerciseId,sets,min,max,rest,load,reference});
const body=(id,sets,min,max,rest)=>item(id,sets,min,max,rest,0,'Peso corporal; adapte somente se estiver confortável');
export const templates=[
{id:'a',name:'Treino A',subtitle:'Superiores · força e hipertrofia',duration:45,warmup:7,items:[
item('floor',3,8,12,120),item('row',3,8,12,120),item('shoulder',2,8,12,120),item('lateral',2,12,15,60),item('curl',2,10,12,90),item('triceps',2,10,15,90)]},
{id:'b',name:'Treino B',subtitle:'Pernas e abdômen',duration:45,warmup:7,items:[
item('goblet',3,8,12,120),item('rdl',3,8,12,120),body('lunge',2,8,12,120),body('bridge',2,10,15,90),body('calf',3,12,20,60),body('crunch',2,12,15,60),body('plank',2,20,40,60)]},
{id:'recovery',name:'Treino C',subtitle:'Recuperação ativa e prática de técnica · leve, sem anilhas',duration:15,warmup:5,light:true,items:[{...body('bird',1,6,8,60),light:true,reference:'Movimento leve e controlado, sem chegar à fadiga'},{...body('deadbug',1,6,8,60),light:true,reference:'Pratique o controle do tronco e respiração, sem fadiga'}]}
];
export const days=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
export const cycleInfo=[
 ['Adaptação','Cinco dias úteis: três sessões A/B de força (duas séries), intercaladas por duas sessões C leves. Sábado e domingo livres.'],
 ['Adaptação e consistência','Continue alternando A/B na segunda, quarta e sexta; C leve na terça e quinta. Não avance antes de completar duas semanas.'],
 ['Progressão','Se estiver recuperado, confirme quatro sessões A/B e C leve na quarta. Não aumente o volume se ainda estiver fatigado.'],
 ['Evolução','Avalie o histórico e a execução; considere pequenos aumentos de carga, sem alterações automáticas.']
];
export const APP_VERSION='1.7.0';
export const PROGRAM_VERSION=2;
// Separate revision from the training cycle: updating inventory never resets adaptation or history.
export const LOAD_GUIDE_VERSION=1;
export const WEEKLY_PLAN_VERSION=1;
export const KIT_PLATES=[{weight:1.25,qty:4},{weight:1.5,qty:4},{weight:2,qty:4}];
export const LOAD_GUIDES={
 floor:{count:2,plateTarget:2.5},row:{count:1,plateTarget:2.5},
 shoulder:{count:2,plateTarget:0,alternative:2.5},lateral:{count:2,plateTarget:0},
 curl:{count:2,plateTarget:0,alternative:2.5},triceps:{count:1,plateTarget:0,alternative:2.5},
 goblet:{count:1,plateTarget:0,alternative:2.5,bodyOption:true},rdl:{count:2,plateTarget:2.5},
 lunge:{count:0},bridge:{count:0},calf:{count:0},crunch:{count:0},plank:{count:0},bird:{count:0},deadbug:{count:0}
};
export const DEFAULT_GOAL='Ganhar força, massa muscular, condicionamento e peso de maneira saudável';
export const localDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const initialSchedule=(phase='adaptation')=>[0,1,2,3,4,5,6].flatMap(day=>{
 const alternating=phase==='adaptation'&&[1,3,5].includes(day);
 const templateId=phase==='regular'?[null,'a','b','recovery','a','b',null][day]:alternating?'a':[2,4].includes(day)?'recovery':null;
 return [{id:'program-'+day,managed:true,alternate:alternating,day,type:templateId?'workout':'rest',templateId,title:templateId?'':'Descanso completo',time:'10:00',minutes:templateId==='recovery'?15:templateId?45:0}];
});
// Mililitros por dia; ponto de partida que a pessoa ajusta.
export const WATER_GOAL=2000;
export const defaultState=(today=localDay())=>({version:1,programVersion:PROGRAM_VERSION,loadGuideVersion:LOAD_GUIDE_VERSION,weeklyPlanVersion:WEEKLY_PLAN_VERSION,scheduleSince:today,programAnchor:today,programConfirmedOn:null,scheduleHistory:[],archivedTemplates:[],profileReview:true,profile:{name:'',age:null,weight:null,height:null,heightNote:'',level:'Iniciante',location:'Em casa',goal:DEFAULT_GOAL,preference:'Poucos exercícios por grupo muscular'},equipment:{kit:20,handles:2,handleWeight:0,barWeight:0,kettlebellWeight:0,maxLoad:0,plates:structuredClone(KIT_PLATES),target:2.5,mode:'dumbbell'},exercises:structuredClone(exercises),templates:structuredClone(templates),schedule:initialSchedule(),exceptions:[],sessions:[],active:null,walks:[],activeWalk:null,measures:[],habits:[],water:{goal:WATER_GOAL,days:{}},cycleStart:null,fullSets:false,goals:{workouts:5,walks:0,minutes:0,rest:2},settings:{sound:true,vibration:true,notifications:false,theme:'dark',units:'kg',defaultRest:90},lastReport:null});
