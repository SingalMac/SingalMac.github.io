'use strict';
window.SummerFX=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let audio,hitTimer,lastEvent,tilting;
 let mode=1,bar=0,clock,freeze=0,hitId=0;
 try{const saved=localStorage.getItem('matchday-audio');if(['0','1','2'].includes(saved))mode=Number(saved)}catch{}
 function context(){
  if(!mode||document.hidden)return null;
  try{
   const A=window.AudioContext||window.webkitAudioContext;
   if(!A)return null;
   audio??=new A();window.Ballpark81?.warm(audio);
   if(audio.state==='suspended')audio.resume().catch(()=>{});
   return audio;
  }catch{return null}
 }
 function pluck(c,hz,offset,d,v,end=hz){
  if(!c||!mode)return;
  const o=c.createOscillator(),a=c.createGain(),t=c.currentTime+offset;
  o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
  a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(a).connect(c.destination);o.start(t);o.stop(t+d+.01);
 }
 function music(){
  if(mode!==2||document.hidden||!audio||audio.state!=='running')return;
  const i=bar++%32,notes=[392,494,587,0,659,587,494,0,440,494,523,440,392,0,330,0,392,440,494,0,587,659,740,0,784,659,587,494,440,392,0,0];
  const lobby=document.querySelector('#neighborhood[open],#setup[open]');
  if(i%4===0)pluck(audio,[196,165,131,147,165,123,131,147][i/4],0,1.75,lobby?.032:.013);
  if(notes[i]&&(lobby||i%2===0))pluck(audio,notes[i],0,.68,lobby?.021:.008);
 }
 function controls(){
  document.querySelectorAll('[data-audio-mode]').forEach(b=>{
   b.textContent=['음소거','효과음','음악 ON'][mode];b.setAttribute('aria-label',b.textContent+' · 소리 설정 변경');
  });
 }
 function activate(){
  const c=context();
  if(c&&mode===2&&!clock){music();clock=setInterval(music,385)}
  return c;
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,summary');if(!b||b.disabled)return;
  if(b.hasAttribute('data-audio-mode')){
   mode=(mode+1)%3;
   try{localStorage.setItem('matchday-audio',mode)}catch{}
   if(mode!==2){clearInterval(clock);clock=null}
   if(!mode){audio?.close().catch(()=>{});audio=null;parkAudio=null;paperAudio=null}
   controls();
  }
  const c=activate();
  if(!c)return;
  if(b.matches('.echo-story summary')&&!b.parentElement.open){
   for(const t of [0,.45]){pluck(c,235,t,.16,.14,60);pluck(c,660,t+.01,.07,.07,130)}
   [392,494,587,784,659,587,392].forEach((n,i)=>pluck(c,n,.96+i*.31,.85,.05));
  }else if(b.matches('.duel-hand-pick'))window.Ballpark81?.play(c,'tick',.18,0,1.13);
  else if(!b.matches('#playBtn,#skipBtn'))pluck(c,650,0,.06,.029,385);
 },true);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)audio?.suspend().catch(()=>{});
  else if(mode&&audio)audio.resume().catch(()=>{});
 });
 controls();
 function finale(c,e,root){
  const walk=e.over&&!e.decider&&e.attack===1&&e.runs>0&&e.after.score[1]>e.after.score[0];
  const win=e.over&&g.winner===0,hr=e.type==='HR'&&!e.decider;
  const moment=window.DuelView.highlight(e);
  const escape=moment?.kind==='stop'&&e.before.bases.every(Boolean);
  const flip=!e.decider&&e.before.score[e.attack]<e.before.score[e.def]&&e.after.score[e.attack]>e.after.score[e.def];
  if(!hr&&!walk&&!win&&!flip&&!escape)return;
  const el=document.createElement('div');
  el.className='stadium-moment '+(win||!e.attack?'won':'lost');
  el.innerHTML='<div><small>'+(e.decider?'FINAL CARD':walk?'WALK-OFF':win?'GAME SET':'HOME RUN')+'</small><strong>'+(win?(e.decider?'마지막 카드로 승리!':'마지막 아웃, 승리!'):walk?(hr?'끝내기 홈런 허용':'끝내기 허용'):e.runs===4?'만루 홈런!':e.runs+'점 홈런!')+'</strong></div>';
  if(walk||flip||escape){
   const ours=escape?!!e.attack:!e.attack;
   el.className='stadium-moment '+(ours?'won':'lost')+' '+(walk?'walk76':escape?'save76':'flip76');
   const line=walk?'9회 말 · 경기 종료':e.inning+'회'+(e.attack?' 말':' 초')+(escape?' · 세 번째 아웃':' · '+e.runs+'득점');
   const title=walk?(flip?'역전 끝내기 허용':'끝내기 허용'):escape?(ours?(win?'만루 막고 승리!':'만루 위기 탈출!'):'만루 기회 무산'):ours?(hr?'역전 홈런!':'역전 성공!'):'역전 허용';
   const score=v=>v.score[1]+' : '+v.score[0];
   el.innerHTML='<div><small>'+line+'</small><strong>'+title+'</strong><span>상대 '+(escape?'':score(e.before)+' → ')+'<b>'+score(e.after)+'</b> 우리</span></div>';
   if(escape){pluck(c,242,0,.15,.14,65);pluck(c,185,.14,.18,.12,44)}
   if(flip||walk)buzz(walk?[50,60,80]:[28,36,45]);
  }
  if(hr){
   const ball=document.createElement('i');el.append(ball);
  }
  root.append(el);setTimeout(()=>el.remove(),reduced.matches?1050:1790);
 }
 function sound(c,notes,vol=.06){
  if(!c||c.state==='closed')return;
  for(const [i,hz] of notes.entries()){
   const o=c.createOscillator(),a=c.createGain(),t=c.currentTime+.085*i;
   o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz<180?45:hz*1.015,t+.135);
   a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.007);a.gain.exponentialRampToValueAtTime(.0001,t+.21);
   o.connect(a).connect(c.destination);o.start(t);o.stop(t+.23);
  }
 }
 function buzz(ms){if(!reduced.matches&&document.visibilityState==='visible')navigator.vibrate?.(ms)}
 function impact(c,step,link,swing,good,board){
  clearTimeout(hitTimer);const id=++hitId;
  if(step!==1&&!swing&&!link)return;
  hitTimer=setTimeout(()=>{
   if(id!==hitId||board.hidden||!board.isConnected||phase==='result'||document.hidden)return;
   if(!reduced.matches){
    const ms=swing||link?91:63;
    freeze=performance.now()+ms;
    const anim=board.getAnimations?.({subtree:true})?.filter(a=>a.playState==='running')||[];
    anim.forEach(a=>a.pause());
    setTimeout(()=>anim.forEach(a=>{if(a.playState==='paused')a.play()}),ms);
    board.querySelector('.live-chances')?.animate?.([{filter:'brightness(1.85)',scale:'1.045'},{filter:'brightness(1)',scale:'1'}],{duration:230,easing:'ease-out'});
   }
   window.Ballpark81?.play(c,'mitt',link||swing?.4:.23,0,good?1.1:.9);
   buzz(swing?[20,30,25]:link?17:11);
  },step===1?Math.min(1500,1000*parseFloat(board.style.getPropertyValue('--beat'))||240):0);
 }
 function stands(c,e,phase,turn){
  if(e!==turn||lastEvent===e||phase!=='result'||!(e.runs>0||e.over&&g.winner===0||e.before?.bases?.every(Boolean)&&e.after?.outs===3))return;
  lastEvent=e;
  const root=document.getElementById('battleBoard');
  finale(c,e,root);
  if(!e.runs&&!e.over)return;
  const confetti=document.createElement('div');
  confetti.className='bleachers '+(e.over?g.winner===1?'rival':'home':e.attack?'rival':'home');
  confetti.setAttribute('aria-hidden','true');
  for(let i=0;i<22;i++){
   const b=document.createElement('i');
   b.style.cssText='left:'+((i*37)%100)+'%;animation-delay:'+((i%7)*.055)+'s;--drift:'+((i%5-2)*28)+'px';
   confetti.append(b);
  }
  if(!reduced.matches){root.append(confetti);setTimeout(()=>confetti.remove(),1900)}
 }
 function reward(kind){
  const body=document.getElementById('neBody'),pack=kind==='pack';
  const target=body.querySelector(pack?'.pack-result':'.trophy');
  if(!target)return;
  const rare=!!target.querySelector('[data-rarity="special"]');
  target.classList.add(pack?'unseal':'forged');
  if(pack){
   const title=target.querySelector('b');
   title.textContent='전술 카드 3장 획득';
   target.querySelectorAll('.lc-card').forEach((card,i)=>{
    card.style.setProperty('--i',i);
    card.querySelector('img').loading='eager';
   });
   const buy=body.querySelector('[data-pack]');
   if(buy&&!buy.disabled&&!reduced.matches){
    buy.disabled=true;setTimeout(()=>{if(buy.isConnected)buy.disabled=false},1500);
   }
  }
  try{
   const A=window.AudioContext||window.webkitAudioContext;
   if(A&&context()){sound(audio,pack?(rare?[330,494,659,784,1175]:[330,494,659]):[440,554,659,880])}
   buzz(pack?18:[18,50,24]);
  }catch{}
 }
 function reset(){
  if(!tilting)return;
  for(const p of ['--tx','--ty','--glint'])tilting.style.removeProperty(p);
  tilting=null;
 }
 document.addEventListener('pointermove',e=>{
  if(reduced.matches)return;
  const el=e.target.closest('.showcase .trophy,#inspectCard .duel-card,#hand .duel-card[data-ex="1"],#hand .duel-card[data-grade]:not([data-grade="0"])');
  if(tilting!==el)reset();
  if(!el||(e.pointerType==='touch'&&el.closest('#hand')))return;
  tilting=el;
  const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  el.style.setProperty('--tx',(y-.5)*-14+'deg');
  el.style.setProperty('--ty',(x-.5)*18+'deg');
  el.style.setProperty('--glint',x*100+'% '+y*100+'%');
 },{passive:true});
 for(const ev of ['pointerup','pointercancel','visibilitychange'])document.addEventListener(ev,reset);
 return {reward,impact,stands,context,frozen:t=>t<freeze};
})();
