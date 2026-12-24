/* Movimentos do personagem: poses-chave + cinemática. Sem DOM, para poder ser testado no Node.
   Eixos em metros: y para cima, personagem de frente para +z, lado esquerdo dele em +x.
   Nos campos espelhados (arms, feet...) o primeiro número é "para fora do corpo". */
export const BONES={thigh:.44,shin:.43,upper:.29,fore:.26,hand:.08,waist:.2,chest:.32,hip:.1,shoulder:.19};
export const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
export const sub=(a,b)=>add(a,b,-1);
export const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const len=a=>Math.hypot(...a);
export const unit=(a,fallback=[0,1,0])=>{const l=len(a);return l<1e-6?fallback:mul(a,1/l)};
export const perp=(a,axis)=>add(a,axis,-dot(a,axis));
export const mix=(a,b,t)=>add(mul(a,1-t),b,t);
export function slerp(a,b,t){a=unit(a);b=unit(b);const w=Math.acos(Math.max(-1,Math.min(1,dot(a,b))));if(w<1e-3)return b;const s=Math.sin(w);return s<1e-3?unit(mix(a,b,t)):add(mul(a,Math.sin((1-t)*w)/s),b,Math.sin(t*w)/s)}
// Direção do tronco: 0 = em pé, 90 = de bruços, -90 = deitado de costas.
const U=deg=>[0,Math.cos(deg*Math.PI/180),Math.sin(deg*Math.PI/180)];

const down={u:[.1,-1,0],f:[.08,-1,.08]},floorArms={u:[.3,-.08,1],f:[.15,-.08,1]};
const stand={hip:[0,.945,0],pu:U(0),feet:[.11,.08,0],toe:[.15,0,1],knee:[.1,0,1],arms:down};
const supine={hip:[0,.13,0],pu:U(-90),feet:[.14,.08,.4],toe:[0,0,1],knee:[0,1,0],arms:floorArms};
const bent={hip:[0,.85,-.2],pu:U(60),feet:[.13,.08,0],toe:[.1,0,1],knee:[.1,0,1],arms:{u:[0,-1,0],f:[0,-1,0]}};
const plank={hip:[0,.297,0],pu:U(82),feet:[.1,.18,-.86],toe:[0,-1,.35],knee:[0,-1,0],arms:{u:[0,-1,0],f:[-.15,0,1],h:[-.15,0,1]}};
const chestHold={hand:[.045,-.14,.2],pole:[.6,-1,-.1],chest:true};
const IN='Inspire',OUT='Expire',FREE='Respire normalmente';
// phases: [para onde vai (1 = pose b, 0 = pose a), nome, dica, respiração, segundos, pausa no fim]
const reps=(first,second,opt={})=>[[1,first[0],first[1],opt.lower?IN:OUT,opt.lower?2:1.3,.35],[0,second[0],second[1],opt.lower?OUT:IN,opt.lower?1.3:2,.45]];
const move=(yaw,a,b,phases,opt={})=>({yaw,a:{...a},b:{...a,...b},phases,...opt});

export const moves={
floor:move(48,{...supine,arms:{u:[.08,1,0],f:[-.06,1,0]}},{arms:{u:[.75,-.1,.65],f:[0,1,0]}},reps(['Desça','Braços a uns 45° do corpo, até tocar o chão'],['Empurre','Pesos para cima, punhos retos'],{lower:true}),{load:'pair',grip:'x',pitch:20}),
row:move(-100,{hip:[0,.8,-.15],pu:U(60),footL:[.12,.08,.15],footR:[-.12,.08,-.25],toe:[.1,0,1],knee:[.1,0,1],armL:{hand:[.13,.57,.15],pole:[1,.2,-.4]},armR:{u:[0,-1,0],f:[0,-1,0]}},{armR:{u:[-.12,.28,-1],f:[0,-1,.08]}},reps(['Puxe','Cotovelo para trás, peso em direção ao quadril'],['Desça','Estique o braço devagar, sem girar o tronco']),{load:'R',grip:'n',native:'r'}),
shoulder:move(22,{...stand,arms:{u:[.75,-.65,.2],f:[-.05,1,0]}},{arms:{u:[.28,1,0],f:[-.18,1,0]}},reps(['Empurre','Pesos para cima, abdômen firme'],['Desça','Volte até a altura dos ombros']),{load:'pair',grip:'x'}),
curl:move(38,{...stand,arms:{u:[.12,-1,0],f:[.12,-1,.12]}},{arms:{u:[.12,-1,.06],f:[.05,.85,.5]}},reps(['Suba','Só o antebraço se move, cotovelo parado'],['Desça','Devagar, até quase esticar o braço']),{load:'pair',grip:'x'}),
hammer:move(38,{...stand,arms:{u:[.12,-1,0],f:[.12,-1,.12]}},{arms:{u:[.12,-1,.06],f:[.05,.85,.5]}},reps(['Suba','Palmas viradas uma para a outra'],['Desça','Devagar, sem balançar o corpo']),{load:'pair',grip:'n'}),
triceps:move(118,{...stand,arms:{u:[-.2,1,.1],f:[-.22,1,0]}},{arms:{u:[-.2,1,.14],f:[-.22,-.5,-.85]}},reps(['Desça','Peso atrás da cabeça, cotovelos apontando para cima'],['Estenda','Estique os braços sem abrir os cotovelos'],{lower:true}),{load:'hang',grip:'x'}),
lateral:move(12,{...stand,arms:{u:[.16,-1,0],f:[.12,-1,.12]}},{arms:{u:[1,-.03,.1],f:[1,-.03,.22]}},reps(['Eleve','Abra os braços até a altura dos ombros'],['Desça','Segure o peso na descida']),{load:'pair',grip:'z'}),
crunch:move(66,{...supine,arms:{u:[.12,.4,1],f:[0,.3,1]}},{cu:U(-64),hu:U(-66),arms:{u:[.12,.12,1],f:[0,.25,1]}},reps(['Suba','Tire só os ombros do chão, contraindo o abdômen'],['Desça','Volte devagar, sem puxar o pescoço']),{pitch:26}),
plank:move(66,plank,{hip:[0,.303,0]},[[1,'Segure','Corpo reto: ombros, quadril e tornozelos na mesma linha',FREE,1.8,0],[0,'Segure','Abdômen e glúteos firmes, sem deixar a lombar cair',FREE,1.8,0]],{hold:true}),
goblet:move(48,{...stand,feet:[.17,.08,0],toe:[.35,0,1],knee:[.4,0,1],hip:[0,.92,0],arms:chestHold},{hip:[0,.47,-.27],pu:U(30),hu:U(12)},reps(['Agache','Quadril para trás, joelhos na direção dos pés'],['Suba','Empurre o chão com o pé inteiro'],{lower:true}),{load:'chest',grip:'x'}),
rdl:move(108,{...stand,arms:{u:[.02,-1,.24],f:[0,-1,.12]}},{hip:[0,.87,-.25],pu:U(74),hu:U(62),arms:{u:[.02,-1,-.12],f:[0,-1,-.1]}},reps(['Desça','Quadril para trás, pesos perto das pernas, costas retas'],['Suba','Leve o quadril à frente e contraia os glúteos'],{lower:true}),{load:'pair',grip:'x'}),
lunge:move(58,{...stand,arms:chestHold},{hip:[0,.55,-.32],footL:[.11,.08,0],footR:[-.11,.2,-.76],toeR:[0,-.75,.65],kneeR:[0,-1,.5]},reps(['Passo atrás','Desça até o joelho de trás chegar perto do chão'],['Volte','Empurre com o pé da frente e fique em pé'],{lower:true}),{native:'l',alternate:true}),
bridge:move(66,supine,{hip:[0,.4,-.09],pu:U(-125),hu:U(-90)},reps(['Suba o quadril','Aperte os glúteos até alinhar joelho, quadril e ombro'],['Desça','Volte devagar, sem arquear a lombar'])),
calf:move(125,stand,{hip:[0,1.018,.03],feet:[.11,.155,.03],toe:[.12,-.5,.86]},reps(['Suba','Fique na ponta dos pés e segure um instante'],['Desça','Calcanhares ao chão com controle'])),
deadbug:move(-60,{...supine,feet:[.1,.55,.43],toe:[0,1,.25],knee:[0,1,-.3],arms:{u:[.03,1,0],f:[0,1,0]}},{armR:{u:[-.08,.08,-1],f:[0,.05,-1]},footL:[.1,.24,.84]},reps(['Estenda','Braço e perna opostos, lombar colada no chão'],['Volte','Retorne ao centro com controle']),{native:'r',alternate:true}),
concentration:move(-34,{hip:[0,.13,0],pu:U(30),feet:[.25,.08,.58],toe:[.25,0,1],knee:[.12,1,0],armL:{hand:[.2,.46,.31],pole:[1,-.2,-.5]},armR:{u:[.2,-1,.3],f:[-.05,-.5,1]}},{armR:{u:[.2,-1,.3],f:[.12,1,.2]}},reps(['Suba','Cotovelo apoiado na coxa, só o antebraço sobe'],['Desça','Estique devagar, sem soltar o peso']),{load:'R',grip:'x',native:'r'}),
skull:move(62,{...supine,arms:{u:[.02,1,-.05],f:[0,1,0]}},{arms:{u:[.02,1,-.08],f:[.03,-.35,-1]}},reps(['Desça','Dobre só os cotovelos, pesos ao lado da cabeça'],['Estenda','Estique os braços, cotovelos apontando para cima'],{lower:true}),{load:'pair',grip:'n'}),
push:move(60,{...plank,hip:[0,.44,-.02],pu:U(72.6),feet:[.1,.18,-.85],arms:{hand:[.23,.05,.44],pole:[.7,.2,-1],h:[0,0,1]}},{hip:[0,.225,.018],pu:U(87)},reps(['Desça','Corpo em linha reta, cotovelos a uns 45°'],['Empurre','Empurre o chão até esticar os braços'],{lower:true})),
bentrow:move(102,bent,{arms:{u:[.25,.28,-1],f:[0,-1,.08]}},reps(['Puxe','Cotovelos para trás, junte as escápulas'],['Desça','Estique os braços sem curvar as costas']),{load:'pair',grip:'n'}),
reversefly:move(24,{...bent,pu:U(68),arms:{u:[.02,-1,0],f:[-.1,-1,.08]}},{arms:{u:[1,.05,.05],f:[1,-.08,.15]}},reps(['Abra','Braços para os lados, cotovelos levemente dobrados'],['Feche','Volte devagar, tronco parado']),{load:'pair',grip:'z'}),
sumo:move(20,{...stand,hip:[0,.89,0],feet:[.36,.08,0],toe:[.7,0,.75],knee:[.8,0,.6],arms:{u:[-.3,-1,.2],f:[-.33,-1,.1]}},{hip:[0,.53,-.12],pu:U(16),arms:{u:[-.3,-1,.12],f:[-.33,-1,.1]}},reps(['Agache','Joelhos abrindo na direção dos pés'],['Suba','Empurre o chão e contraia os glúteos'],{lower:true}),{load:'hang',grip:'x'}),
squat:move(48,{...stand,feet:[.17,.08,0],toe:[.3,0,1],knee:[.3,0,1],hip:[0,.92,0],arms:{u:[.2,-1,0],f:[.08,-1,0]}},{hip:[0,.47,-.27],pu:U(34),hu:U(12),arms:{u:[.3,-1,-.05],f:[.12,-1,0]}},reps(['Agache','Quadril para trás, pés inteiros no chão'],['Suba','Empurre o chão, peito aberto'],{lower:true}),{load:'pair',grip:'z'}),
reversecrunch:move(66,{...supine,feet:[.08,.45,.36],toe:[0,.6,1],knee:[0,1,-.5]},{hip:[0,.24,-.04],pu:U(-123),cu:U(-90),feet:[.08,.75,0],toe:[0,1,.3],knee:[0,.3,-1]},reps(['Suba o quadril','Leve os joelhos em direção ao peito'],['Desça','Volte devagar, sem embalo']),{pitch:20}),
sideplank:move(28,{hip:[.06,.17,0],pu:[.77,.64,0],side:[.64,-.77,0],footL:[-.74,.07,0],footR:[-.74,.17,0],toe:[0,0,1],knee:[0,0,1],armL:{u:[0,-1,0],f:[0,0,1],h:[0,0,1]},armR:{u:[-.9,-.3,.2],f:[-.95,-.1,-.1]}},{hip:[-.02,.37,0],pu:[.95,.31,0],side:[.31,-.95,0],footL:[-.85,.07,0],footR:[-.85,.18,0],armR:{u:[-.95,-.3,.2],f:[-.95,-.35,-.1]}},[[1,'Suba o quadril','Apoie o antebraço, cotovelo embaixo do ombro',OUT,1.2,0],[1,'Segure','Corpo em linha reta, quadril alto',FREE,4,0],[0,'Desça','Baixe o quadril com controle',IN,1.2,.4]],{native:'l'}),
bird:move(-58,{hip:[0,.49,-.2],pu:U(76.5),feet:[.1,.07,-.63],toe:[0,-.15,-1],knee:[0,-1,1],arms:{u:[0,-1,0],f:[0,-1,.02],h:[0,0,1]}},{armR:{u:[-.05,.12,1],f:[0,.08,1],h:[0,.05,1]},footL:[.1,.55,-1.05]},reps(['Estenda','Braço e perna opostos, quadril parado'],['Volte','Mão e joelho ao chão, sem girar o tronco']),{native:'r',alternate:true})
};
moves.hammer.grip='n';

const flip=v=>[-v[0],v[1],v[2]];
const arm=(p,s)=>{const own=p['arm'+s],k=s==='L'?1:-1,r=own??p.arms??down,out={...r};if(!own)for(const n of ['u','f','h','hand','pole'])if(r[n])out[n]=[r[n][0]*k,r[n][1],r[n][2]];return out};
const side=(p,s,many,one)=>{if(p[one+s])return p[one+s];const v=p[many];return [v[0]*(s==='L'?1:-1),v[1],v[2]]};
const expand=p=>{const q={hip:p.hip,pu:p.pu,cu:p.cu??p.pu,side:p.side??[1,0,0]};q.hu=p.hu??q.cu;for(const s of ['L','R'])q[s]={arm:arm(p,s),foot:side(p,s,'feet','foot'),toe:side(p,s,'toe','toe'),knee:side(p,s,'knee','knee')};return q};
function blend(a,b,t){const q={hip:mix(a.hip,b.hip,t),pu:slerp(a.pu,b.pu,t),cu:slerp(a.cu,b.cu,t),hu:slerp(a.hu,b.hu,t),side:slerp(a.side,b.side,t)};
 for(const s of ['L','R']){const x=a[s],y=b[s],r={foot:mix(x.foot,y.foot,t),toe:slerp(x.toe,y.toe,t),knee:slerp(x.knee,y.knee,t),arm:{chest:x.arm.chest}};
  for(const n of ['u','f','h','pole'])if(x.arm[n]&&y.arm[n])r.arm[n]=slerp(x.arm[n],y.arm[n],t);if(x.arm.hand)r.arm.hand=mix(x.arm.hand,y.arm.hand,t);q[s]=r}
 return q}
function mirror(q){const m=x=>({foot:flip(x.foot),toe:flip(x.toe),knee:flip(x.knee),arm:Object.fromEntries(Object.entries(x.arm).map(([k,v])=>[k,Array.isArray(v)?flip(v):v]))});return {hip:flip(q.hip),pu:flip(q.pu),cu:flip(q.cu),hu:flip(q.hu),side:mul(flip(q.side),-1),L:m(q.R),R:m(q.L)}}
// Cinemática inversa de dois ossos: devolve a articulação do meio e a ponta alcançável.
function ik(from,to,a,b,pole){const v=sub(to,from),d=Math.min(len(v),a+b-1e-4),dir=unit(v),end=add(from,dir,d),x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));return {mid:add(add(from,dir,x),unit(perp(pole,dir),[0,0,1]),h),end}}
export function solve(q){
 const B=BONES,S=q.side,j={S,hip:q.hip,pu:q.pu,cu:q.cu,hu:q.hu,pf:unit(cross(S,q.pu)),cf:unit(cross(S,q.cu)),hf:unit(cross(S,q.hu))};
 j.waist=add(q.hip,q.pu,B.waist);j.neck=add(j.waist,q.cu,B.chest);const sh=add(j.waist,q.cu,B.chest-.05);j.shoulders=sh;
 for(const s of ['L','R']){const k=s==='L'?1:-1,p=q[s],hip=add(q.hip,S,B.hip*k),leg=ik(hip,p.foot,B.thigh,B.shin,p.knee),shoulder=add(sh,S,B.shoulder*k),r={hip,knee:leg.mid,ankle:leg.end,footTarget:p.foot,toe:p.toe,kneePole:p.knee,shoulder};
  if(p.arm.hand){const h=p.arm.hand,to=p.arm.chest?add(add(add(sh,S,h[0]),q.cu,h[1]),j.cf,h[2]):h,x=ik(shoulder,to,B.upper,B.fore,p.arm.pole);r.elbow=x.mid;r.wrist=x.end;r.handTarget=to}
  else{r.elbow=add(shoulder,unit(p.arm.u),B.upper);r.wrist=add(r.elbow,unit(p.arm.f),B.fore)}
  r.handDir=p.arm.h??(p.arm.chest?unit(add(unit(sub(r.wrist,r.elbow)),q.cu,.6)):unit(sub(r.wrist,r.elbow)));r.palm=add(r.wrist,r.handDir,B.hand*.65);j[s]=r}
 return j}
export const cycleTime=m=>m.phases.reduce((n,p)=>n+p[4]+p[5],0);
const cache=new Map(),keyframes=id=>{if(!cache.has(id))cache.set(id,[expand(moves[id].a),expand(moves[id].b)]);return cache.get(id)};
const ease=x=>x*x*(3-2*x);
/** Estado do personagem no instante t (segundos). want: 'l', 'r' ou vazio (alterna quando fizer sentido). */
export function sample(id,t,want=''){
 const m=moves[id],total=cycleTime(m),round=Math.floor(t/total);let x=t-round*total,from=0,phase=0;
 for(;phase<m.phases.length-1&&x>=m.phases[phase][4]+m.phases[phase][5];phase++){x-=m.phases[phase][4]+m.phases[phase][5];from=m.phases[phase][0]}
 const p=m.phases[phase],k=from+(p[0]-from)*ease(Math.min(1,x/p[4])),[a,b]=keyframes(id);
 const flipped=m.native?(want?want!==m.native:!!m.alternate&&round%2===1):false;let q=blend(a,b,k);if(flipped)q=mirror(q);
 return {joints:solve(q),k,phase,name:p[1],cue:p[2],breath:p[3],flipped,effort:p[3]===OUT?1:p[3]===FREE?1:.55}}
