// Court-space effects are painted below the ball. No timers or gameplay random draws.
const courtBursts=[];
function arenaBurst(kind,point){
 if(reduced)return;
 const life=kind==='strike'?260:kind==='dig'?340:490;
 if(courtBursts.length>=3)courtBursts.shift();
 courtBursts.push({kind,point,start:gameNow(),life});
}
function paintBursts(t){
 for(let i=courtBursts.length-1;i>=0;i--){
  const {kind,point,start,life}=courtBursts[i],u=(t-start)/life;
  if(u>=1||u<0){courtBursts.splice(i,1);continue}
  const p=project(point.x,point.y,point.z||0),blue=kind==='wall'||kind==='dig',big=kind!=='strike';
  const color=blue?'#4ce4ff':kind==='counter'?'#ff5c92':'#ffae32',light=blue?'#c9ffff':'#fff2a6';
  const r=Math.min(W*.21,H*.26)*(big?1:.58),k=1-(1-u)**3;
  ctx.save();ctx.translate(p.x,p.y);ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=(1-u)*.72;
  if(big){
   ctx.save();ctx.strokeStyle=color;ctx.lineWidth=2.6*(1-u);
   for(let n=0;n<11;n++){
    ctx.rotate(2*Math.PI/11);
    const d=r*(.3+k*.86),tail=r*(1-u)*(.47+n%3*.23);
    ctx.beginPath();ctx.moveTo(d,0);ctx.lineTo(d+tail*.36,-4);ctx.lineTo(d+tail*.48,2);ctx.lineTo(d+tail,0);ctx.stroke();
   }
   ctx.restore();
  }
  const glow=ctx.createRadialGradient(0,0,0,0,0,r);
  glow.addColorStop(0,light);glow.addColorStop(.32,color+'88');glow.addColorStop(1,color+'00');
  ctx.fillStyle=glow;ctx.fillRect(-r,-r,2*r,2*r);
  ctx.strokeStyle=light;ctx.lineWidth=1+3*(1-u);
  ctx.beginPath();ctx.ellipse(0,0,r*(.16+.84*k),r*(.12+.48*k),blue?0:-.45,0,Math.PI*2);ctx.stroke();
  ctx.globalCompositeOperation='source-over';
  if(kind==='wall'){
   // Rising shield panels along the net.
   for(let j=-2;j<=2;j++){
    const h=r*(.55-.09*Math.abs(j))*(.4+k);
    ctx.fillStyle='#087ad090';ctx.strokeStyle=light;ctx.lineWidth=1.5;
    ctx.beginPath();ctx.roundRect(j*r*.25-r*.11,-h+r*.24,r*.22,h,3);ctx.fill();ctx.stroke();
   }
  }
  const n=big?20:10;
  for(let j=0;j<n;j++){
   const a=j*2*Math.PI/n+.14,len=r*(.59+(j*7%9)/14),x=len*(.17+k*.86),w=1+(j%3);
   ctx.save();ctx.rotate(a);ctx.fillStyle=j%3?color:light;ctx.globalAlpha=1-u*u;
   ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-w,w);ctx.lineTo(x-(1-u)*len*.47,0);ctx.lineTo(x-w,-w);ctx.fill();
   if(big&&j%3===0){ctx.fillStyle='white';ctx.fillRect(x+5,-1,3,3)}
   ctx.restore();
  }
  ctx.restore();
 }
}
function pointSpotlight(event,result){
 const wall=event.kind==='defense',rush=event.counter,player=s.players.find(p=>p.id===(wall?event.blockerId:event.actorIds?.at(-1)));
 if(!player)return;
 const digger=rush&&s.players.find(p=>p.id===event.diggerId);
 const label=wall?'블로킹':rush?'역습 성공':event.turned?'유인 성공':event.exploited?'빈틈 공략':event.name;
 const group=[...new Set([digger,...(event.actorIds||[]).map(id=>s.players.find(p=>p.id===id)),player].filter(Boolean))].slice(-3);
 const panel=document.createElement('div');
 panel.className='rush-card '+(wall?'ice':rush?'rose':'gold');
 panel.innerHTML=`<div class="rush-player relay">${group.map(p=>uxPortrait(p)).join("")}</div><div class="rush-copy"><span></span><strong></strong><b></b></div>`;
 panel.querySelector('span').textContent=result==='match'?'MATCH WINNER':result==='set'?'SET WINNER':wall?'KILL BLOCK':rush?'COUNTER ATTACK':'BAEGUDOGS';
 panel.querySelector('strong').textContent=label;
 panel.querySelector('b').textContent=group.length>1?group.map(p=>p.name).join(' · '):'배구독스 · '+player.name;
 $('controls').append(panel);
 if(result==='point'&&(wall||rush||event.turned))audio.tone(wall?392:523,.22,.045,'triangle',wall?587:784);
 return panel;
}
