// Point art uses the scoreboard clock and clears before the next command window.
const Spark97=(()=>{
 let star=null;
 const art=new Map();
 function portrait(p){
  const src=globalThis.WonderVisuals?.portraits?.[p.lookId||p.id];
  if(!src||typeof Image==='undefined')return null;
  if(!art.has(src)){
   const im=new Image();im.decoding='async';im.src=src;art.set(src,im)
  }
  return art.get(src)
 }
 let run=0,burst=null;
 function prepare(){
  run=0;burst=null;star=null;art.clear();
  for(const p of s.players)portrait(p)
 }
 function strike(won,landing,score,event){
  if(!won){run=0;burst=null;return}
  run=score[0]+score[1]===1?1:run+1;
  const lead=score[0]===score[1]+1&&score[1]>=4;
  const call=lead?'듀스 돌파!':run>=2?run+'연속 득점!':event?.executed&&event.followed&&event.outcome==='kill'||event?.correct&&event.followed&&event.outcome==='block'?'작전 적중!':'';
  burst={landing,start:gameNow(),call,accent:lead||run>=3};
  return burst
 }
 function stamp(t){
  if(!burst||phase!=='point'&&!finale)return;
  const age=t-burst.start;
  if(age<0||age>=850)return;
  const {landing,accent}=burst,b=project(landing.x,landing.y,0),f=age/850;
  const r=Math.max(22,Math.min(54,Math.min(W,H)*.085));
  const x=Math.min(W-r,Math.max(r,b.x)),y=Math.min(H-r,Math.max(50+r,b.y));
  ctx.save();ctx.translate(x,y);
  ctx.globalAlpha=Math.min(1,(1-f)*3);
  if(!reduced){
   const spread=1-(1-Math.min(1,f*2.2))**3;
   for(let i=0;i<16;i++){
    ctx.rotate(Math.PI/8);ctx.beginPath();
    ctx.moveTo(r*(.22+spread*.86),0);ctx.lineTo(r*(.9+spread*(i%2?1.28:.8)),r*.05);ctx.lineTo(r*(.82+spread*.53),-r*.075);
    ctx.fillStyle=i%2?'#fff9ce':'#ffb223';ctx.fill()
   }
   ctx.translate(0,-r*.65*spread);
   const punch=1+.28*Math.sin(Math.PI*Math.min(1,f*3));ctx.scale(punch,punch)
  }
  ctx.font='italic 1000 '+Math.round(r*1.05)+'px Arial';ctx.lineJoin='round';ctx.lineWidth=r*.17;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#122343';ctx.strokeText('+1',0,0);
  ctx.fillStyle=accent?'#ffdd44':'#fff7bd';ctx.fillText('+1',0,0);ctx.restore()
 }

 function point(won,event,ace,match,duration){
  star=null;
  if(!won)return;
  const wall=event?.kind==='defense'&&event.outcome==='block',kill=event?.kind==='attack'&&event.outcome==='kill';
  if(!ace&&!wall&&!kill)return;
  const id=ace?ace:wall?event.blockerId:event.hitter97??event.actorIds?.at(-1);
  const player=s.players.find(p=>p.id===id);if(!player)return;
  const title=ace?'서브 에이스':wall?'킬 블록':event.tool95?'블록 아웃':event.counter?'역습 성공':event.tactic97==='quick'?'속공 득점':event.tactic97==='tip'?'페인트 득점':event.tactic97==='pipe'?'백어택':event.walls>=2?'블록 돌파':'공격 득점';
  star={player,title,image:portrait(player),start:gameNow(),duration:match?2450:duration+180,match,
   colors:wall?['#073887','#42e7ff']:ace?['#512496','#ffaaed']:event.counter?['#a22051','#ff8391']:['#ae3012','#ffcf45']}
 }
 function paint(t){
  stamp(t);
  if(!star||(!finale&&phase!=='point')||(!!finale!==star.match))return;
  const {player,title,image,start,duration,colors:[base,hi]}=star;
  const f=(t-start)/duration;
  if(f>=1||f<0){star=null;return}
  const w=Math.min(W*.98,H*1.7,680),h=Math.min(H*.26,w*.255);
  const v=reduced?1:Math.min(1,(t-start)/155,(duration-t+start)/230),u=1-(1-v)**3;
  ctx.save();ctx.globalAlpha=u;
  ctx.translate((W-w)/2-(1-u)*w*.22,Math.max(34,H*.093));
  ctx.scale(w/500,h/125);
  const poly=(d,fill)=>{ctx.fillStyle=fill;ctx.fill(new Path2D(d))};
  poly('M2 24L500 0L469 98L15 125L37 81Z','#08172e');
  poly('M24 25L492 4L461 94L7 118L37 79Z',hi);
  ctx.save();
  ctx.clip(new Path2D('M24 29L480 8L457 91L19 113L42 79Z'));
  const g=ctx.createLinearGradient(0,0,500,0);g.addColorStop(0,base);g.addColorStop(.48,'#192543');g.addColorStop(1,'#071327');ctx.fillStyle=g;ctx.fillRect(0,0,500,125);
  ctx.fillStyle='#ffffff25';
  for(let x=250;x<500;x+=10)for(let y=6;y<115;y+=10){ctx.beginPath();ctx.arc(x+y%20/2,y,(x-240)/120,0,7);ctx.fill()}
  for(let i=0;i<17;i++){
   const y=i*8-4;
   ctx.fillStyle=i%3?hi:'#fff';ctx.globalAlpha=u*(i%3?.44:.9);
   const edge=165+seed(i)*91+(reduced?0:14*f);
   ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(edge,60+(y-60)*.43);ctx.lineTo(0,y+6);ctx.fill()
  }
  ctx.restore();
  ctx.save();ctx.globalAlpha=u;
  // Let the hair break the top edge, keeping the portrait's native aspect ratio.
  ctx.clip(new Path2D('M27 -28H213V108L27 118Z'));
  if(image?.naturalWidth&&image.naturalHeight){
   const ph=157+(reduced?0:6*(1-f)),pw=ph*image.naturalWidth/image.naturalHeight*(4*h/w);
   ctx.drawImage(image,121-pw/2,-23,pw,ph)
  }else{
   ctx.fillStyle=hi;ctx.textAlign='center';ctx.font='italic 1000 47px Arial';ctx.fillText(player.pos||'POINT',119,85,134)
  }
  ctx.restore();
  ctx.save();ctx.transform(1,-.046,-.105,1,215,54);ctx.textAlign='left';ctx.textBaseline='middle';
  ctx.font='italic 1000 47px Arial, sans-serif';ctx.fillStyle=hi;ctx.fillText('#'+player.no,0,0,89);
  ctx.font='1000 40px sans-serif';ctx.fillStyle='#fff';ctx.fillText(player.name,94,0,139);
  ctx.font='900 23px sans-serif';ctx.fillStyle=hi;ctx.fillText(title,6,34,197);
  ctx.restore();
  poly('M423 85L438 65L431 85Z M438 84L453 64L446 84Z',hi);
  ctx.restore()
 }
 function action(c,h,kind,f,t,cast,motion){
  // Keep the glow independent of the body pose. The player lands at normal speed.
  if(motion){
   const age=t-motion.start;
   if(age<0||age>=940)return;
   kind=motion.kind;f=age/940
  }
  if(!cast.home||!['spike','block','dig','serve'].includes(kind)||f<=0||f>=1)return;
  const a=Math.min(1,f*6)*Math.min(1,(1-f)/.53);
  const color=kind==='block'?'#48eaff':kind==='dig'?'#6effae':kind==='serve'?'#e19bff':'#ffbb21';
  c.save();c.scale(h,h);c.globalAlpha=.85*a;
  const glow=c.createRadialGradient(0,-.45,.09,0,-.45,.69);glow.addColorStop(0,'white');glow.addColorStop(.52,color);glow.addColorStop(1,color+'00');
  c.fillStyle=glow;c.fillRect(-.75,-1.16,1.5,1.5);
  if(!reduced){
   c.lineWidth=.019;c.lineCap='round';
   for(let i=0;i<8;i++){
    const side=i%2?1:-1,x=side*(.22+i*.034),y=.12-((f*1.12+i*.39)%1)*.75;
    c.strokeStyle=i%3?color:'#fff';c.beginPath();c.moveTo(x,y);c.lineTo(x+side*(kind==='block'?0:.09),y-.1-seed(i)*.27);c.stroke()
   }
  }
  c.restore()
 }
 return {point,paint,action,prepare,strike};
})();
