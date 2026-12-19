// Capture the final six before side-out rotation or injury handling changes the lineup.
let finale=null;
function startFinale(won,six){
 const m=MatchStats.init(s),opp=Club.opponents[s.club.career.last?.opp??(s.matches-1)%4].name;
 const angle=({from})=>Math.atan2(from.y-.77,from.x-.5);
 six.sort((a,b)=>angle(a)-angle(b));
 finale={won,six,start:gameNow()};
 nextServeAt=null;celebrate=null;ball=null;fanReaction=null;hideCall();
 const board=document.createElement('section');
 board.dataset.medal=s.club.career.last?.title?'cup':won?'win':'loss';
 board.id='finalScore';board.setAttribute('role','status');
 const title=s.club.career.last?.reverse95&&!s.club.career.last?.title?'역전승':won?(s.club.career.last?.title?'대회 우승':'승리'):'패배';
 board.innerHTML=`<div><b>${title}</b><span>배구독스</span><strong>${s.sets.join(' : ')}</strong><span>${opp}</span></div>
 <ol>${s.setScores.map(([a,b],i)=>`<li class="${a>b?'set-win':''}"><small>${i+1}세트</small> ${a}–${b}</li>`).join('')}</ol>
 <footer>${s.club.career.last?.revenge?"설욕 성공　":""}공격 득점 ${m.attack.success}　블로킹 ${m.block.success}　에이스 ${m.serve.aces}</footer>`;
 $('matchView').prepend(board);
 document.body.classList.add('finale',won?'final-win':'final-loss');
 const next=document.createElement('button');
 next.id='finishNext';next.textContent=(won&&s.club.career.last?.lastPlay?s.club.career.last.lastPlay+'　|　':'')+'경기 결과　›';
 document.querySelector('.command-panel').append(next);
 next.onclick=()=>{
  finale=null;board.remove();next.remove();
  document.body.classList.remove('finale','final-win','final-loss');
  busy=false;matchPaused=true;recoveryShape();renderControls();update();afterWhistle();
 };
 if(won)victoryChime(true,s.club.career.last?.title);
 next.focus({preventScroll:true});
}
function finalPlayers(t){
 const {won,six,start}=finale,age=t-start;
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
 const gather=reduced?1:ease(clamp(age/880));
 const spin=reduced?0:Math.max(0,age-880)/870;
 const center=project(.5,.77),rx=Math.min(W*.132,H*.119),ry=rx*.64;
 const size=Math.min(W*.19,H*.173);
 // Assign the nearest circular order, keeping teammates from crossing on the way in.
 const players=six.map(({from,p},slot)=>{
  const a=(slot-2.5)*Math.PI/3+spin,initial=project(from.x,from.y);
  const bounce=won&&!reduced?Math.abs(Math.sin(spin*4+slot*Math.PI))*.075*size:0;
  const sag=won?0:reduced?1:ease(clamp((age-slot*96)/730));
  const x=won?initial.x+(center.x+rx*Math.cos(a)-initial.x)*gather:initial.x;
  const y=won?initial.y+(center.y+ry*Math.sin(a)-initial.y)*gather:initial.y;
  return {x,y,p,a,slot,bounce,sag,h:size*(1+.09*Math.sin(a)*gather)};
 });
 if(won){
  const gold=s.club.career.last?.title;
  ctx.save();ctx.translate(center.x,center.y);ctx.scale(1,.62);
  const r=rx*2.45;
  const pool=ctx.createRadialGradient(0,0,0,0,0,r);
  pool.addColorStop(0,gold?'#fff0a7ce':'#bcffef99');pool.addColorStop(1,'#fffbe400');
  ctx.fillStyle=pool;ctx.fillRect(-r,-r,r*2,r*2);
  ctx.globalAlpha=gather*.85;ctx.strokeStyle=gold?'#ffe48b':'#bffff3';ctx.lineWidth=2;
  ctx.rotate(-spin*.65);
  for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(0,0,rx*1.65,i*Math.PI/3,i*Math.PI/3+.88);ctx.stroke()}
  ctx.restore()
 }
 for(const v of players.sort((a,b)=>a.y-b.y)){
  const {x,y,p,a,bounce,sag,h,slot}=v;
  const pose=!won?0:gather<.98?1+(Math.floor(age/120)%2):7;
  const cast=CourtCast.identity(p);

  ctx.save();ctx.fillStyle='#16263650';ctx.beginPath();ctx.ellipse(x,y,h*.27,h*.055,0,0,Math.PI*2);ctx.fill();
  ctx.translate(x,y-bounce);
  if(won)ctx.rotate(Math.cos(a)*.10*gather);
  else ctx.transform(1,0,(slot%2?1:-1)*sag*.13,1-sag*.22,0,0);
  CourtCast.draw(ctx,cast,h*cast.look[4],pose,t,reduced,sag);
  if(sag>.2){
   ctx.globalAlpha=sag;ctx.strokeStyle='#42537b';ctx.lineWidth=2;ctx.lineCap='round';
   for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(h*(.13+.065*i),-h*(1.04-.04*i));ctx.lineTo(h*(.13+.065*i),-h*(.91-.02*i));ctx.stroke()}
  }
  ctx.restore();
 }
 if(won&&!reduced){
  for(let i=0;i<55;i++){
   const f=(age/(1900+seed(i)*1400)+seed(i+71))%1;
   ctx.save();ctx.translate(W*seed(i+33)+Math.sin(f*10+i)*14,f*H);ctx.rotate(f*14+i);
   ctx.fillStyle=['#ffde63','#fc7957','#fff8d5','#78ffdc'][i%4];ctx.fillRect(-2,-4,4,8);ctx.restore();
  }
 }
}
