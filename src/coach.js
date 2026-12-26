/* Assistente do app: respostas prontas escolhidas por palavras-chave e completadas com os dados locais.
   Não é inteligência artificial, não usa rede e não envia nada para fora do aparelho. */
import {dateKey,eventsFor,getExercise,loadAdvice,exerciseLoadGuide,waterDay,effectiveSets,strengthStats} from './domain.js';
import {FEEL} from './data.js';
const plain=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9%,. ]/g,' ').replace(/\s+/g,' ').trim();
const kg=n=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(n)+' kg';
const open=(label,page)=>({label,page}),show=(s,id)=>({label:'Ver '+getExercise(s,id).name,exercise:id}),ask=label=>({label,ask:label});
export const SUGGESTIONS=['Qual é o treino de hoje?','Como fazer o peito pegar?','Qual peso usar na rosca?','Como ganhar massa?','Como definir o abdômen?'];
// Do mais específico para o mais genérico.
const ALIASES=[['hammer',/martelo/],['concentration',/concentrad/],['reversefly',/crucifixo invertido|posterior de ombro/],['fly',/crucifixo/],['squeeze',/pesos? unidos?|supino (fechado|unido|apertado)/],['floor',/supino/],['push',/flexao|flexoes/],['bentrow',/remada curvada/],['row',/remada|serrote/],['lateral',/elevacao lateral|lateral de ombro/],['shoulder',/desenvolvimento/],['skull',/\btesta\b/],['triceps',/triceps/],['curl',/rosca|biceps/],['sumo',/sumo\b/],['goblet',/goblet/],['squat',/agachamento|agachar/],['rdl',/terra|romeno|stiff/],['lunge',/afundo|passada/],['bridge',/pelvica|ponte/],['calf',/panturrilha/],['reversecrunch',/abdominal reverso/],['twist',/giro|russo|russian/],['sidebend',/inclinacao|obliquo/],['wcrunch',/abdominal com peso/],['sideplank',/prancha lateral/],['plank',/prancha/],['deadbug',/dead ?bug/],['bird',/bird ?dog/]];
export const findExercise=(s,text)=>{const q=plain(text),known=ALIASES.find(([id,re])=>re.test(q)&&getExercise(s,id));return known?getExercise(s,known[0]):s.exercises.find(e=>plain(e.name).length>3&&q.includes(plain(e.name)))??null};
const itemFor=(s,id)=>s.active?.items.find(i=>i.exerciseId===id)??s.templates.flatMap(t=>t.items).find(i=>i.exerciseId===id)??{exerciseId:id,min:8,max:12,sets:2,load:0};
const plates=side=>side?.length?side.map(p=>p.count+' × '+kg(p.weight)).join(' + ')+' em cada lado':'sem anilhas';
export function loadText(s,id){
 const item=itemFor(s,id),e=getExercise(s,id),a=loadAdvice(s,item),guide=exerciseLoadGuide(s,item),each=guide?.count===2?' em cada halter':'';
 if(a){
  const mount=a.side?' Montagem: '+plates(a.side)+' do halter.':'';
  if(a.direction==='down')return ['Na última vez você fez '+a.reps+' com '+kg(a.from)+'. O alvo é de '+item.min+' a '+item.max+', então ficou pesado. Use '+kg(a.load)+each+'.'+mount,'Não é andar para trás: com o peso certo você faz mais repetições boas, e são elas que fazem o músculo crescer.'];
  if(a.direction==='up')return ['Você bateu o alvo com '+kg(a.from)+' e boa execução. Pode tentar '+kg(a.load)+each+'.'+mount+' Se não passar de '+item.min+' repetições, volte para '+kg(a.from)+'.'];
  return ['Continue com '+kg(a.load)+each+'.'+mount+' Suba o peso só depois de fazer '+item.max+' repetições em todas as séries, com boa execução e 2 repetições de sobra.'];
 }
 if(!guide?.count)return [e.name+' é feito com o peso do corpo. Para dificultar, desça mais devagar antes de pensar em peso extra.'];
 const c=guide.choices[0];
 return [c?'Comece com '+(c.load?kg(c.load)+' de anilhas'+each+' ('+plates(c.side)+')':'a barra vazia'+each)+'.':'Confira seus halteres em Equipamentos para eu calcular a montagem.','Você deve conseguir de '+item.min+' a '+item.max+' repetições bem feitas. Fez menos de '+item.min+'? Diminua. Passou de '+item.max+' com folga? Aumente um pouco na próxima.'];
}
/** @returns {{text:string[],actions:object[]}} */
export function reply(s,question,today=dateKey()){
 const q=plain(question),has=re=>re.test(q),p=s.profile,weight=[...s.measures].filter(m=>m.weight!=null).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)?.weight??p.weight,say=(text,...actions)=>({text:[].concat(text),actions});
 if(!q)return say('Escreva sua dúvida ou toque em uma das sugestões.',...SUGGESTIONS.slice(0,3).map(ask));
 if(has(/falta de ar|desmai|tontur|(dor|doi|doendo|aperto|pressao).{0,18}\bpeito|\bpeito.{0,12}(doi|doendo|dor\b)/))return say(['Pare o treino agora. Se for dor ou aperto no peito, falta de ar, desmaio ou tontura que não passa, ligue 192 (SAMU) ou vá a um pronto-socorro.','Se for só aquele incômodo no músculo ao tocar ou mexer, um ou dois dias depois do treino, costuma ser dor muscular. Na dúvida, procure um médico antes de voltar.']);
 if(has(/\bdor\b|\bdores\b|\bdoi\b|doendo|machuc|lesao|estal/))return say(['Dor aguda, em pontada ou na articulação é sinal para parar esse exercício hoje. Se continuar, inchar ou travar o movimento, procure um profissional de saúde.','Já o músculo dolorido por um ou dois dias depois do treino é comum no começo. Treine outra parte do corpo e volte quando melhorar.'],open('Registrar recuperação','habitos'));
 const e=findExercise(s,question);
 if(e&&has(/peso|carga|quilo|\bkg\b|\d ?kg|anilha|pesad|leve\b/))return say([e.name+':',...loadText(s,e.id)],show(s,e.id),open('Equipamentos','equipamentos'));
 if(e)return say([e.name+':',e.steps.join(' '),...(FEEL[e.id]?['Para pegar no músculo certo: '+FEEL[e.id]]:[]),'Evite: '+e.errors.join('; ').toLowerCase()+'.'],show(s,e.id),ask('Qual peso usar em '+e.name+'?'));
 if(has(/peito|peitoral|mamilo/))return say(['Seu plano trabalha o peito assim: supino e crucifixo no Treino A, e flexão no fim do Treino B. Para variar, use o supino com pesos unidos.','Para o peito pegar: 1) puxe os ombros para trás e para baixo e mantenha; 2) desça em 2 a 3 segundos; 3) suba pensando em juntar os braços; 4) aperte por 1 segundo no alto. Se você só sente o braço, o peso está alto.','O treino aumenta o músculo, mas não muda o formato do osso. Se o meio do peito for fundo ou saltado, se um lado for bem diferente do outro ou se houver caroço, vale mostrar a um médico. Quase sempre dá para treinar normalmente.'],show(s,'floor'),show(s,'fly'),show(s,'push'));
 if(has(/abdom|barriga|tanquinho|abdo|gominho/))return say(['O Treino C é só de abdômen, com peso: abdominal com peso, giro russo, inclinação lateral, abdominal reverso e prancha.','Use um peso que deixe 1 ou 2 repetições de sobra no fim. Quando chegar ao topo da faixa em todas as séries, aumente um pouco.','O abdômen cresce como qualquer músculo. Como você quer ganhar massa, não corte comida para definir.'],show(s,'wcrunch'),show(s,'twist'),open('Ver treinos','treinos'));
 if(has(/massa|crescer|engordar|ganhar peso|magr|comer|comida|aliment|dieta|proteina|whey|creatina|caloria|shape|fortalec|ganhar forca|hipertrofia/)){
  const bmi=weight&&p.height?weight/(p.height/100)**2:null,text=['Para ganhar massa são três coisas: treinar com peso que desafia, comer um pouco mais do que gasta e dormir de 7 a 9 horas.','Na prática: faça de 4 a 5 refeições por dia e ponha uma fonte de proteína em cada uma (ovo, frango, carne, peixe, leite, iogurte, feijão). Some energia fácil, como arroz, pão, banana, aveia e pasta de amendoim.'];
  const minor=p.age!=null&&p.age<18;
  if(minor)text.push('Como você ainda está em fase de crescimento, a quantidade certa de comida deve ser vista com um nutricionista ou pediatra.');
  else if(weight)text.push('Uma referência comum para adultos que treinam é de 1,4 a 2 g de proteína por quilo ao dia. Com '+kg(weight)+', dá de '+Math.round(weight*1.4)+' a '+Math.round(weight*2)+' g por dia.');
  else text.push('Cadastre seu peso e altura no Perfil e eu ajusto essa conta para você.');
  if(!minor&&bmi&&bmi<18.5)text.push('Pela altura e peso cadastrados, você está um pouco abaixo da faixa usual para adultos. Vale conversar com um nutricionista ou médico, principalmente se perdeu peso sem querer.');
  text.push('Pese-se uma vez por semana, no mesmo horário. Subir de 200 a 300 g por semana já é um bom ritmo.');
  return say(text,open('Registrar peso','evolucao'),open('Meu perfil','perfil'));
 }
 if(has(/corda|cardio|corrida|correr|caminha|folego/))return say(['Seu cardio é pular corda, em página separada da musculação. Comece com 8 rodadas de 20 segundos e 40 de descanso.','Duas sessões curtas por semana bastam para quem quer ganhar massa. De preferência, pule depois do treino.'],open('Abrir corda','cardio'),show(s,'rope'));
 if(has(/agua|hidrat|beber/)){const w=waterDay(s,today);return say(w.done?'Você já bateu a meta de água de hoje: '+w.ml+' ml.':'Hoje você bebeu '+w.ml+' ml de '+w.goal+' ml. Faltam '+w.left+' ml.',open('Registrar água','habitos'))}
 if(has(/hoje|treino do dia|qual.{0,12}treino|treinar agora/)){
  const events=eventsFor(s,today),plan=events.find(x=>x.type==='workout'),t=s.templates.find(t=>t.id===plan?.templateId),rope=events.some(x=>x.type==='walk');
  if(!t)return say('Hoje é dia de descanso'+(rope?', com corda opcional':'')+'. É no descanso que o músculo cresce.',open('Ver agenda','agenda'));
  return say(['Hoje é '+t.name+': '+t.subtitle+'.',t.items.map(i=>getExercise(s,i.exerciseId)?.name+' ('+effectiveSets(s,i,today)+'×'+i.min+'–'+i.max+')').join(', ')+'.',...(rope?['Se tiver energia, feche com 10 minutos de corda.']:[])],{label:'Iniciar '+t.name,start:t.id});
 }
 if(has(/peso|carga|quilo|\bkg\b|anilha|halter/))return say(['O peso certo é aquele com que você faz todas as repetições do alvo com boa execução e ainda sobrariam umas 2.','Se não chega ao mínimo, diminua. Se passa do máximo em todas as séries, aumente um pouco na próxima. Diga o nome do exercício que eu olho seu último registro.'],ask('Qual peso usar na rosca?'),ask('Qual peso usar no supino?'));
 if(has(/braco|antebraco/))return say(['Os braços são trabalhados no Treino A: rosca direta, rosca martelo e tríceps francês. O supino e a remada também contam.','O tríceps é a maior parte do braço, então não pule esse.'],show(s,'curl'),show(s,'hammer'),show(s,'triceps'));
 if(has(/costas/))return say('As costas são trabalhadas na remada unilateral do Treino A. Puxe com o cotovelo e junte as escápulas no fim.',show(s,'row'),show(s,'bentrow'));
 if(has(/ombro/))return say('Ombros: desenvolvimento e elevação lateral, no Treino A. Na lateral, peso leve e sem embalo.',show(s,'shoulder'),show(s,'lateral'));
 if(has(/perna|coxa|gluteo|bumbum/))return say('Pernas e glúteos são o Treino B: agachamento, terra romeno, afundo, elevação pélvica e panturrilha.',show(s,'goblet'),show(s,'rdl'));
 if(has(/descans|dormir|sono|recuper|cansa/))return say(['Entre séries, descanse o tempo que o app marca: cerca de 2 minutos nos exercícios grandes e 1 nos menores.','Entre treinos, durma de 7 a 9 horas. Se estiver com muito cansaço ou dor, troque o dia por descanso: não precisa compensar depois.'],open('Recuperação','habitos'));
 if(has(/\brir\b|reserva|falha/))return say('RIR é quantas repetições ainda daria para fazer quando você parou. RIR 2 quer dizer que sobraram 2. Fique entre 2 e 3 enquanto aprende os movimentos.');
 if(has(/serie|repetic|quantas vezes/))return say('Nas duas primeiras semanas são 2 séries por exercício. Depois, se estiver recuperado, os principais passam para 3. Fique dentro da faixa de repetições que aparece em cada exercício.',open('Ver fichas','treinos'));
 if(has(/evolu|progress|recorde|resultado/)){const r=strengthStats(s,today).records;return say(r.length?['Seus últimos registros: '+r.slice(0,4).map(x=>x.name+', '+kg(x.lastLoad)+' × '+x.lastReps).join('; ')+'.']:'Ainda não há treinos concluídos. Registre peso e repetições em cada série para eu acompanhar.',open('Histórico','historico'),open('Medidas','evolucao'))}
 if(has(/^(oi|ola|e ai|bom dia|boa tarde|boa noite|opa|salve)\b/))return say('Oi! Posso ajudar com execução, peso, treino do dia, peito, abdômen, massa, água e corda.',...SUGGESTIONS.map(ask));
 if(has(/obrigad|valeu|brigad/))return say('Tamo junto. Bom treino!');
 return say('Essa eu não sei responder. Tente com o nome de um exercício ou uma destas perguntas:',...SUGGESTIONS.map(ask));
}
