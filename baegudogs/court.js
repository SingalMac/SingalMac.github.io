// Lightweight, resolution-aware broadcast renderer. Static arena is cached once per resize.
const canvas=$('court'),ctx=canvas.getContext('2d');let W=900,H=600,dpr=1,scene=document.createElement('canvas'),sc=scene.getContext('2d'),lastFrame=performance.now(),frameNo=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function project(x,y,z=0){const perspective=.66+.30*y;const top=Math.max(H*.12,50),span=H-top-Math.max(H*.12,25);return {x:W*.5+(x-.5)*W*.94*perspective,y:top+y*span-z*H*.40}}
function pathPoly(c,points,fill,stroke,width=1){c.beginPath();points.forEach((p,i)=>{let q=project(...p);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y)});c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function line(c,a,b,color='#ffedcb',width=1){let p=project(...a),q=project(...b);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function rounded(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}}
function seed(n){const a=Math.sin(n*127.1+311.7)*43758.5453123;return a-Math.floor(a)}
function cacheScene(){scene.width=canvas.width;scene.height=canvas.height;sc.setTransform(dpr,0,0,dpr,0,0);const bg=sc.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#5a7483');bg.addColorStop(.36,'#7998a5');bg.addColorStop(1,'#bdcdd0');sc.fillStyle=bg;sc.fillRect(0,0,W,H);
// Stadium tiers, aisle lights and spectators.
for(let row=0;row<5;row++){const y=H*(.035+row*.025),cols=Math.ceil(W/13);sc.fillStyle='#58758a';sc.fillRect(0,y+7,W,2);for(let col=0;col<cols;col++){const n=row*300+col,r=seed(n);if(r<.16)continue;const x=col*13+(row%2)*6,head=2+seed(n+20);sc.fillStyle=['#c1d9df','#eab699','#88babe','#a7c991','#d0b3c9'][Math.floor(r*5)];sc.globalAlpha=.24+row*.05;sc.beginPath();sc.arc(x,y,head,0,Math.PI*2);sc.fill();sc.fillStyle=['#344b62','#526440','#5d4958','#47596b'][col%4];sc.fillRect(x-3,y+3,6,5)}}sc.globalAlpha=1;
sc.fillStyle='#242935';sc.fillRect(0,H*.155,W,H*.033);sc.fillStyle='#ffca62';sc.fillRect(W*.025,H*.16,W*.15,2);sc.fillRect(W*.825,H*.16,W*.15,2);sc.font=`bold ${Math.max(8,W*.012)}px Arial`;sc.textAlign='center';sc.fillStyle='#f6f5ed';sc.fillText('W O N D E R D O G S   ·   H O M E   A R E N A',W*.5,H*.177);
// Cloth pennants and a hand-painted club mark above the stands.
for(let i=0;i<11;i++){const x=W*(.12+i*.076),y=H*.026;sc.fillStyle=i%2?'#da6252':'#edf0f5';sc.beginPath();sc.moveTo(x,y);sc.lineTo(x+W*.023,y);sc.lineTo(x+W*.012,y+H*.034);sc.closePath();sc.fill()}
// Spotlights on the air above the court.
for(const x of [.16,.83]){const g=sc.createRadialGradient(W*x,0,0,W*x,H*.4,H*.6);g.addColorStop(0,'#bddeed13');g.addColorStop(1,'#b4cce000');sc.fillStyle=g;sc.beginPath();sc.moveTo(W*x,0);sc.lineTo(W*(x-.25),H*.8);sc.lineTo(W*(x+.30),H*.8);sc.fill()}
pathPoly(sc,[[-.18,-.09],[1.18,-.09],[1.18,1.12],[-.18,1.12]],'#83aab5');pathPoly(sc,[[-.13,-.06],[1.13,-.06],[1.13,1.08],[-.13,1.08]],'#accaca');
const floor=sc.createLinearGradient(0,H*.2,0,H*.9);floor.addColorStop(0,'#be8754');floor.addColorStop(.5,'#dbad70');floor.addColorStop(1,'#c7965e');pathPoly(sc,[[0,0],[1,0],[1,1],[0,1]],floor);
// Alternating timber planks and fine reflected grain.
for(let row=0;row<37;row++){const y=row/37;pathPoly(sc,[[0,y],[1,y],[1,y+1/37],[0,y+1/37]],row%2?'#ffe0a907':'#6b30050a');line(sc,[0,y],[1,y],'#7e401d16',.7);for(let k=0;k<4;k++){const x=(k*.28+(row%3)*.09)%1;line(sc,[x,y],[x,y+1/37],'#6d39121c',.6)}}
const light=sc.createRadialGradient(W*.5,H*.6,0,W*.5,H*.6,W*.6);light.addColorStop(0,'#fff9d529');light.addColorStop(1,'#ffdc8400');pathPoly(sc,[[0,0],[1,0],[1,1],[0,1]],light);
pathPoly(sc,[[0,0],[1,0],[1,1],[0,1]],null,'#ffffff',Math.max(1.5,W*.002));line(sc,[0,.333],[1,.333],'#faf9ef',1.4);line(sc,[0,.667],[1,.667],'#faf9ef',1.4);line(sc,[0,.5],[1,.5],'#ffffff',1.6);
// Fine grain and soft lamp reflections are cached with the wooden floor.
for(let i=0;i<900;i++){const x=seed(i+5200),y=seed(i+7800),len=.006+seed(i+9600)*.045;line(sc,[x,y],[Math.min(.999,x+len),y+seed(i+123)*.0015],i%3?'#79523712':'#fff4dc10',.5)}
for(const x of [.27,.73]){const q=project(x,.58);const glow=sc.createRadialGradient(q.x,q.y,0,q.x,q.y,W*.26);glow.addColorStop(0,'#fff3d511');glow.addColorStop(1,'#fff3d500');pathPoly(sc,[[0,0],[1,0],[1,1],[0,1]],glow)}
// Three-dimensional floor edge, sponsor mats and baseline branding.
pathPoly(sc,[[0,1],[1,1],[1,1.008],[0,1.008]],'#98623d');const logo=project(.5,.79);sc.save();sc.translate(logo.x,logo.y);sc.scale(1,.66);sc.textAlign='center';sc.fillStyle='#835b3939';sc.font=`italic 900 ${W*.045}px Arial`;sc.save();sc.scale(W*.027,W*.027);
sc.beginPath();sc.moveTo(-1,-1.45);sc.lineTo(-.32,-1.12);sc.lineTo(.32,-1.12);sc.lineTo(1,-1.45);sc.lineTo(.85,-.38);sc.lineTo(0,.06);sc.lineTo(-.85,-.38);sc.closePath();sc.fill();
sc.fillStyle='#ffe5b98c';
for(const d of [-1,1]){sc.beginPath();sc.ellipse(.43*d,-.72,.16,.07,-.45*d,0,7);sc.fill()}
sc.beginPath();sc.moveTo(-.2,-.44);sc.lineTo(.2,-.44);sc.lineTo(0,-.22);sc.fill();sc.restore();sc.font=`bold ${Math.max(9,W*.013)}px Arial`;sc.fillText('BAEGUDOGS',0,W*.024);sc.restore();
for(const x of [-.105,1.105]){const p=project(x,.45);sc.save();sc.translate(p.x,p.y);sc.rotate(x<0?-Math.PI/2:Math.PI/2);rounded(sc,-W*.10,-8,W*.20,16,3,'#0d2435');sc.fillStyle='#ffca62';sc.font=`bold ${Math.max(7,W*.009)}px Arial`;sc.textAlign='center';sc.fillText('BAEGUDOGS',0,3);sc.restore()}
// Bench silhouettes and scorer's table outside the sidelines.
for(const side of [-.17,1.17])for(let i=0;i<5;i++){const p=project(side,.28+i*.09);rounded(sc,p.x-5,p.y-10,10,13,2,'#152d40','#335365');sc.fillStyle='#566777';sc.beginPath();sc.arc(p.x,p.y-15,3,0,7);sc.fill();sc.fillStyle='#283e50';sc.fillRect(p.x-4,p.y-12,8,7)}
const vignette=sc.createRadialGradient(W*.5,H*.58,W*.23,W*.5,H*.5,W*.77);vignette.addColorStop(0,'#06102200');vignette.addColorStop(1,'#091d292b');sc.fillStyle=vignette;sc.fillRect(0,0,W,H);
}
function resize(){const r=canvas.getBoundingClientRect();if(r.width<1||r.height<1)return;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);cacheScene()}
new ResizeObserver(resize).observe(canvas);
function limb(c,points,color,width){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke()}
// The game clock drives the original, whole-body frames. Contacts stay on the simulation clock.
function footwork90(m,t,kind,f,cheer,still,slot){
 const u=m?Math.min(1,Math.max(0,(t-m.start)/m.duration)):1;
 const stride=m&&u>0&&u<1?(m.meters??Math.hypot(9*(m.to.x-m.from.x),18*(m.to.y-m.from.y))):0;
 const steps=stride<.36?0:Math.max(1,Math.min(Math.round(stride/.76),Math.ceil(m.duration/110)));
 const wave=steps?Math.sin(Math.PI*u):0,cycle=u*steps;
 let pose=wave>.23?(Math.floor(cycle)%2?1:2):0;
 let lean=steps?Math.sign(m.to.x-m.from.x)*wave*Math.min(.085,Math.abs(m.to.x-m.from.x)*.48):0;
 let bob=steps?-.023*Math.abs(Math.sin(Math.PI*cycle))*wave:.004*Math.sin(t/660+slot),jump=0;
 if(cheer)return {pose:7,jump:0,bob:0,lean:0};
 if(kind==='set'||kind==='dig'){
  pose=f<.91?(kind==='set'?4:3):0;
  bob+=(kind==='dig'?.044:-.022)*Math.sin(Math.PI*f);
  lean*=.4;
 }else if(['spike','tip','push','block','serve'].includes(kind)){
  const block=kind==='block',peak=kind==='spike'?.4:.5,off=block?.065:.115,land=.87;
  const h=kind==='spike'?.30:block?.23:kind==='serve'?.17:.11;
  pose=f<off||f>=land?0:block?6:5;
  if(f<off)bob+=.044*Math.sin(Math.PI*f/off);
  else if(f<land){
   const d=(f-peak)/(f<peak?peak-off:land-peak);
   jump=h*(1-d*d);
  }else bob+=.038*Math.sin(Math.PI*(f-land)/(1-land));
  lean*=.3;
 }
 return {pose,jump:still?0:jump,bob:still?0:bob,lean:still?0:lean};
}
function athlete(own,slot,t){
 const loc=currentPosition(own,slot),p=project(loc.x,loc.y),motion=(own?actorMotions:awayMotions)[slot],a=actions[(own?'h':'a')+slot],f=a?E.clamp((t-a.start)/a.duration,0,1):1,kind=a&&t>=a.start&&f<1?a.kind:'ready';
 const celebrating=celebrate&&celebrate.own===own&&t-celebrate.start<celebrate.duration,p0=own?E.player(s,slot):null,status=own?E.playerStatus(s,p0.id):null,selected=own&&highlight===slot&&['attack','execute'].includes(phase);
 const cast=CourtCast.identity(p0,slot,s.club.career.live?.opp??(s.finished?s.club.career.last?.opp:undefined)??s.matches%4);
 const height=E.clamp(Math.min(W*.194,H*.195),52,124)*(.78+loc.y*.23)*cast.look[4];
 const {pose,jump,bob,lean}=footwork90(motion,t,kind,f,celebrating,reduced,slot);
 const reactionAge=fanReaction?(t-fanReaction.start)/fanReaction.duration:2,reacting=own&&reactionAge>=0&&reactionAge<1;const cheerBob=celebrating&&!reduced?-Math.abs(Math.sin((t-celebrate.start)/155+slot*.7))*height*.07:0;ctx.save();const shadow=ctx.createRadialGradient(p.x,p.y+2,1,p.x,p.y+2,height*.29);shadow.addColorStop(0,'#14202066');shadow.addColorStop(1,'#14202000');ctx.fillStyle=shadow;ctx.beginPath();ctx.ellipse(p.x+3,p.y+3,height*.27,height*.065,0,0,7);ctx.fill();
 if(status||selected){const color=status?(status.bad?'#ff976e':'#bdff79'):'#d6ff68';ctx.strokeStyle=color;ctx.lineWidth=status?2:1.5;ctx.globalAlpha=.85;ctx.beginPath();ctx.ellipse(p.x,p.y+2,height*.29,height*.07,0,0,7);ctx.stroke();if(status&&!reduced){ctx.globalAlpha=.22;ctx.beginPath();ctx.ellipse(p.x,p.y+2,height*(.31+.045*Math.sin(t/180)),height*.085,0,0,7);ctx.stroke()}ctx.globalAlpha=1}
 ctx.save();ctx.translate(p.x,p.y+height*(bob-jump)+cheerBob);
 if(lean)ctx.rotate(lean);
 if(reacting&&!reduced&&!fanReaction.won&&Moments.slump>.5&&kind==='ready'){
  const sink=Math.sin(Math.PI*reactionAge);
  ctx.rotate((slot%2?1:-1)*.065*sink);
  ctx.strokeStyle='#273953';ctx.lineWidth=1.7;ctx.globalAlpha=sink;
  for(let i=0;i<3;i++){const dx=height*(.21+.057*i);ctx.beginPath();ctx.moveTo(dx,-height*.91+i*2);ctx.lineTo(dx,-height*.79+i*2);ctx.stroke()}
  ctx.globalAlpha=1
 }
 if(own&&s.started&&phase!=='point'&&phase!=='planning'&&a)Spark97.action(ctx,height,kind,f,t,cast,a);
 CourtCast.draw(ctx,cast,height,pose,t,reduced,reacting&&!fanReaction.won?Moments.slump:0);
 ctx.restore();
 const no=own?p0.no:[12,8,5,17,10,2][slot];ctx.textAlign='center';
 if(own||!celebrate?.own)courtTags.push({own,p,p0,no,slot,selected});
 if(status){const color=status.bad?'#ffb191':'#d1ff8b',top=p.y-height*(.92+jump),small=W<600,badge=status.label+' '+(status.bad?'↓':'↑')+' '+status.remaining+'R';ctx.font='bold '+(small?10:12)+'px Arial';const width=ctx.measureText(badge).width+12;rounded(ctx,p.x-width/2,top-16,width,18,5,status.bad?'#512d26ee':'#234234ee',status.bad?'#e7a080':'#b8e97b');ctx.fillStyle=color;ctx.fillText(badge,p.x,top-3);

 }
 ctx.restore();
}
function net(t){for(let i=0;i<=28;i++)line(ctx,[i/28,.5,.025],[i/28,.5,.22],'#dce8e870',.6);for(let j=0;j<=7;j++)line(ctx,[0,.5,.025+j*.195/7],[1,.5,.025+j*.195/7],'#cddfe16b',.6);line(ctx,[-.028,.5,0],[-.028,.5,.255],'#112e43',6);line(ctx,[1.028,.5,0],[1.028,.5,.255],'#112e43',6);line(ctx,[-.028,.5,.05],[-.028,.5,.22],'#86b9cd',3);line(ctx,[1.028,.5,.05],[1.028,.5,.22],'#86b9cd',3);line(ctx,[-.028,.5,.225],[1.028,.5,.225],'#eceddd',3);line(ctx,[0,.5,.22],[0,.5,.29],'#fff6e0',1.5);line(ctx,[1,.5,.22],[1,.5,.29],'#fff6e0',1.5);line(ctx,[0,.5,.265],[0,.5,.29],'#d76567',1.6);line(ctx,[1,.5,.265],[1,.5,.29],'#d76567',1.6)}
function defenseOverlay(t){
 const colors={left:'#73caff',middle:'#e7ff7b',right:'#ffb28e'};
 for(const o of laneOptions()){const x={left:.18,middle:.48,right:.82}[o.id],p=project(x,.56),picked=decision.locked&&decision.lane===o.id;ctx.save();ctx.globalAlpha=decision.locked&&!picked?.23:.95;ctx.strokeStyle=colors[o.id];ctx.fillStyle=colors[o.id]+'25';ctx.lineWidth=picked?3:1.5;ctx.beginPath();ctx.ellipse(p.x,p.y,Math.max(23,W*.04),Math.max(8,H*.017),0,0,7);ctx.fill();ctx.stroke();ctx.font='bold '+(W<600?11:14)+'px Arial';ctx.textAlign='center';ctx.fillStyle=colors[o.id];ctx.shadowColor='#071521';ctx.shadowBlur=5;ctx.fillText(o.title+' 블록',p.x,p.y+24);
 if(picked){for(const slot of decision.blockSlots){const loc=currentPosition(true,slot),from=project(loc.x,loc.y);ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(p.x,p.y);ctx.stroke()}ctx.setLineDash([])}ctx.restore()}
 const p=project(.57,.42,.23);ctx.save();ctx.strokeStyle='#7cdbff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,19,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,decision.remaining/decision.total));ctx.stroke();ctx.restore();
}
function tacticalOverlay(t){
 if(!s.started)return;
 if(!tacticEvent||t-tacticEvent.start>tacticEvent.duration)return;
 const e=tacticEvent,age=(t-e.start)/e.duration,a=project(e.from.x,e.from.y,e.from.z),b=project(e.to.x,e.to.y,0);ctx.save();ctx.globalAlpha=(1-age)*.8;ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.setLineDash([]);for(const wall of e.walls){const q=project(wall.x,wall.y);ctx.beginPath();ctx.ellipse(q.x,q.y,Math.max(12,W*.018)+Math.sin(age*8)*3,Math.max(4,H*.009),0,0,7);ctx.stroke()}ctx.restore()
}
// Cues show observable preparation and actual choices, never a guaranteed result.
function readingOverlay(t){
 if(!s.started||phase==='point')return;
 ctx.save();
 if(decision?.kind==='attack'&&courtCue&&t-courtCue.start<courtCue.duration){
  const m=currentPosition(false,2),q=project(m.x,m.y);ctx.strokeStyle='#ffb58c';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.ellipse(q.x,q.y,Math.max(15,W*.025),6,0,0,7);ctx.stroke();ctx.setLineDash([]);
  const p=project(setterTarget.x,setterTarget.y,setterTarget.z);ctx.strokeStyle='#bfe9dc';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,16,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,decision.remaining/decision.total));ctx.stroke();
 }
 if(commandCue&&t-commandCue.start<commandCue.duration){
  const c=commandCue,slots=c.kind==='defense'?(decision?.blockSlots||[]):c.slot==null?[]:[c.slot];
  for(const i of slots){const loc=currentPosition(true,i),q=project(loc.x,loc.y);ctx.strokeStyle=c.kind==='resolved'&&!c.followed?'#a6cfe7':'#d1f578';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(q.x,q.y,Math.max(16,W*.026),7,0,0,7);ctx.stroke()}
 }
 ctx.restore();
}
function socialReactions(t){
 const bubble=(slot,text,fill,ink,age=0)=>{const loc=currentPosition(true,slot),p=project(loc.x,loc.y),height=E.clamp(Math.min(W*.194,H*.195),52,124)*(.78+loc.y*.23);ctx.save();ctx.font='900 '+(W<600?12:15)+'px Arial';ctx.textAlign='center';const bw=ctx.measureText(text).width+18,bh=W<600?23:28,x=E.clamp(p.x,bw/2+5,W-bw/2-5),y=Math.max(34,p.y-height-12-(reduced?0:Math.sin(age*Math.PI)*7));rounded(ctx,x-bw/2,y-bh/2,bw,bh,10,fill,ink);ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(x-3,y+bh/2-1);ctx.lineTo(x+1,y+bh/2+5);ctx.lineTo(x+5,y+bh/2-1);ctx.fill();ctx.fillStyle=ink;ctx.fillText(text,x,y+5);ctx.restore()};
 if(playerCall&&t-playerCall.start>=0&&t-playerCall.start<playerCall.duration){const slot=Array.from({length:6},(_,i)=>i).find(i=>E.player(s,i)?.id===playerCall.id);if(slot!==undefined){const age=(t-playerCall.start)/playerCall.duration;bubble(slot,age<.4?(playerCall.bad?'앗!':'네!!'):(playerCall.bad?'집중할게요!':'맡겨주세요!'),'#fff2bd','#633d28',age)}}
 if(fanReaction&&t-fanReaction.start>=0&&t-fanReaction.start<fanReaction.duration){const age=(t-fanReaction.start)/fanReaction.duration;const slots=Array.from({length:6},(_,i)=>i).filter(i=>fanReaction.ids.includes(E.player(s,i)?.id));const lead=slots[0]??2;if(age<.78)bubble(lead,fanReaction.won?(fanReaction.directed?'약속대로!':'좋았어!'):'한 번 더!','#fff8e4',fanReaction.won?'#35634a':'#65617c',age);if(fanReaction.won&&!reduced){ctx.save();ctx.font='bold '+(W<600?16:21)+'px Arial';ctx.textAlign='center';for(const i of [0,1,2,3,4,5]){if(i===lead)continue;const loc=currentPosition(true,i),p=project(loc.x,loc.y);ctx.fillStyle=fanReaction.directed?'#fff1aa':'#fff6d4';ctx.globalAlpha=Math.min(1,(1-age)*3);ctx.fillText(i%2?'♡':'✦',p.x+12,p.y-Math.min(H*.15,90)-age*13)}ctx.restore()}}
 if(commandCue?.kind==='resolved'&&commandCue.followed&&commandCue.slot!=null&&t-commandCue.start<650&&t-commandCue.start>=0)bubble(commandCue.slot,'네!','#fff8e4','#35634a');
}
function readingLabels(t){
 if(!s.started||phase==='point')return;
 const small=W<600;
 const label=(text,x,y,color)=>{const q=project(x,y);ctx.save();ctx.font=`bold ${small?12:15}px Arial`;ctx.textAlign='center';const w=ctx.measureText(text).width+20,h=small?25:30,px=E.clamp(q.x,w/2+7,W-w/2-7),py=Math.max(H*.25,q.y-(small?48:68));rounded(ctx,px-w/2,py-h/2,w,h,5,'#0c2332ed',color+'99');ctx.fillStyle=color;ctx.fillText(text,px,py+(small?4:5));ctx.restore()};
 if(decision?.kind==='attack'&&courtCue&&t-courtCue.start<courtCue.duration)label(courtCue.text,.5,.38,'#ffcea9');
 if(!(readEffect&&t-readEffect.start<readEffect.duration)&&commandCue&&commandCue.kind==='resolved'&&t-commandCue.start<commandCue.duration&&commandCue.slot!=null&&(!commandCue.followed||t-commandCue.start>=650)){const p=currentPosition(true,commandCue.slot);label(commandCue.text,p.x,p.y,commandCue.followed?'#d1f578':'#c2dce9')}
 if(readEffect&&t-readEffect.start<readEffect.duration&&readEffect.x!=null)label(readEffect.text,readEffect.x,readEffect.y,readEffect.color||'#d1f578');
}
// Stadium LEDs and supporters sit behind the athletes and never affect rally time.
function stands96(t){
 const point=phase==='point'&&celebrate,hot=s.started&&Math.max(...s.score)>=4;
 const win=finale?.won||point?.own;
 const ink=win?'#ffdb75':point||finale?'#adcce7':hot&&s.score[0]===s.score[1]?'#ffd36a':hot&&s.score[0]<s.score[1]?'#ff997e':'#77f4dd';
 const lively=point||hot||finale?.won;
 const time=reduced?0:t*.001;
 ctx.save();
 const h=Math.max(12,H*.034),top=H-h-3;
 ctx.fillStyle='#10243b';ctx.fillRect(0,top,W,h);
 const label=finale?(win?'W O N D E R   H I G H':'FULL TIME'):point?(win?'원더고   + 1':'상대 득점'):hot?(s.score[0]===s.score[1]?'D E U C E':s.sets[s.score[0]>s.score[1]?0:1]===2?'MATCH POINT':'SET POINT'):'배 구 독 스   /   원 더 고';
 ctx.font='900 '+Math.min(14,h*.78)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle=ink;ctx.fillText(label,W*.5,top+h*.52,W*.48);
 for(const side of [0,1]){
  ctx.save();if(side){ctx.translate(W,0);ctx.scale(-1,1)}
  const w=W*.019;
  for(let i=0;i<12;i++){
   ctx.globalAlpha=lively?.5+.45*Math.cos(i*.65-time*6):.28+i*.04;
   ctx.fillRect(i*w,top+h*.31,w*.79,h*.38)
  }
  ctx.restore()
 }
 if(lively&&!reduced&&H>320){
  const n=Math.min(48,Math.floor(W/14));
  ctx.lineCap='round';ctx.lineWidth=2.4;
  for(let i=0;i<n;i++){
   const u=(i+.5)/n,x=u*W,y=H*(.035+.014*seed(260+i));
   const a=time*(win?8:4)-u*10,dy=Math.sin(a)*3;
   ctx.strokeStyle=i%3?ink:'#fff3ce';ctx.beginPath();ctx.moveTo(x,y+dy);ctx.lineTo(x+Math.cos(a)*3,y+dy-5);ctx.stroke()
  }
 }
 ctx.restore()
}
function coverage96(t){
 const b=s.club?.career?.live?.bench95;
 if(!s.started||!b?.left||b.set!==s.setNo||!(phase==='planning'||decision?.kind==='attack'&&!decision.closed))return;
 const x={left:.16,middle:.48,right:.84}[b.lane];
 ctx.save();ctx.globalAlpha=reduced?.8:.73+.14*Math.sin(t*.005);
 pathPoly(ctx,[[x-.14,.32],[x+.14,.32],[x+.14,.48],[x-.14,.48]],'#b331263a');
 for(let j=0;j<6;j++)line(ctx,[x-.14+j*.043,.47],[x-.10+j*.043,.33],'#ffdfae70',2);
 line(ctx,[x-.14,.32],[x+.14,.32],'#a63526',3);ctx.restore()
}
function ball96(b,r,t,kind){
 ctx.save();ctx.translate(b.x,b.y);
 ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fillStyle='#fffdf0';ctx.fill();
 ctx.lineWidth=1.35;ctx.strokeStyle='#123452';ctx.stroke();ctx.clip();
 ctx.save();ctx.scale(r,r);if(!reduced&&anim)ctx.rotate((t-anim.start)/(kind==='spike'?69:190));
 for(let i=0;i<3;i++){
  ctx.rotate(2*Math.PI/3);ctx.fillStyle=i===1?'#067ca0':'#ffc331';
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(.27,-.52,.58,-.63,1.2,-.44);
  ctx.lineTo(1.2,.18);ctx.quadraticCurveTo(.44,-.24,0,0);ctx.fill();
  ctx.strokeStyle='#103e68';ctx.lineWidth=.12;ctx.stroke()
 }
 ctx.restore();
 const g=ctx.createRadialGradient(-r*.4,-r*.46,0,0,0,r);
 g.addColorStop(0,'#ffffffc9');g.addColorStop(.6,'#ffffff00');g.addColorStop(1,'#102f5459');
 ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore()
}
function drawBall(current,t,kind){const b=project(current.x,current.y,current.z||0),shadow=project(current.x,current.y);const radius=E.clamp(W*.009,6.5,10);ctx.save();ctx.strokeStyle='#fff8cf70';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,radius+4,0,7);ctx.stroke();ctx.restore();ctx.fillStyle='#06142240';ctx.beginPath();ctx.ellipse(shadow.x+3,shadow.y+1,radius*(1.1-(current.z||0)),radius*.38,0,0,7);ctx.fill();if(!reduced&&anim&&['spike','tip','push','serve'].includes(anim.kind)){
 if(trail.at(-1)?.flight!==anim)trail=[];
 trail.push({x:b.x,y:b.y,t,flight:anim});trail=trail.filter(p=>t-p.t<100).slice(-8);if(anim.kind==='spike'&&trail.length>1){
 const a=trail[0],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
 if(len>6){
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(dy,dx));
 const flame=ctx.createLinearGradient(-len,0,0,0);
 flame.addColorStop(0,'#ffa34800');flame.addColorStop(.72,'#ffae4675');flame.addColorStop(1,'#fff6b5da');
 ctx.fillStyle=flame;ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(0,-radius*1.35);ctx.lineTo(0,radius*1.35);ctx.fill();
 ctx.strokeStyle='#fff1b6bf';ctx.lineWidth=1.4;
 for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(-len*.84,side*radius*1.75);ctx.lineTo(-radius*.6,side*radius*1.1);ctx.stroke()}
 ctx.restore();
 }}
 for(let i=1;i<trail.length;i++){ctx.beginPath();ctx.moveTo(trail[i-1].x,trail[i-1].y);ctx.lineTo(trail[i].x,trail[i].y);ctx.strokeStyle=anim.kind==='spike'?`rgba(245,248,207,${i/trail.length*.5})`:`rgba(158,225,255,${i/trail.length*.45})`;ctx.lineWidth=(anim.kind==='spike'?radius:2.5)*i/trail.length;ctx.stroke()}}
ball96(b,radius,t,kind)}
function contact95(p,a,k){
 if(a<0||a>=1||!['floor','block','receive'].includes(k))return;
 const net=k==='block',dig=k==='receive',r=Math.min(W,H)*(net?.13:dig?.07:.11),q=1-(1-a)**3;
 ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=(1-a)**1.5;
 ctx.strokeStyle=net?'#ffe492':dig?'#adf4ff':impact.color;
 ctx.lineWidth=2.5-a*2;ctx.lineCap='round';
 if(!net&&!dig){
  ctx.scale(1,.42);ctx.beginPath();ctx.arc(0,0,r*q,0,Math.PI*2);ctx.stroke()
 }
 for(let i=0;i<(net?7:dig?3:10);i++){
  const angle=net?Math.PI*(1+i/6):dig?Math.PI*(1.23+i*.21):Math.PI*i/5;
  const x=Math.cos(angle)*r,y=Math.sin(angle)*r,l=q*(1.12+i%2*.42);
  ctx.beginPath();ctx.moveTo(x*l*q*.86,y*l*q*.86);ctx.lineTo(x*l,y*l);ctx.stroke()
 }
 ctx.restore()
}
function drawEffects(t,dt){if(impact){const age=(t-impact.start)/(impact.kind==='floor'?840:640);if(age<1){const p=project(impact.x,impact.y,impact.z||0);ctx.save();if(!reduced)contact95(p,age*1.22,impact.kind);if(!reduced&&age<.62&&['spike','block','receive'].includes(impact.kind)){
 const burst=age/.62,hard=impact.kind!=='receive';
 ctx.lineCap='round';ctx.lineWidth=hard?2.5:1.5;ctx.strokeStyle=impact.kind==='block'?'#a4ecff':hard?'#fff4a8':'#f1fdff';ctx.globalAlpha=(1-burst)*.95;
 for(let i=0;i<(hard?10:6);i++){
 const a=i*Math.PI*2/(hard?10:6),r=6+burst*15,end=r+(1-burst)*(i%2?8:15)*impact.power;
 ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);ctx.lineTo(p.x+Math.cos(a)*end,p.y+Math.sin(a)*end);ctx.stroke()
 }}
 ctx.globalAlpha=(1-age)*.75;ctx.strokeStyle=impact.color;ctx.lineWidth=2*(1-age);ctx.beginPath();ctx.ellipse(p.x,p.y,7+age*35*impact.power,3+age*15*impact.power,0,0,7);ctx.stroke();ctx.restore()}else impact=null}particles=particles.filter(p=>t-p.start<p.life);for(const p of particles){const age=t-p.start,x=p.x+p.vx*age,y=p.y+p.vy*age,z=Math.max(0,p.z+p.vz*age-age*age*.000002),pos=project(x,y,z);ctx.globalAlpha=1-age/p.life;ctx.fillStyle=p.color;ctx.fillRect(pos.x,pos.y,2,2)}ctx.globalAlpha=1}
function updateCourtTargets(){}
function updateShoutTargets(){if(!shoutSelecting)return;const box=canvas.getBoundingClientRect(),arena=canvas.parentElement.getBoundingClientRect();$('shoutPlayerButtons').querySelectorAll('[data-shout-slot]').forEach(b=>{const slot=+b.dataset.shoutSlot,loc=currentPosition(true,slot),p=project(loc.x,loc.y),height=E.clamp(Math.min(W*.194,H*.195),52,124)*(.78+loc.y*.23);b.style.left=(box.left-arena.left+p.x)+'px';b.style.top=(box.top-arena.top+p.y-height*.45)+'px'})}
// Place tags after both teams so a nearer sprite cannot paint over a name.
const courtTags=[];
const tagAnchors=new Map();
function renderCourtTags(t){
 const small=W<600,compact=small&&H<350;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 const profiles=ServeRead.profiles(s,Club.opponent(s).receive);
 // Follow feet, never jump height or sprite draw order. Ignore small depth changes.
 for(const tag of courtTags){
  const {own,p,p0,no,slot}=tag,key=own?'h'+p0.id:'a'+slot;
  const text=own?p0.name+(compact?'':' '+p0.pos):no+' '+profiles[slot].pos;
  ctx.font='bold '+(own?(small?12:14):(small?10:11))+'px Arial';
  const w=Math.ceil(ctx.measureText(text).width)+8,h=own?19:14;
  const old=tagAnchors.get(key),base=E.clamp(p.y+4,4,H-h-3);
  let y=base;
  if(old&&old.W===W&&old.H===H&&t-old.t<250){
   const delta=base-old.y,step=1-Math.exp(-Math.max(0,t-old.t)/85);
   y=base-E.clamp(delta-Math.sign(delta)*Math.max(0,Math.abs(delta)-4)*step,-13,13);
  }
  tagAnchors.set(key,{W,H,t,y});
  Object.assign(tag,{text,font:ctx.font,w,h,y:Math.round(y),x:E.clamp(p.x,w/2+2,W-w/2-2)});
 }
 // Resolve crowding sideways only. Fade out the separation near row boundaries.
 courtTags.sort((a,b)=>a.p.x-b.p.x||a.slot-b.slot);
 for(let pass=0;pass<6;pass++){
  let moved=false;
  for(let i=0;i<courtTags.length;i++)for(let j=i+1;j<courtTags.length;j++){
   const a=courtTags[i],b=courtTags[j],gap=Math.max(a.y-b.y-b.h,b.y-a.y-a.h);
   if(gap>=8)continue;
   const push=((a.w+b.w)/2+3)*E.clamp((8-gap)/8,0,1)-(b.x-a.x);
   if(push<.1)continue;
   const left=a.x-a.w/2-2,right=W-b.x-b.w/2-2;
   const dx=Math.min(left,Math.max(push/2,push-right));
   a.x-=dx;b.x+=Math.min(right,push-dx);moved=true;
  }
  if(!moved)break;
 }
 for(const tag of courtTags){
  const {own,p0,selected,text,w,h,y}=tag,x=Math.round(tag.x),lib=own&&p0.pos==='L';
  ctx.font=tag.font;
  rounded(ctx,x-w/2,y,w,h,4,lib?'#814333f5':own?'#20324af2':'#18374cde',selected?'#ffdb62':lib?'#ffca62':own?'#d3e1ef':undefined);
  ctx.fillStyle=own?'#fff':'#e1efff';ctx.fillText(text,x,y+(own?8:7));

 }
 ctx.restore();
}
function frame(raw){updateCourtTargets();updateShoutTargets();const delta=Math.max(0,raw-lastFrame);lastFrame=raw;const stopped=paused()||(typeof prologueWaitingInput==='function'&&prologueWaitingInput());const dt=stopped?0:slowCall&&orderContext()!=="none"?delta*.5:anim?.dramatic?delta*Moments.scale(anim,gameTime):delta;gameTime+=dt;const t=gameTime;tickLive(t);let current=ball,kind='pass';if(anim){const f=E.clamp((t-anim.start)/anim.duration,0,1);kind=anim.kind;current=R.sample(anim,f);if(f>=1){ball={...anim.to};const done=anim.resolve;anim=null;done()}}
if(!$('matchView').hidden){ctx.clearRect(0,0,W,H);ctx.save();if(!reduced&&shake>.1&&!stopped){ctx.translate(Math.sin(t*1.7)*shake,Math.cos(t*2)*shake*.55);shake*=.86}ctx.drawImage(scene,0,0,scene.width,scene.height,0,0,W,H);stands96(t);if(finale){
  for(const i of [0,5,4,1,2,3])athlete(false,i,t);
  net(t);ctx.fillStyle=finale.won?'#132b421f':'#1a284756';ctx.fillRect(0,0,W,H);
  courtTags.length=0;finalPlayers(t);Spark97.paint(t);ctx.restore();requestAnimationFrame(frame);return;
 }coverage96(t);readingOverlay(t);tacticalOverlay(t);courtTags.length=0;for(const i of [0,5,4,1,2,3].sort((a,b)=>currentPosition(false,a).y-currentPosition(false,b).y))athlete(false,i,t);net(t);for(const i of [1,2,3,0,5,4].sort((a,b)=>currentPosition(true,a).y-currentPosition(true,b).y))athlete(true,i,t);ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);renderCourtTags(t);ctx.restore();paintBursts(t);Moments.paint(t);if(current)drawBall(current,t,kind);drawEffects(t,dt);readingLabels(t);socialReactions(t);Spark97.paint(t);ctx.restore()}requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',()=>{lastFrame=performance.now();if(document.hidden&&s.started&&!matchPaused&&!finale){matchPaused=true;update();renderControls()}});resize();requestAnimationFrame(frame);

