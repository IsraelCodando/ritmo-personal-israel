/* Personagem 3D que demonstra os exercícios. Desenho original em WebGL, sem mídia nem bibliotecas externas.
   Um único contexto WebGL desenha todas as demonstrações visíveis e copia cada uma para o seu canvas. */
import {moves,sample,cycleTime,add,sub,mul,dot,cross,len,unit,perp,mix} from './moves.js';

const VERT=`attribute vec3 p;attribute vec3 n;attribute float t;
uniform mat4 vp;uniform vec3 a,b,ax,ay,az;uniform vec4 r;uniform float shadow;varying vec3 vn,vw;
void main(){float rad=mix(r.x,r.y,t)+r.z*sin(3.14159*t);
 vec3 w=mix(a,b,t)+(ax*p.x+ay*p.y*r.w+az*p.z)*rad;
 vn=ax*n.x+ay*n.y/r.w+az*n.z;
 if(shadow>.5)w=vec3(w.x-w.y*.22,.002,w.z-w.y*.12);
 vw=w;gl_Position=vp*vec4(w,1.);}`;
const FRAG=`precision highp float;varying vec3 vn,vw;uniform vec3 color,eye,center;uniform float shadow,glow,reach,sheen;
void main(){if(shadow>.5){float f=1.-smoothstep(reach*.55,reach,length(vw.xz-center.xz));gl_FragColor=vec4(color*f,f);return;}
 vec3 n=normalize(vn),v=normalize(eye-vw),l=normalize(vec3(.35,.8,.45)+v*.55);
 float d=max(dot(n,l),0.),h=.5+.5*n.y,rim=pow(1.-max(dot(n,v),0.),3.),s=pow(max(dot(n,normalize(l+v)),0.),32.);
 vec3 c=color*(.34+.2*h+.62*d)+vec3(.55,.48,.85)*rim*.28+vec3(1.)*s*sheen+color*glow*.35;gl_FragColor=vec4(c,1.);}`;

let gl=null,failed=false,surface=null,U={},meshes={};
function mesh(rows){const data=[],index=[],w=rows[0].length;rows.forEach(r=>r.forEach(v=>data.push(...v)));for(let i=0;i<rows.length-1;i++)for(let j=0;j<w-1;j++){const q=i*w+j;index.push(q,q+1,q+w,q+1,q+w+1,q+w)}
 const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(index),gl.STATIC_DRAW);return {vb,ib,count:index.length}}
function setup(){
 if(gl&&!gl.isContextLost())return true;if(failed)return false;
 surface=document.createElement('canvas');surface.width=surface.height=16;gl=surface.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl){failed=true;return false}
 const program=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(program,s)}
 ['p','n','t'].forEach((n,i)=>gl.bindAttribLocation(program,i,n));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(program));gl=null;failed=true;return false}
 gl.useProgram(program);U={};for(const n of ['vp','a','b','ax','ay','az','r','shadow','color','eye','center','glow','reach','sheen'])U[n]=gl.getUniformLocation(program,n);
 const N=22,ring=(z,rad,t,nz)=>Array.from({length:N+1},(_,j)=>{const w=j/N*Math.PI*2,x=Math.cos(w),y=Math.sin(w);return [x*rad,y*rad,z,...(nz===undefined?[x*rad,y*rad,z]:nz?[0,0,nz]:[x,y,0]),t]});
 const round=[];for(let i=0;i<=6;i++){const w=-Math.PI/2+i/6*Math.PI/2;round.push(ring(Math.sin(w),Math.cos(w),0))}for(let i=1;i<10;i++)round.push(ring(0,1,i/10));for(let i=0;i<=6;i++){const w=i/6*Math.PI/2;round.push(ring(Math.sin(w),Math.cos(w),1))}
 meshes={round:mesh(round),disc:mesh([ring(0,0,0,-1),ring(0,1,0,-1),ring(0,1,0,0),ring(0,1,1,0),ring(0,1,1,1),ring(0,0,1,1)])};
 for(let i=0;i<3;i++)gl.enableVertexAttribArray(i);gl.enable(gl.DEPTH_TEST);return true}

const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const C={skin:rgb('#b4aec6'),hair:rgb('#2a2438'),shorts:rgb('#4c2a96'),shoe:rgb('#7c3aed'),sole:rgb('#ece9f5'),eye:rgb('#1b1626'),main:rgb('#ff5a36'),second:rgb('#f0a868'),steel:rgb('#c9ccd6'),plate:rgb('#3a3a4a')};

/** Corpo como lista de volumes arredondados presos ao esqueleto. */
export function body(j,exercise,move,effort,turn=0){
 let tag='';const list=[],put=(a,b,ra,rb,color,o={})=>list.push({tag,a,b,ra,rb,bulge:o.bulge??0,flat:o.flat??1,hint:o.hint??[1,0,0],color,glow:o.glow??0,mesh:o.mesh??'round',sheen:o.sheen??.1});
 const paint=(name,base=C.skin)=>{const main=exercise.muscle===name;if(!main&&!exercise.secondary?.includes(name))return {color:base,glow:0,on:false};const to=main?C.main:C.second,k=main?.8+.2*effort:.6;return {color:base===C.skin||main?base.map((v,i)=>v+(to[i]-v)*k):to,glow:main?effort*.55:.1,on:true}};
 // Com um halter só, acende apenas o lado que está trabalhando.
 const working=move.load==='R'?(j.flipped?1:-1):0,idle=k=>working&&k!==working;
 const muscle=(name,a,b,ra,rb,o={},base)=>{const m=o.idle?{color:base??C.skin,glow:0}:paint(name,base);put(a,b,ra,rb,m.color,{...o,glow:m.glow})};
 /* Mão com dedos: fecha em volta da barra, apoia a anilha por baixo ou fica relaxada. */
 const hand=(p,k)=>{const d=p.handDir,n=p.palmNormal,b=unit(cross(d,n)),q=(x,y,z)=>add(add(add(p.wrist,d,x),n,y),b,z),th=-k;
  put(q(-.005,0,0),q(.055,0,0),.026,.033,C.skin,{hint:b,flat:.62});
  const curl=p.hold==='bar'?[[.074,.002],[.093,.03],[.075,.054],[.047,.05]]:p.hold==='cup'?[[.074,.002],[.102,.008],[.122,.022]]:p.flat?[[.074,0],[.102,.002],[.122,.004]]:[[.074,.002],[.1,.012],[.114,.03]];
  for(let i=0;i<4;i++){const z=(i-1.5)*.0165,short=i===0||i===3?.93:1;for(let x=0;x<curl.length-1;x++)put(q(curl[x][0]*short,curl[x][1],z),q(curl[x+1][0]*short,curl[x+1][1],z),.0098-.0006*x,.0092-.0006*x,C.skin)}
  const thumb=p.hold==='bar'?[[.02,.012,.03],[.045,.046,.034],[.068,.056,.012]]:[[.018,.006,.028],[.045,.014,.044],[.066,.018,.046]];
  for(let x=0;x<2;x++)put(q(thumb[x][0],thumb[x][1],thumb[x][2]*th),q(thumb[x+1][0],thumb[x+1][1],thumb[x+1][2]*th),.0125-.001*x,.0105,C.skin)};
 const {S,cs:T,pu,cu,hu,pf,cf,hf,hip,waist}=j,at=(o,s,u,f,U_=cu,F=cf,X=U_===pu?S:T)=>add(add(add(o,X,s),U_,u),F,f);
 const legsOn=['Quadríceps','Posterior de coxa','Glúteos'].some(n=>paint(n).on);
 tag='pelvis';put(add(hip,pu,-.02),add(hip,pu,.075),.142,.132,C.shorts,{flat:.74,hint:S,sheen:.03});
 tag='torso';put(add(hip,pu,.09),add(waist,cu,.06),.118,.128,C.skin,{flat:.7,hint:S});
 put(add(waist,cu,.07),add(waist,cu,.2),.138,.158,C.skin,{flat:.68,hint:T});
 put(at(j.shoulders,-.12,0,-.01),at(j.shoulders,.12,0,-.01),.066,.066,C.skin,{hint:cu});
 for(const k of [-1,1]){
  muscle('Peito',at(waist,.045*k,.185,.082),at(waist,.115*k,.205,.066),.06,.052,{hint:cu,flat:.62});
  const armUp=j[k===1?'L':'R'],reach=add(armUp.shoulder,unit(sub(armUp.elbow,armUp.shoulder)),.05);
  muscle('Peito',at(waist,.105*k,.21,.062),add(reach,cf,.012),.046,.034,{hint:cu,flat:.7});
  put(at(waist,.115*k,.12,-.02),add(reach,cu,-.01),.05,.036,C.skin);
  for(let i=0;i<3;i++)muscle('Abdômen',at(waist,.036*k,.095-.062*i,.082),at(waist,.044*k,.095-.062*i,.079),.031,.029,{hint:cu,flat:.55});
  muscle('Abdômen',at(waist,.1*k,.08,.035),at(waist,.098*k,-.06,.035),.034,.032,{hint:S});
  muscle('Costas',at(waist,.055*k,-.03,-.055),at(waist,.115*k,.2,-.06),.036,.062,{hint:S,flat:.8,idle:idle(k)});
  muscle('Costas',at(waist,.03*k,-.08,-.066),at(waist,.035*k,.2,-.082),.026,.034,{hint:S,idle:idle(k)});
  muscle('Trapézio',at(j.neck,.02*k,.03,-.02),at(j.shoulders,.13*k,.035,-.02),.04,.034,{hint:cf});
  muscle('Glúteos',at(hip,.068*k,-.005,-.062,pu,pf),at(hip,.075*k,-.045,-.06,pu,pf),.082,.078,{},C.shorts)}
 tag='head';put(add(j.neck,cu,-.03),add(j.neck,hu,.09),.055,.05,C.skin);
 const head=add(j.neck,hu,.17),h=(s,u,f)=>at(head,s,u,f,hu,hf);
 put(h(0,-.045,.022),h(0,.03,0),.066,.094,C.skin,{hint:S,flat:1.06});put(h(0,.052,-.02),h(0,.02,-.03),.097,.092,C.hair,{hint:S,flat:1.03,sheen:.2});put(h(0,.085,.025),h(0,.08,.04),.066,.055,C.hair,{hint:S,sheen:.2});
 put(h(0,.005,.098),h(0,-.018,.106),.009,.014,C.skin);
 for(const k of [-1,1]){put(h(.034*k,.012,.087),h(.034*k,.018,.087),.0105,.0105,C.eye,{sheen:.6});put(h(.022*k,.038,.092),h(.048*k,.038,.084),.006,.005,C.hair);put(h(.095*k,.01,-.005),h(.095*k,-.012,0),.018,.013,C.skin)}
 for(const s of ['L','R']){const p=j[s],k=s==='L'?1:-1,u=unit(sub(p.elbow,p.shoulder)),f=unit(sub(p.wrist,p.elbow)),flex=Math.max(0,Math.min(1,(1-dot(u,f))/2));
  const front=p.front,on=(o,d,x,off,dir)=>add(add(o,d,x),dir,off),out=unit(perp(mul(T,k),u),cf);tag='arm'+s;
  muscle('Ombros',on(p.shoulder,u,0,.006,out),on(p.shoulder,u,.095,.008,out),.063,.045,{idle:idle(k)});
  put(p.shoulder,p.elbow,.048,.037,C.skin);
  muscle('Bíceps',on(p.shoulder,u,.1,.013,front),on(p.shoulder,u,.235,.007,front),.034,.029,{bulge:.005+.013*flex,idle:idle(k)});
  muscle('Tríceps',on(p.shoulder,u,.08,-.016,front),on(p.shoulder,u,.225,-.009,front),.035,.029,{bulge:.007+.006*(1-flex),idle:idle(k)});
  muscle('Antebraços',p.elbow,add(p.elbow,f,.14),.037,.034,{bulge:.007,idle:idle(k)});muscle('Antebraços',add(p.elbow,f,.12),p.wrist,.036,.024,{idle:idle(k)});
  hand(p,k);
  tag='leg'+s;const t=unit(sub(p.knee,p.hip)),sh=unit(sub(p.ankle,p.knee)),kf=unit(add(mul(perp(sh,t),-1),perp(p.kneePole,t),.25),pf),sf=unit(add(mul(perp(t,sh),1),perp(p.kneePole,sh),.25),pf);
  put(p.hip,p.knee,.085,.053,C.skin);if(!legsOn)put(p.hip,add(p.hip,t,.17),.106,.102,C.shorts,{sheen:.03});
  muscle('Quadríceps',on(p.hip,t,.09,.03,kf),on(p.hip,t,.35,.017,kf),.062,.045,{bulge:.012});
  muscle('Posterior de coxa',on(p.hip,t,.1,-.03,kf),on(p.hip,t,.34,-.014,kf),.058,.038,{bulge:.008});
  put(p.knee,add(p.knee,sh,.02),.054,.05,C.skin);put(p.knee,p.ankle,.046,.033,C.skin);
  muscle('Panturrilhas',on(p.knee,sh,.07,-.022,sf),on(p.knee,sh,.22,-.012,sf),.04,.03,{bulge:.012});
  const toe=unit(p.toe),sole=unit(perp(mul(sh,1),toe),[0,-1,0]),heel=add(add(p.ankle,toe,-.035),sole,.028),tip=add(add(p.ankle,toe,.135),sole,.04),wide=unit(cross(toe,sole));
  put(p.ankle,add(p.ankle,sh,-.045),.036,.036,C.sole);put(heel,tip,.042,.036,C.shoe,{hint:wide,flat:.88,sheen:.25});put(add(heel,sole,.022),add(tip,sole,.014),.04,.037,C.sole,{hint:wide,flat:.45})}
 const bell=(c,axis)=>{const e=x=>add(c,axis,x);put(e(-.155),e(.155),.013,.013,C.steel,{mesh:'disc',sheen:.5});for(const k of [-1,1]){const a=k>0?1:-1;put(e(.068*a),e(.096*a),.066,.066,C.plate,{mesh:'disc',sheen:.3});put(e(.096*a),e(.118*a),.053,.053,C.shoe,{mesh:'disc',sheen:.3});put(e(.12*a),e(.138*a),.021,.021,C.steel,{mesh:'disc',sheen:.5})}};
 const grip=p=>add(add(p.wrist,p.handDir,.062),p.palmNormal,.031);
 if(move.load==='hang'||move.load==='chest'){tag='bell';const c=mul(add(j.L.palm,j.R.palm),.5),axis=move.load==='hang'?[0,1,0]:cu;bell(add(c,axis,-.084),axis)}
 else if(move.load==='rope'){tag='rope';const ends=['L','R'].map((s,i)=>{const p=j[s],o=mul(p.axis,(i?-1:1)*Math.sign(dot(p.axis,S)||1)),g=grip(p);put(add(g,o,-.05),add(g,o,.075),.013,.011,C.shoe,{sheen:.3});return add(g,o,.075)});
  // A corda passa sob os pés no ponto mais alto do pulo e por cima da cabeça no mais baixo.
  const w=(turn-.5)*Math.PI*2,dir=[0,-Math.cos(w),-Math.sin(w)],mid=mul(add(ends[0],ends[1]),.5),depth=Math.max(.2,mid[1]-.03),N=28,pt=i=>{const x=i/N,q=Math.sin(Math.PI*x)**.55,wide=1+.35*Math.sin(Math.PI*x);return add(add(mid,sub(mix(ends[0],ends[1],x),mid),wide),dir,depth*q)};
  for(let i=0;i<N;i++)put(pt(i),pt(i+1),.008,.008,C.second,{sheen:.3})}
 else if(move.load)for(const s of move.load==='R'?[j.flipped?'L':'R']:['L','R']){tag='bell'+s;bell(grip(j[s]),j[s].axis)}
 return list}

const frames=new Map();
/** Enquadramento que contém o movimento inteiro em qualquer ângulo de rotação. */
function framing(id){if(frames.has(id))return frames.get(id);let lo=[9,0,9],hi=[-9,-9,-9];const pts=[],total=cycleTime(moves[id]);
 for(let i=0;i<12;i++){const j=sample(id,total*i/12).joints;for(const q of [j.hip,add(j.neck,j.hu,.27),...['L','R'].flatMap(s=>[j[s].knee,add(j[s].ankle,unit(j[s].toe),.15),j[s].elbow,add(j[s].wrist,j[s].handDir,.1)])]){pts.push(q);for(let n=0;n<3;n++){lo[n]=Math.min(lo[n],q[n]);hi[n]=Math.max(hi[n],q[n])}}}
 if(moves[id].load==='rope'){hi[1]=Math.max(hi[1],1.93);pts.push([.5,0,.35],[-.5,0,-.35])}
 if(moves[id].native)hi[0]=Math.max(hi[0],-lo[0]),lo[0]=-hi[0];
 const center=[(lo[0]+hi[0])/2,(hi[1]+.04)/2,(lo[2]+hi[2])/2],wide=Math.max(...pts.map(q=>Math.hypot(q[0]-center[0],q[2]-center[2])))+.1,f={center,wide,high:hi[1]/2+.09};frames.set(id,f);return f}
function camera(f,yaw,pitch,aspect){
 const fov=.42,tan=Math.tan(fov/2),dist=Math.max((f.high*Math.cos(pitch)+f.wide*Math.sin(pitch))/tan,f.wide/(tan*aspect))+f.wide*.25,dir=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],eye=add(f.center,dir,dist),x=unit(cross([0,1,0],dir)),y=cross(dir,x),n=.1,z=30,s=1/tan,A=(z+n)/(n-z),B=2*z*n/(n-z);
 const tx=-dot(x,eye),ty=-dot(y,eye),tz=-dot(dir,eye);
 return {eye,vp:[s/aspect*x[0],s*y[0],A*dir[0],-dir[0],s/aspect*x[1],s*y[1],A*dir[1],-dir[1],s/aspect*x[2],s*y[2],A*dir[2],-dir[2],s/aspect*tx,s*ty,A*tz+B,-tz]}}
export function paintScene(canvas,exercise,pose,yaw,pitch,light){
 if(!setup())return;
 const w=canvas.width,h=canvas.height,move=moves[exercise.id],f=framing(exercise.id);if(surface.width<w||surface.height<h){surface.width=Math.max(surface.width,w);surface.height=Math.max(surface.height,h)}
 pose.joints.flipped=pose.flipped;const parts=body(pose.joints,exercise,move,move.hold?1:.35+.65*pose.effort,pose.turn),cam=camera(f,yaw,pitch,w/h);
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(U.vp,false,cam.vp);gl.uniform3fv(U.eye,cam.eye);gl.uniform3fv(U.center,f.center);gl.uniform1f(U.reach,f.wide*1.25);
 let bound=null;const draw=p=>{const m=meshes[p.mesh];if(bound!==m){bound=m;gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,28,12);gl.vertexAttribPointer(2,1,gl.FLOAT,false,28,24)}
  const v=sub(p.b,p.a),az=unit(v,[0,0,1]);let ax=perp(p.hint,az);if(len(ax)<.05)ax=perp(Math.abs(az[1])<.9?[0,1,0]:[0,0,1],az);ax=unit(ax);
  gl.uniform3fv(U.a,p.a);gl.uniform3fv(U.b,p.b);gl.uniform3fv(U.ax,ax);gl.uniform3fv(U.ay,cross(az,ax));gl.uniform3fv(U.az,az);gl.uniform4f(U.r,p.ra,p.rb,p.bulge,p.flat);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)};
 // Chão e sombra primeiro, sem profundidade; o corpo vem por cima.
 gl.disable(gl.DEPTH_TEST);gl.uniform1f(U.shadow,1);const c=[f.center[0],0,f.center[2]];gl.uniform3fv(U.color,light?rgb('#dfdaf0'):rgb('#2b2a3a'));draw({a:c,b:add(c,[0,.001,0]),ra:f.wide*1.25,rb:f.wide*1.25,bulge:0,flat:1,hint:[1,0,0],mesh:'disc'});
 gl.uniform3fv(U.color,light?rgb('#b9b1d2'):rgb('#15141d'));parts.forEach(draw);
 gl.enable(gl.DEPTH_TEST);gl.uniform1f(U.shadow,0);for(const p of parts){gl.uniform3fv(U.color,p.color);gl.uniform1f(U.glow,p.glow);gl.uniform1f(U.sheen,p.sheen);draw(p)}
 const out=canvas.getContext('2d');out.clearRect(0,0,w,h);out.drawImage(surface,0,surface.height-h,w,h,0,0,w,h)}

// Estado que sobrevive às re-renderizações da tela.
// Com animações reduzidas no sistema, as miniaturas ficam paradas; a demonstração aberta se move e pode ser pausada.
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const player={time:0,last:0,speed:1,paused:false,turn:{},raf:0};
let shown=[];
const RAD=Math.PI/180,turnOf=id=>player.turn[id]??={yaw:0,pitch:10,preset:'auto'};
function frame(now,force=false){
 player.raf=0;if(!shown.length||!shown[0].box.isConnected)return;
 const dt=now-player.last;if(!force&&dt<(shown.some(v=>v.full)?12:30)){player.raf=requestAnimationFrame(frame);return}
 player.last=now;if(!player.paused&&!force)player.time+=Math.min(dt,100)/1000*player.speed;
 const calm=still(),light=document.body.classList.contains('light');
 if(!document.hidden&&setup())for(const v of shown){
  const r=v.canvas.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)continue;
  const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(v.canvas.width!==w||v.canvas.height!==h){v.canvas.width=w;v.canvas.height=h}
  const pose=sample(v.exercise.id,calm&&!v.full?0:player.time,v.side),base=moves[v.exercise.id].yaw*(pose.flipped?-1:1),t=v.full?turnOf(v.exercise.id):{yaw:0,pitch:10,preset:'auto'};
  paintScene(v.canvas,v.exercise,pose,((t.preset==='auto'?base:0)+t.yaw)*RAD,(t.pitch+(t.preset==='auto'?(moves[v.exercise.id].pitch??10)-10:0))*RAD,light);
  if(v.full&&v.said!==pose.phase){v.said=pose.phase;v.box.querySelector('[data-demo-name]').textContent=pose.name;v.box.querySelector('[data-demo-breath]').textContent=pose.breath;v.box.querySelector('[data-demo-cue]').textContent=pose.cue}}
 if(failed)shown.forEach(v=>v.box.classList.add('no-3d'));
 if(!player.paused&&!failed)player.raf=requestAnimationFrame(frame)}
const wake=()=>{if(!shown.length)return;cancelAnimationFrame(player.raf);if(player.paused)frame(performance.now(),true);else{player.last=performance.now()-16;player.raf=requestAnimationFrame(frame)}};
function syncControls(box){const id=box.dataset.demo;box.querySelectorAll('[data-demo-action]').forEach(b=>{const [kind,value]=b.dataset.demoAction.split(':');if(kind==='play'){b.textContent=player.paused?'▶ Reproduzir':'❚❚ Pausar'}if(kind==='slow')b.setAttribute('aria-pressed',String(player.speed<1));if(kind==='view')b.setAttribute('aria-pressed',String(turnOf(id).preset===value))})}
let listening=false;
function listen(){if(listening)return;listening=true;
 document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-demo-action]');if(!b)return;const box=b.closest('[data-demo]'),[kind,value]=b.dataset.demoAction.split(':');
  if(kind==='play')player.paused=!player.paused;if(kind==='slow')player.speed=player.speed<1?1:.4;
  if(kind==='view')player.turn[box.dataset.demo]={yaw:{auto:0,front:0,side:90,back:180}[value],pitch:10,preset:value};
  document.querySelectorAll('[data-demo][data-full]').forEach(syncControls);wake()});
 let drag=null;
 document.addEventListener('pointerdown',ev=>{const c=ev.target.closest?.('[data-full] canvas');if(c)drag={id:c.closest('[data-demo]').dataset.demo,x:ev.clientX,y:ev.clientY}});
 document.addEventListener('pointermove',ev=>{if(!drag)return;const t=turnOf(drag.id);t.yaw-=(ev.clientX-drag.x)*.6;if(ev.pointerType==='mouse')t.pitch=Math.max(-2,Math.min(70,t.pitch+(ev.clientY-drag.y)*.4));drag.x=ev.clientX;drag.y=ev.clientY;if(player.paused)wake()});
 for(const n of ['pointerup','pointercancel'])document.addEventListener(n,()=>drag=null);
 addEventListener('scroll',()=>player.paused&&wake(),{passive:true,capture:true});addEventListener('resize',()=>player.paused&&wake());
 document.addEventListener('visibilitychange',()=>!document.hidden&&wake())}
/** Liga as demonstrações presentes na tela. */
export function drawAll(exercises=[]){
 listen();const byId=new Map(exercises.map(e=>[e.id,e]));
 const scope=document.querySelector('.modal')??document;
 shown=[...scope.querySelectorAll('[data-demo]')].map(box=>({box,canvas:box.querySelector('canvas'),exercise:byId.get(box.dataset.demo),side:box.dataset.side??'',full:'full' in box.dataset})).filter(v=>v.exercise&&moves[v.exercise.id]);
 shown.filter(v=>v.full).forEach(v=>syncControls(v.box));wake()}
