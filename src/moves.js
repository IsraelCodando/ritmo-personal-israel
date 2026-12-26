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
const bent={hip:[0,.85,-.2],pu:U(60),feet:[.13,.08,0],toe:[.1,0,1],knee:[.1,0,1],arms:{u:[.12,-1,.05],f:[.12,-1,.05]}};
const plank={hip:[0,.297,0],pu:U(82),feet:[.1,.18,-.86],toe:[0,-1,.35],knee:[0,-1,0],arms:{u:[0,-1,0],f:[-.15,0,1],h:[-.15,0,1]}};
// Mãos dos dois lados do halter em pé, na altura da anilha de cima. chest = coordenadas do peito.
const chestHold={hand:[.088,-.1,.2],pole:[.6,-1,-.1],chest:true},clasp={hand:[.03,-.14,.21],pole:[.7,-1,-.1],chest:true};
const jump={hip:[0,.925,0],pu:U(3),feet:[.075,.08,0],toe:[.1,0,1],knee:[.1,0,1],arms:{u:[.22,-1,-.12],f:[.62,-.3,.72]}};
const seat={hip:[0,.13,0],pu:U(-38),feet:[.1,.08,.52],toe:[.05,0,1],knee:[.05,1,0],arms:{hand:[.088,-.14,.29],pole:[1,-.7,.1],chest:true}};
const TW=.64,turned=k=>[Math.cos(TW),k*Math.sin(TW)*Math.sin(38*Math.PI/180),k*Math.sin(TW)*Math.cos(38*Math.PI/180)];
const IN='Inspire',OUT='Expire',FREE='Respire normalmente';
// phases: [para onde vai (1 = pose b, 0 = pose a), nome, dica, respiração, segundos, pausa no fim]
const reps=(first,second,opt={})=>[[1,first[0],first[1],opt.lower?IN:OUT,opt.lower?2:1.3,.35],[0,second[0],second[1],opt.lower?OUT:IN,opt.lower?1.3:2,.45]];
const move=(yaw,a,b,phases,opt={})=>({yaw,a:{...a},b:{...a,...b},phases,...opt});

export const moves={
floor:move(48,{...supine,arms:{u:[.08,1,0],f:[-.06,1,0]}},{arms:{u:[.75,-.1,.65],f:[0,1,0]}},reps(['Desça','Braços a uns 45° do corpo, até tocar o chão'],['Empurre','Pesos para cima, punhos retos'],{lower:true}),{load:'pair',grip:'x',palm:'feet',pitch:20}),
row:move(-100,{hip:[0,.8,-.15],pu:U(60),footL:[.12,.08,.15],footR:[-.12,.08,-.25],toe:[.1,0,1],knee:[.1,0,1],armL:{hand:[.15,.6,.2],pole:[1,.2,-.4],h:[-.35,-.75,.55]},armR:{u:[-.13,-1,.05],f:[-.13,-1,.05]}},{armR:{u:[-.36,.28,-1],f:[-.03,-1,.08]}},reps(['Puxe','Cotovelo para trás, peso em direção ao quadril'],['Desça','Estique o braço devagar, sem girar o tronco']),{load:'R',palm:'in',grip:'n',native:'r'}),
shoulder:move(22,{...stand,arms:{u:[.75,-.65,.2],f:[-.05,1,0]}},{arms:{u:[.3,1,.04],f:[-.14,1,0]}},reps(['Empurre','Pesos para cima, abdômen firme'],['Desça','Volte até a altura dos ombros']),{load:'pair',palm:'front',grip:'x'}),
curl:move(38,{...stand,arms:{u:[.14,-1,.12],f:[.1,-1,.5]}},{arms:{u:[.14,-1,.16],f:[.08,.9,.42]}},reps(['Suba','Só o antebraço se move, cotovelo parado'],['Desça','Devagar, até quase esticar o braço']),{load:'pair',palm:'front',grip:'x'}),
hammer:move(38,{...stand,arms:{u:[.18,-1,0],f:[.19,-1,.12]}},{arms:{u:[.17,-1,.08],f:[.08,.85,.5]}},reps(['Suba','Palmas viradas uma para a outra'],['Desça','Devagar, sem balançar o corpo']),{load:'pair',palm:'in',grip:'n'}),
triceps:move(118,{...stand,arms:{hand:[.075,.5,-.13],pole:[.35,.6,1],chest:true}},{arms:{hand:[.075,.27,-.27],pole:[.25,1,.35],chest:true}},reps(['Desça','Peso atrás da cabeça, cotovelos apontando para cima'],['Estenda','Estique os braços sem abrir os cotovelos'],{lower:true}),{load:'hang',grip:'x'}),
lateral:move(12,{...stand,arms:{u:[.19,-1,0],f:[.17,-1,.12]}},{arms:{u:[1,-.03,.1],f:[1,-.03,.22]}},reps(['Eleve','Abra os braços até a altura dos ombros'],['Desça','Segure o peso na descida']),{load:'pair',palm:'in',grip:'z'}),
crunch:move(66,{...supine,arms:{u:[.12,.4,1],f:[0,.3,1]}},{cu:U(-64),hu:U(-66),arms:{u:[.12,.12,1],f:[0,.25,1]}},reps(['Suba','Tire só os ombros do chão, contraindo o abdômen'],['Desça','Volte devagar, sem puxar o pescoço']),{pitch:26}),
plank:move(66,plank,{hip:[0,.303,0]},[[1,'Segure','Corpo reto: ombros, quadril e tornozelos na mesma linha',FREE,1.8,0],[0,'Segure','Abdômen e glúteos firmes, sem deixar a lombar cair',FREE,1.8,0]],{hold:true}),
goblet:move(48,{...stand,feet:[.17,.08,0],toe:[.35,0,1],knee:[.4,0,1],hip:[0,.92,0],arms:chestHold},{hip:[0,.47,-.27],pu:U(30),hu:U(12)},reps(['Agache','Quadril para trás, joelhos na direção dos pés'],['Suba','Empurre o chão com o pé inteiro'],{lower:true}),{load:'chest',grip:'x'}),
rdl:move(108,{...stand,arms:{u:[.06,-1,.32],f:[.02,-1,.36]}},{hip:[0,.87,-.25],pu:U(74),hu:U(62),arms:{u:[.06,-1,.0],f:[.02,-1,.04]}},reps(['Desça','Quadril para trás, pesos perto das pernas, costas retas'],['Suba','Leve o quadril à frente e contraia os glúteos'],{lower:true}),{load:'pair',palm:'back',grip:'x'}),
lunge:move(58,{...stand,arms:clasp},{hip:[0,.55,-.32],footL:[.11,.08,0],footR:[-.11,.2,-.76],toeR:[0,-.75,.65],kneeR:[0,-1,.5]},reps(['Passo atrás','Desça até o joelho de trás chegar perto do chão'],['Volte','Empurre com o pé da frente e fique em pé'],{lower:true}),{native:'l',alternate:true}),
bridge:move(66,supine,{hip:[0,.4,-.09],pu:U(-125),hu:U(-90)},reps(['Suba o quadril','Aperte os glúteos até alinhar joelho, quadril e ombro'],['Desça','Volte devagar, sem arquear a lombar'])),
calf:move(125,stand,{hip:[0,1.018,.03],feet:[.11,.155,.03],toe:[.12,-.5,.86]},reps(['Suba','Fique na ponta dos pés e segure um instante'],['Desça','Calcanhares ao chão com controle'])),
deadbug:move(-60,{...supine,feet:[.1,.55,.43],toe:[0,1,.25],knee:[0,1,-.3],arms:{u:[.03,1,0],f:[0,1,0]}},{armR:{u:[-.08,.08,-1],f:[0,.05,-1]},footL:[.1,.24,.84]},reps(['Estenda','Braço e perna opostos, lombar colada no chão'],['Volte','Retorne ao centro com controle']),{native:'r',alternate:true}),
concentration:move(-34,{hip:[0,.13,0],pu:U(30),feet:[.25,.08,.58],toe:[.25,0,1],knee:[.12,1,0],armL:{hand:[.2,.46,.31],pole:[1,-.2,-.5]},armR:{u:[.2,-1,.3],f:[.22,-.42,1]}},{armR:{u:[.2,-1,.3],f:[.12,1,.2]}},reps(['Suba','Cotovelo apoiado na coxa, só o antebraço sobe'],['Desça','Estique devagar, sem soltar o peso']),{load:'R',palm:'front',grip:'x',native:'r'}),
skull:move(62,{...supine,arms:{u:[.02,1,-.05],f:[0,1,0]}},{arms:{u:[.02,1,-.08],f:[.03,-.35,-1]}},reps(['Desça','Dobre só os cotovelos, pesos ao lado da cabeça'],['Estenda','Estique os braços, cotovelos apontando para cima'],{lower:true}),{load:'pair',palm:'in',grip:'n'}),
push:move(38,{...plank,hip:[0,.44,-.02],pu:U(72.6),feet:[.1,.18,-.85],arms:{hand:[.23,.05,.44],pole:[.7,.2,-1],h:[0,0,1]}},{hip:[0,.225,.018],pu:U(87)},reps(['Desça','Corpo em linha reta, cotovelos a uns 45°'],['Empurre','Empurre o chão até esticar os braços'],{lower:true}),{pitch:3}),
bentrow:move(102,bent,{arms:{u:[.38,.28,-1],f:[.03,-1,.08]}},reps(['Puxe','Cotovelos para trás, junte as escápulas'],['Desça','Estique os braços sem curvar as costas']),{load:'pair',palm:'in',grip:'n'}),
reversefly:move(24,{...bent,pu:U(68),arms:{u:[.02,-1,.05],f:[-.1,-1,.12]}},{arms:{u:[1,.05,.05],f:[1,-.08,.15]}},reps(['Abra','Braços para os lados, cotovelos levemente dobrados'],['Feche','Volte devagar, tronco parado']),{load:'pair',palm:'in',grip:'z'}),
sumo:move(20,{...stand,hip:[0,.89,0],feet:[.36,.08,0],toe:[.7,0,.75],knee:[.8,0,.6],arms:{hand:[.075,.86,.16],pole:[1,-.2,-.3]}},{hip:[0,.53,-.12],pu:U(16),arms:{hand:[.075,.485,.12],pole:[1,-.2,-.3]}},reps(['Agache','Joelhos abrindo na direção dos pés'],['Suba','Empurre o chão e contraia os glúteos'],{lower:true}),{load:'hang',grip:'x'}),
squat:move(48,{...stand,feet:[.17,.08,0],toe:[.3,0,1],knee:[.3,0,1],hip:[0,.92,0],arms:{u:[.2,-1,0],f:[.18,-1,.06]}},{hip:[0,.47,-.27],pu:U(34),hu:U(12),arms:{u:[.42,-1,-.05],f:[.36,-1,.02]}},reps(['Agache','Quadril para trás, pés inteiros no chão'],['Suba','Empurre o chão, peito aberto'],{lower:true}),{load:'pair',palm:'in',grip:'z'}),
reversecrunch:move(66,{...supine,feet:[.08,.45,.36],toe:[0,.6,1],knee:[0,1,-.5]},{hip:[0,.24,-.04],pu:U(-123),cu:U(-90),feet:[.08,.75,0],toe:[0,1,.3],knee:[0,.3,-1]},reps(['Suba o quadril','Leve os joelhos em direção ao peito'],['Desça','Volte devagar, sem embalo']),{pitch:20}),
sideplank:move(28,{hip:[.06,.17,0],pu:[.77,.64,0],side:[.64,-.77,0],footL:[-.74,.07,0],footR:[-.74,.17,0],toe:[0,0,1],knee:[0,0,1],armL:{u:[0,-1,0],f:[0,0,1],h:[0,0,1]},armR:{u:[-.9,-.3,.2],f:[-.95,-.1,-.1]}},{hip:[-.02,.37,0],pu:[.95,.31,0],side:[.31,-.95,0],footL:[-.85,.07,0],footR:[-.85,.18,0],armR:{u:[-.95,-.3,.2],f:[-.95,-.35,-.1]}},[[1,'Suba o quadril','Apoie o antebraço, cotovelo embaixo do ombro',OUT,1.2,0],[1,'Segure','Corpo em linha reta, quadril alto',FREE,4,0],[0,'Desça','Baixe o quadril com controle',IN,1.2,.4]],{native:'l'}),
bird:move(-58,{hip:[0,.49,-.2],pu:U(76.5),feet:[.1,.07,-.63],toe:[0,-.15,-1],knee:[0,-1,1],arms:{u:[0,-1,0],f:[0,-1,.02],h:[0,0,1]}},{armR:{u:[-.05,.12,1],f:[0,.08,1],h:[0,.05,1]},footL:[.1,.55,-1.05]},reps(['Estenda','Braço e perna opostos, quadril parado'],['Volte','Mão e joelho ao chão, sem girar o tronco']),{native:'r',alternate:true}),
fly:move(30,{...supine,arms:{u:[.24,1,0],f:[-.1,1,0]}},{arms:{u:[1,-.12,.16],f:[.86,.5,.1]}},reps(['Abra','Como um abraço largo, até o braço encostar no chão'],['Feche','Aproxime os pesos apertando o peito'],{lower:true}),{load:'pair',palm:'in',grip:'z',pitch:24}),
squeeze:move(48,{...supine,arms:{hand:[.082,-.03,.52],pole:[.8,-.2,.5],h:[-.1,1,0],chest:true}},{arms:{hand:[.082,-.08,.2],pole:[.8,-.25,.5],h:[-.1,1,0],chest:true}},reps(['Desça','Pesos colados um no outro, até perto do peito'],['Empurre','Aperte um peso contra o outro o tempo todo'],{lower:true}),{load:'pair',palm:'in',grip:'z',pitch:20}),
wcrunch:move(66,{...supine,arms:chestHold},{cu:U(-62),hu:U(-62)},reps(['Suba','Tire os ombros do chão, peso firme no peito'],['Desça','Volte em 2 a 3 segundos, sem relaxar a barriga']),{load:'chest',grip:'x',pitch:26}),
twist:move(24,{...seat,cs:turned(1)},{cs:turned(-1)},[[1,'Gire','Vire o tronco inteiro, não só os braços',OUT,1.3,.3],[0,'Gire para o outro lado','Barriga firme e peito aberto',OUT,1.3,.3]],{load:'chest',grip:'x',pitch:18}),
sidebend:move(14,{...stand,armR:{u:[-.18,-1,0],f:[-.18,-1,.06]},armL:{hand:[.255,1.06,.0],pole:[1,.1,-.5],h:[-.55,-.35,.75]}},{cu:[-.4,.92,0],cs:[.92,.4,0],hu:[-.3,.95,0],armR:{u:[-.18,-1,0],f:[-.14,-1,.06]}},reps(['Incline','Desça o peso ao lado da perna, sem ir para a frente'],['Suba','Use a lateral da barriga para voltar ao centro'],{lower:true}),{load:'R',palm:'in',grip:'n',native:'r'}),
rope:move(32,jump,{hip:[0,1.035,0],feet:[.075,.19,0],toe:[.08,-.55,.84]},[[1,'Pule','Pulinhos baixos, gire a corda com os punhos',FREE,.24,0],[0,'Pule','Pulinhos baixos, gire a corda com os punhos',FREE,.24,0]],{hold:true,load:'rope',palm:'back',grip:'x'})
};

// Leva o vetor v junto com o menor giro que transforma a direção a em b.
const carry=(v,a,b)=>{const w=cross(a,b),c=dot(a,b);if(c<-.999)return v;return add(add(mul(v,c),cross(w,v)),w,dot(w,v)/(1+c))};
/* O cotovelo é uma dobradiça: guardamos o lado para onde ele dobra e o ângulo, em vez de interpolar o antebraço solto.
   Com o braço quase esticado o lado não é confiável, então ele vem da outra pose. */
function hinge(a,b){for(const s of ['L','R']){const info=[a,b].map(q=>{const {u,f}=q[s].arm;if(!u)return null;const U=unit(u),F=unit(f),bend=Math.acos(Math.max(-1,Math.min(1,dot(U,F))));return {U,bend,front:bend>.5?unit(perp(F,U)):null,q}});if(!info[0]||!info[1])continue;
 const [x,y]=info;if(!x.front&&!y.front){const cf=unit(cross(x.q.cs,x.q.cu));x.front=unit(perp(add(cf,x.q.cu,.5),x.U))}
 x.front??=unit(carry(y.front,y.U,x.U));y.front??=unit(carry(x.front,x.U,y.U));for(const i of info)Object.assign(i.q[s].arm,{u:i.U,front:i.front,bend:i.bend})}
 return [a,b]}
const flip=v=>[-v[0],v[1],v[2]];
const arm=(p,s)=>{const own=p['arm'+s],k=s==='L'?1:-1,r=own??p.arms??down,out={...r};if(!own)for(const n of ['u','f','h','hand','pole'])if(r[n])out[n]=[r[n][0]*k,r[n][1],r[n][2]];return out};
const side=(p,s,many,one)=>{if(p[one+s])return p[one+s];const v=p[many];return [v[0]*(s==='L'?1:-1),v[1],v[2]]};
const expand=p=>{const q={hip:p.hip,pu:p.pu,cu:p.cu??p.pu,side:p.side??[1,0,0]};q.cs=p.cs??q.side;q.hu=p.hu??q.cu;for(const s of ['L','R'])q[s]={arm:arm(p,s),foot:side(p,s,'feet','foot'),toe:side(p,s,'toe','toe'),knee:side(p,s,'knee','knee')};return q};
function blend(a,b,t){const q={hip:mix(a.hip,b.hip,t),pu:slerp(a.pu,b.pu,t),cu:slerp(a.cu,b.cu,t),hu:slerp(a.hu,b.hu,t),side:slerp(a.side,b.side,t),cs:slerp(a.cs,b.cs,t)};
 for(const s of ['L','R']){const x=a[s],y=b[s],r={foot:mix(x.foot,y.foot,t),toe:slerp(x.toe,y.toe,t),knee:slerp(x.knee,y.knee,t),arm:{chest:x.arm.chest}};
  for(const n of ['h','pole'])if(x.arm[n]&&y.arm[n])r.arm[n]=slerp(x.arm[n],y.arm[n],t);
  if(x.arm.u){const u=slerp(x.arm.u,y.arm.u,t),fr=unit(perp(slerp(x.arm.front,y.arm.front,t),u)),w=x.arm.bend+(y.arm.bend-x.arm.bend)*t;Object.assign(r.arm,{u,front:fr,f:add(mul(u,Math.cos(w)),fr,Math.sin(w))})}
  if(x.arm.hand)r.arm.hand=mix(x.arm.hand,y.arm.hand,t);q[s]=r}
 return q}
function mirror(q){const m=x=>({foot:flip(x.foot),toe:flip(x.toe),knee:flip(x.knee),arm:Object.fromEntries(Object.entries(x.arm).map(([k,v])=>[k,Array.isArray(v)?flip(v):v]))});return {hip:flip(q.hip),pu:flip(q.pu),cu:flip(q.cu),hu:flip(q.hu),side:mul(flip(q.side),-1),cs:mul(flip(q.cs),-1),L:m(q.R),R:m(q.L)}}
// Cinemática inversa de dois ossos: devolve a articulação do meio e a ponta alcançável.
function ik(from,to,a,b,pole){const v=sub(to,from),d=Math.min(len(v),a+b-1e-4),dir=unit(v),end=add(from,dir,d),x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));return {mid:add(add(from,dir,x),unit(perp(pole,dir),[0,0,1]),h),end}}
export function solve(q){
 const B=BONES,S=q.side,T=q.cs,j={S,cs:T,hip:q.hip,pu:q.pu,cu:q.cu,hu:q.hu,pf:unit(cross(S,q.pu)),cf:unit(cross(T,q.cu)),hf:unit(cross(unit(add(S,T)),q.hu))};
 j.waist=add(q.hip,q.pu,B.waist);j.neck=add(j.waist,q.cu,B.chest);const sh=add(j.waist,q.cu,B.chest-.05);j.shoulders=sh;
 for(const s of ['L','R']){const k=s==='L'?1:-1,p=q[s],hip=add(q.hip,S,B.hip*k),leg=ik(hip,p.foot,B.thigh,B.shin,p.knee),base=add(sh,T,B.shoulder*k),goal=p.arm.hand&&(p.arm.chest?add(add(add(sh,T,p.arm.hand[0]),q.cu,p.arm.hand[1]),j.cf,p.arm.hand[2]):p.arm.hand),lift=Math.max(0,dot(goal?unit(sub(goal,base)):p.arm.u,q.cu)),shoulder=add(add(base,q.cu,.035*lift),T,-.02*k*lift),r={hip,knee:leg.mid,ankle:leg.end,footTarget:p.foot,toe:p.toe,kneePole:p.knee,shoulder};
  if(p.arm.hand){const to=goal,x=ik(shoulder,to,B.upper,B.fore,p.arm.pole);r.elbow=x.mid;r.wrist=x.end;r.handTarget=to;const u=unit(sub(r.elbow,shoulder)),f=unit(sub(r.wrist,r.elbow));r.front=unit(add(perp(f,u),perp(p.arm.pole,u),-.15))}
  else{r.elbow=add(shoulder,unit(p.arm.u),B.upper);r.wrist=add(r.elbow,unit(p.arm.f),B.fore);r.front=p.arm.front}
  r.flat=!!p.arm.h;r.handDir=p.arm.h??unit(sub(r.wrist,r.elbow));r.palm=add(r.wrist,r.handDir,B.hand*.65);j[s]=r}
 return j}
export const cycleTime=m=>m.phases.reduce((n,p)=>n+p[4]+p[5],0);
const cache=new Map(),keyframes=id=>{if(!cache.has(id))cache.set(id,hinge(expand(moves[id].a),expand(moves[id].b)));return cache.get(id)};
const ease=x=>x*x*(3-2*x);
// Eixo da barra e direção da palma de cada mão. O lado da palma é escolhido uma vez por exercício para nunca virar no meio do movimento.
const palms=new Map();
function grips(id,j,flipped){
 const m=moves[id],cup=m.load==='hang'||m.load==='chest';
 for(const s of ['L','R']){const p=j[s],k=s==='L'?1:-1,f=unit(sub(p.wrist,p.elbow));
  const holds=m.load&&!cup&&(m.load!=='R'||s===(flipped?'L':'R'));
  if(cup){const inward=mul(j.cs,-k);p.palmNormal=unit(perp(inward,p.handDir),j.cf);p.hold='cup'}
  else if(holds){p.axis=m.grip==='n'?unit(cross([1,0,0],f),[0,0,1]):unit(perp(m.grip==='z'?[0,0,1]:[1,0,0],f),[1,0,0]);p.palmNormal=unit(cross(p.axis,p.handDir));p.hold='bar'}
  else {p.palmNormal=unit(perp(moves[id].a.arms?.h||p.flat?[0,-1,0]:mul(j.cs,-k),p.handDir),j.cf);p.hold='open'}}
 return j}
function orient(id,j,flipped){
 grips(id,j,flipped);const key=id+(flipped?'!':'');
 if(!palms.has(key)){const [a]=keyframes(id),r=grips(id,solve(flipped?mirror(a):a),flipped),want=moves[id].palm;palms.set(key,Object.fromEntries(['L','R'].map(s=>{const k=s==='L'?1:-1,to={front:r.cf,back:mul(r.cf,-1),feet:mul(r.cu,-1),in:mul(r.cs,-k)}[want];return [s,r[s].hold==='bar'&&to&&dot(r[s].palmNormal,to)<0?-1:1]})))}
 const sign=palms.get(key);for(const s of ['L','R'])j[s].palmNormal=mul(j[s].palmNormal,sign[s]);return j}
/** Estado do personagem no instante t (segundos). want: 'l', 'r' ou vazio (alterna quando fizer sentido). */
export function sample(id,t,want=''){
 const m=moves[id],total=cycleTime(m),round=Math.floor(t/total);let x=t-round*total,from=0,phase=0;
 for(;phase<m.phases.length-1&&x>=m.phases[phase][4]+m.phases[phase][5];phase++){x-=m.phases[phase][4]+m.phases[phase][5];from=m.phases[phase][0]}
 const p=m.phases[phase],k=from+(p[0]-from)*ease(Math.min(1,x/p[4])),[a,b]=keyframes(id);
 const flipped=m.native?(want?want!==m.native:!!m.alternate&&round%2===1):false;let q=blend(a,b,k);if(flipped)q=mirror(q);
 return {joints:orient(id,solve(q),flipped),turn:(t/total)%1,k,phase,name:p[1],cue:p[2],breath:p[3],flipped,effort:p[3]===OUT?1:p[3]===FREE?1:.55}}
