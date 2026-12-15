/* Original local schematic illustrations. No external media. */
export function drawAll(){document.querySelectorAll('canvas[data-pose]').forEach(canvas=>{
 const c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);
 const dark=!document.body.classList.contains('light'),line=dark?'#e2e8f0':'#3b3452',accent=dark?'#b49aff':'#6d28d9',dim=dark?'#747488':'#a9a3bd';
 const path=(pts,color=line,width=5)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
 const head=(x,y)=>{c.fillStyle=accent;c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.fill()};
 const weight=(x,y)=>{path([[x-10,y],[x+10,y]],accent,4);path([[x-8,y-5],[x-8,y+5]],accent,5);path([[x+8,y-5],[x+8,y+5]],accent,5)};
 const fig=(x,stage)=>{c.save();c.translate(x,0);let p=canvas.dataset.pose;
 path([[-63,145],[63,145]],dim,2);
 const stand=()=>{head(0,30);path([[0,43],[0,91]]);path([[0,91],[-18,119],[-18,144]]);path([[0,91],[18,119],[18,144]])};
 if(p==='curl'){stand();path([[-2,48],[-23,74],[-23,stage?48:105]]);path([[2,48],[23,74],[23,stage?48:105]]);weight(-23,stage?48:105);weight(23,stage?48:105)}
 else if(p==='triceps'){stand();path([[0,48],[-14,18],[-3,stage?6:43]]);path([[0,48],[14,18],[3,stage?6:43]]);weight(0,stage?6:43)}
 else if(p==='concentration'){head(-22,68);path([[-18,81],[0,119],[-29,128],[-47,145]]);path([[0,119],[25,109],[44,145]]);path([[-17,83],[17,110],[17,stage?79:137]]);weight(17,stage?79:137)}
 else if(p==='skull'){head(-49,132);path([[-37,132],[12,132],[34,104],[54,145]]);path([[-22,130],[-22,85],[stage?-22:-48,stage?51:104]]);weight(stage?-22:-48,stage?51:104)}
 else if(p==='push'){head(-49,stage?107:74);path([[-36,stage?113:82],[5,stage?117:102],[48,136],[59,145]]);path([[-28,stage?116:86],[stage?-13:-28,stage?129:118],[-28,145]])}
 else if(p==='reversefly'){head(31,51);path([[21,63],[-13,94],[-20,120],[-20,145]]);path([[-13,94],[8,121],[8,145]]);path([[21,63],[stage?-7:21,stage?47:91],[stage?-35:24,stage?40:116]]);weight(stage?-35:24,stage?40:116)}
 else if(p==='reversecrunch'){head(-50,132);path([[-38,132],[10,stage?117:132],[stage?-1:32,stage?86:105],[stage?22:52,stage?77:105]]);path([[-25,131],[-3,139]])}
 else if(p==='sideplank'){head(-43,stage?67:93);path([[-30,stage?77:103],[8,stage?91:125],[52,138],[60,145]]);path([[-25,stage?80:106],[-28,141],[-5,141]]);path([[-20,stage?85:109],[0,stage?67:102]])}
 else if(p==='bird'){head(-50,75);path([[-38,83],[12,86]]);path([[-30,85],[-30,140],[-16,140]]);path([[10,87],[12,124],[38,144]]);if(stage){path([[-32,84],[-65,77]]);path([[12,86],[59,81]])}else path([[-25,85],[-22,142]])}
 else if(p==='overhead'){stand();let y=stage?9:53;path([[0,48],[-24,54],[-24,y]]);path([[0,48],[24,54],[24,y]]);weight(-24,y);weight(24,y)}
 else if(p==='lateral'){stand();let end=stage?[-51,48]:[-25,103],endR=[-end[0],end[1]];path([[0,48],[-17,65],end]);path([[0,48],[17,65],endR]);weight(...end);weight(...endR)}
 else if(p==='squat'||p==='lunge'){let down=stage;head(0,down?54:30);path([[0,down?67:43],[-3,down?103:91]]);path([[-3,down?103:91],[-25,down?113:118],[-17,145]]);path([[-3,down?103:91],[p==='lunge'&&down?35:25,down?118:118],[p==='lunge'&&down?58:18,145]]);path([[0,down?70:48],[20,down?80:62],[8,down?75:57]]);weight(8,down?75:57)}
 else if(p==='row'||p==='hinge'){let bend=(p==='row'||stage);head(bend?34:0,bend?53:29);path([[bend?24:0,bend?64:43],[-13,94]]);path([[-13,94],[-20,120],[-20,145]]);path([[-13,94],[8,121],[8,145]]);path([[bend?24:0,bend?64:48],[24,stage&&p==='row'?83:99],[stage&&p==='row'?0:24,stage&&p==='row'?86:123]]);weight(stage&&p==='row'?0:24,stage&&p==='row'?86:123)}
 else if(p==='press'){head(-50,132);path([[-38,132],[12,132],[34,104],[54,145]]);path([[-22,130],[-22,stage?72:114]]);path([[-22,130],[3,stage?72:114]]);weight(-22,stage?72:114);weight(3,stage?72:114)}
 else if(p==='crunch'||p==='bridge'){let bridge=p==='bridge';head(-50+(stage&&!bridge?14:0),stage&&!bridge?111:133);path([[-39+(stage&&!bridge?12:0),stage&&!bridge?117:133],[12,stage&&bridge?103:133],[33,105],[53,145]]);path([[-26,stage&&!bridge?113:132],[-10,120]])}
 else if(p==='plank'){head(-48,95);path([[-36,104],[5,114],[50,134],[60,145]]);path([[-30,106],[-34,142],[-10,142]]);path([[5,114],[46,140],[60,145]])}
 else if(p==='deadbug'){head(-48,132);path([[-36,132],[8,132],[26,104],[45,104]]);path([[-24,132],[-24,stage?111:87]]);if(stage)path([[8,132],[35,132],[60,124]])}
 else if(p==='calf'){let off=stage?10:0;head(0,30-off);path([[0,43-off],[0,91-off],[-15,119-off],[-15,145-off],[-3,145]]);path([[0,91-off],[15,119-off],[15,145-off],[27,145]]);path([[0,50-off],[-15,86-off]]);path([[0,50-off],[15,86-off]])}
 else {c.fillStyle=dim;c.font='13px system-ui';c.textAlign='center';c.fillText('Consulte o passo a passo',0,90)}
 c.restore()};
 fig(112,false);fig(307,true);path([[199,90],[220,90]],accent,2);path([[215,85],[220,90],[215,95]],accent,2);
 c.font='bold 12px system-ui';c.textAlign='center';c.fillStyle=dim;c.fillText('POSIÇÃO INICIAL',112,167);c.fillText('MOVIMENTO / POSIÇÃO',307,167);
})}
