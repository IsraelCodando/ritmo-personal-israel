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
ex('bird','Bird dog','Abdômen',['Costas','Glúteos'],'Peso corporal','side','Em quatro apoios, mãos sob ombros e joelhos sob quadris.|Estenda braço e perna opostos sem girar o tronco.|Volte e troque de lado.','Arquear lombar|Girar quadril',['deadbug'],'deadbug'),
ex('fly','Crucifixo no chão','Peito',['Ombros'],'Halteres','reps','Deite com joelhos dobrados e pesos acima do peito, palmas uma para a outra.|Abra os braços em 2 a 3 segundos, com os cotovelos levemente dobrados, até o braço encostar no chão.|Feche como se fosse abraçar alguém, apertando o peito por 1 segundo no alto.','Dobrar e esticar o cotovelo, virando supino|Bater os braços no chão',['squeeze','floor'],'press'),
ex('squeeze','Supino com pesos unidos','Peito',['Tríceps','Ombros'],'Halteres','reps','Deite e encoste um halter no outro, palmas frente a frente.|Empurre um peso contra o outro e desça até perto do peito.|Suba sem parar de apertar.','Deixar os pesos se separarem|Subir com pressa e perder o aperto',['fly','floor'],'press'),
ex('wcrunch','Abdominal com peso','Abdômen',[],'Halteres','reps','Deite com joelhos dobrados e segure um halter em pé sobre o peito, com as duas mãos.|Solte o ar e tire os ombros do chão, enrolando o tronco.|Desça em 2 a 3 segundos, sem relaxar a barriga.','Subir no embalo|Puxar o queixo no peito',['crunch','reversecrunch'],'crunch'),
ex('twist','Giro russo com peso','Abdômen',[],'Halteres','reps','Sente com joelhos dobrados e pés no chão, incline o tronco para trás com as costas retas.|Segure o halter perto do peito e gire o tronco para um lado.|Passe pelo centro e gire para o outro. Conte cada lado como uma repetição.','Mexer só os braços|Curvar as costas',['sidebend','deadbug'],'crunch'),
ex('sidebend','Inclinação lateral com peso','Abdômen',[],'Halteres','side','Em pé, segure um halter ao lado do corpo e apoie a outra mão na cintura.|Incline o tronco devagar para o lado do peso.|Volte ao centro usando a lateral da barriga. Repita do outro lado.','Inclinar para a frente|Usar pesos nos dois lados ao mesmo tempo',['sideplank','twist'],'lateral'),
ex('rope','Pular corda','Panturrilhas',['Quadríceps','Ombros'],'Corda','time','Cotovelos perto do corpo e mãos na altura da cintura.|Gire a corda com os punhos, não com os braços.|Pule baixo, só o bastante para a corda passar, e caia na ponta dos pés com os joelhos macios.','Pular alto demais|Cair com o calcanhar ou com o joelho travado',['calf'],'calf')
];
const poses={triceps:'triceps',concentration:'concentration',skull:'skull',push:'push',reversefly:'reversefly',reversecrunch:'reversecrunch',sideplank:'sideplank',bird:'bird',sumo:'squat',squat:'squat'};for(const e of exercises)if(poses[e.id])e.pose=poses[e.id];
const item=(exerciseId,sets,min,max,rest,load=0,reference='Escolha uma carga leve que permita boa técnica e 2–3 RIR')=>({exerciseId,sets,min,max,rest,load,reference});
const body=(id,sets,min,max,rest)=>item(id,sets,min,max,rest,0,'Peso corporal; adapte somente se estiver confortável');
export const templates=[
{id:'a',name:'Treino A',subtitle:'Peito, costas, ombros e braços',duration:55,warmup:7,items:[
item('floor',3,8,12,120),item('row',3,8,12,120),item('fly',3,10,15,90),item('shoulder',2,8,12,120),item('lateral',2,12,15,60),item('curl',2,8,12,90),item('hammer',2,8,12,90),item('triceps',2,10,15,90)]},
{id:'b',name:'Treino B',subtitle:'Pernas e glúteos, com flexão no fim para o peito',duration:50,warmup:7,items:[
item('goblet',3,8,12,120),item('rdl',3,8,12,120),body('lunge',2,8,12,120),body('bridge',2,10,15,90),body('calf',3,12,20,60),body('push',2,5,12,90)]},
{id:'abs',name:'Treino C',subtitle:'Abdômen com peso',duration:25,warmup:5,items:[
item('wcrunch',3,10,15,60),item('twist',3,12,20,60),item('sidebend',2,10,15,60),body('reversecrunch',2,10,15,60),body('plank',2,20,45,60)]},
{id:'recovery',name:'Treino leve',subtitle:'Recuperação ativa e prática de técnica · sem pesos',duration:15,warmup:5,light:true,items:[{...body('bird',1,6,8,60),light:true,reference:'Movimento leve e controlado, sem chegar à fadiga'},{...body('deadbug',1,6,8,60),light:true,reference:'Pratique o controle do tronco e respiração, sem fadiga'}]}
];
/** Onde sentir cada exercício e o ajuste que mais ajuda a pegar no músculo certo. */
export const FEEL={
floor:'Puxe os ombros para trás e para baixo antes de começar e mantenha assim. Desça em 2 a 3 segundos e suba pensando em juntar os braços, não em empurrar com as mãos.',
fly:'O cotovelo fica dobrado do mesmo jeito do começo ao fim. Você deve sentir o peito esticar na descida. Se sentir mais o braço, diminua o peso.',
squeeze:'O segredo é a força de um peso contra o outro. Se os pesos se separarem, o peito para de trabalhar.',
push:'Mãos um pouco mais abertas que os ombros e corpo reto. Se não chegar em 5, apoie os joelhos ou as mãos em um banco firme.',
row:'Puxe com o cotovelo, como se fosse guardar algo no bolso de trás. Se cansar mais a mão que as costas, puxe mais devagar.',
bentrow:'Junte as escápulas no alto por 1 segundo antes de descer.',
shoulder:'Aperte a barriga e o bumbum para a lombar não curvar. Suba o peso em linha reta.',
lateral:'Leve o cotovelo para fora, não a mão. Peso leve aqui funciona melhor que peso alto com embalo.',
reversefly:'Pense em abrir uma cortina. Quem trabalha é a parte de trás do ombro.',
curl:'Cotovelos colados ao lado do corpo. Desça em 2 a 3 segundos: a descida conta tanto quanto a subida.',
hammer:'Polegar para cima o tempo todo. Você deve sentir a lateral do braço e o antebraço.',
concentration:'Só o antebraço se mexe. Aperte o bíceps por 1 segundo no alto.',
triceps:'Cotovelos apontados para cima e perto da cabeça. Sinta a parte de trás do braço esticar na descida.',
skull:'O braço fica parado, só o cotovelo dobra. Desça devagar, com o peso ao lado da cabeça.',
goblet:'Desça como se fosse sentar entre os calcanhares, peito aberto. O peso fica no pé inteiro.',
squat:'Joelhos seguem a direção dos pés. Suba empurrando o chão.',
sumo:'Empurre os joelhos para fora na descida para sentir a parte de dentro da coxa e o glúteo.',
rdl:'O movimento é do quadril para trás, não da coluna para baixo. Pare quando sentir a parte de trás da coxa esticar.',
lunge:'O peso fica na perna da frente. A de trás só ajuda no equilíbrio.',
bridge:'Empurre pelo calcanhar e aperte o glúteo por 1 segundo no alto.',
calf:'Suba o máximo que der, segure 1 segundo e desça devagar.',
wcrunch:'Leve as costelas em direção ao quadril. Se o pescoço cansar antes da barriga, suba menos.',
twist:'Gire as costelas, não só os braços. Os joelhos ficam parados.',
sidebend:'Desça devagar e volte puxando com o lado contrário ao do peso.',
crunch:'Solte todo o ar na subida. É isso que faz a barriga contrair de verdade.',
reversecrunch:'O quadril sobe pela força da barriga, sem jogar as pernas.',
plank:'Aperte a barriga como se fosse levar um soco e contraia o glúteo.',
sideplank:'Empurre o chão com o antebraço e mantenha o quadril alto.',
deadbug:'A lombar não descola do chão. Se descolar, estenda menos.',
bird:'Imagine um copo de água nas costas: o quadril não balança.',
rope:'O pulo é baixo, de 2 a 3 cm. Quem gira a corda é o punho.'
};
/** Sugestões de corda: [nome, rodadas, segundos pulando, segundos de descanso]. */
export const ROPE_LEVELS=[['Começando',8,20,40],['Pegando o jeito',10,30,30],['Mais forte',12,40,20]];
export const days=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
export const cycleInfo=[
 ['Adaptação','Segunda, quarta e sexta: força (A e B alternados, duas séries por exercício). Terça e quinta: abdômen com peso e corda curta. Sábado e domingo livres.'],
 ['Adaptação e consistência','Mesma rotina, com mais capricho na execução. Não avance antes de completar duas semanas.'],
 ['Progressão','Se estiver recuperado, confirme quatro treinos de força A/B e abdômen com peso na quarta. Não aumente o volume se ainda estiver com fadiga.'],
 ['Evolução','Avalie o histórico e a execução; considere pequenos aumentos de carga, sem alterações automáticas.']
];
export const APP_VERSION='1.8.0';
export const PROGRAM_VERSION=2;
// Separate revision from the training cycle: updating inventory never resets adaptation or history.
export const LOAD_GUIDE_VERSION=1;
export const WEEKLY_PLAN_VERSION=1;
// Fichas e exercícios: subir este número arquiva as fichas A/B atuais e instala as novas, sem tocar no histórico.
export const STRENGTH_PLAN_VERSION=1;
export const KIT_PLATES=[{weight:1.25,qty:4},{weight:1.5,qty:4},{weight:2,qty:4}];
export const LOAD_GUIDES={
 floor:{count:2,plateTarget:2.5},row:{count:1,plateTarget:2.5},
 shoulder:{count:2,plateTarget:0,alternative:2.5},lateral:{count:2,plateTarget:0},
 curl:{count:2,plateTarget:4},hammer:{count:2,plateTarget:4},fly:{count:2,plateTarget:2.5},squeeze:{count:2,plateTarget:2.5,alternative:4},
 wcrunch:{count:1,plateTarget:2.5,alternative:4},twist:{count:1,plateTarget:2.5,alternative:4},sidebend:{count:1,plateTarget:4,alternative:5.5},
 concentration:{count:1,plateTarget:4},skull:{count:2,plateTarget:2.5},bentrow:{count:2,plateTarget:2.5,alternative:4},reversefly:{count:2,plateTarget:0,alternative:2.5},squat:{count:2,plateTarget:2.5,alternative:4},sumo:{count:1,plateTarget:2.5,alternative:4},
 push:{count:0},reversecrunch:{count:0},sideplank:{count:0},triceps:{count:1,plateTarget:0,alternative:2.5},
 goblet:{count:1,plateTarget:0,alternative:2.5,bodyOption:true},rdl:{count:2,plateTarget:2.5},
 lunge:{count:0},bridge:{count:0},calf:{count:0},crunch:{count:0},plank:{count:0},bird:{count:0},deadbug:{count:0}
};
export const DEFAULT_GOAL='Ganhar força, massa muscular, condicionamento e peso de maneira saudável';
export const localDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const initialSchedule=(phase='adaptation')=>[...[0,1,2,3,4,5,6].map(day=>{
 const alternating=phase==='adaptation'&&[1,3,5].includes(day);
 const templateId=phase==='regular'?[null,'a','b','abs','a','b',null][day]:alternating?'a':[2,4].includes(day)?'abs':null;
 return {id:'program-'+day,managed:true,alternate:alternating,day,type:templateId?'workout':'rest',templateId,title:templateId?'':'Descanso completo',time:'10:00',minutes:templateId?templates.find(t=>t.id===templateId).duration:0};
}),...(phase==='regular'?[1,3]:[2,4]).map(day=>({id:'program-rope-'+day,managed:true,optional:true,day,type:'walk',templateId:null,title:'Pular corda',time:'10:45',minutes:10}))];
// Mililitros por dia; ponto de partida que a pessoa ajusta.
export const WATER_GOAL=2000;
export const defaultState=(today=localDay())=>({version:1,programVersion:PROGRAM_VERSION,loadGuideVersion:LOAD_GUIDE_VERSION,weeklyPlanVersion:WEEKLY_PLAN_VERSION,strengthPlanVersion:STRENGTH_PLAN_VERSION,scheduleSince:today,programAnchor:today,programConfirmedOn:null,scheduleHistory:[],archivedTemplates:[],profileReview:true,profile:{name:'',age:null,weight:null,height:null,heightNote:'',level:'Iniciante',location:'Em casa',goal:DEFAULT_GOAL,preference:'Poucos exercícios por grupo muscular'},equipment:{kit:20,handles:2,handleWeight:0,barWeight:0,kettlebellWeight:0,maxLoad:0,plates:structuredClone(KIT_PLATES),target:2.5,mode:'dumbbell'},exercises:structuredClone(exercises),templates:structuredClone(templates),schedule:initialSchedule(),exceptions:[],sessions:[],active:null,walks:[],activeWalk:null,measures:[],habits:[],water:{goal:WATER_GOAL,days:{}},cycleStart:null,fullSets:false,goals:{workouts:5,walks:2,minutes:20,rest:2},settings:{sound:true,vibration:true,notifications:false,theme:'dark',units:'kg',defaultRest:90},lastReport:null});
