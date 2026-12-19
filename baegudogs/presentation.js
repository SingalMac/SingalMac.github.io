// Presentation only. No writes to the saved match or the game's random stream.
const CourtFX=(()=>{
 const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 let bus,context,noise,bed,bedGain,prev='',next=0,beats=0;
 function mix(){
  const c=audio.ctx;
  if(!settings.sound||!c||c.state!=='running'||document.hidden)return null;
  if(context!==c){
   context=c;bus=c.createGain();bus.connect(c.destination);
   noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate);
   const a=noise.getChannelData(0);let n=86;
   for(let j=0;j<a.length;j++){n=Math.imul(n,1664525)+1013904223|0;a[j]=n/2147483648}
   bed=null;
  }
  bus.gain.setTargetAtTime(1,c.currentTime,.012);return c
 }
 function note(hz,volume,len,delay=0,end=hz,type='sine'){
  const c=mix();if(!c)return;
  const at=c.currentTime+delay,osc=c.createOscillator(),gain=c.createGain();
  osc.type=type;osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(end,at+len);
  gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,at+len);
  osc.connect(gain);gain.connect(bus);osc.start(at);osc.stop(at+len+.01)
 }
 function wash(c,hz,q){
  const source=c.createBufferSource(),filter=c.createBiquadFilter(),g=c.createGain();
  filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
  source.buffer=noise;source.loop=true;source.connect(filter);filter.connect(g);g.connect(bus);
  g.gain.value=0;source.start();return [source,g.gain]
 }
 function endBed(){
  if(!bed)return;
  bedGain.setTargetAtTime(0,context.currentTime,.035);bed.stop(context.currentTime+.22);bed=null
 }
 function hush(){
  endBed();prev='';
  if(bus){bus.gain.cancelScheduledValues(context.currentTime);bus.gain.setTargetAtTime(0,context.currentTime,.01)}
 }
 function situation(state){
  const [a,b]=state.score,high=Math.max(a,b),leader=a>b?0:1;
  if(!state.started||high<4)return '';
  if(a===b)return '듀스';
  return state.sets[leader]===2?'매치 포인트':'세트 포인트'
 }
 function board(){
  const label=situation(s),el=$('setLabel'),b=el.closest('.scoreboard');
  el.textContent=label?label+' · '+s.sets.join(' : '):s.setNo+' SET · 세트 '+s.sets.join(' : ');
  b.dataset.stakes=label?s.setNo===5?'final':s.score[0]===s.score[1]?'deuce':s.score[0]>s.score[1]?'home':'away':'';
  if(!s.started||!settings.sound||paused())endBed()
 }
 function tick(t){
  if(anim?.dramatic||!settings.sound||!s.started||paused()||phase==='point'||phase==='idle'||(STORY_MODE&&s.prologue?.stage==='training')){endBed();return}
  const c=audio.ctx;if(!c||c.state!=='running')return;
  const heat=phase==='planning'||typeof touchCount==='undefined'?0:Math.min(3,Math.floor(touchCount/2));
  const key=heat+'/'+s.setNo+'/'+s.score.join('-')+'/'+(phase==='planning'?'ready':'play');
  const match=situation(s)==='매치 포인트',tight=match||s.setNo===5&&Math.min(...s.score)>=3;
  if(!bed||prev!==key){
   if(!mix())return;
   if(!bed)[bed,bedGain]=wash(c,580,.95);
   bedGain.setTargetAtTime(heat*.009+(match?(phase==='planning'?.032:.071):tight?.005:phase==='planning'?.024:.044),c.currentTime,.18);
   prev=key;next=t;beats=0
  }
  if(tight&&t>=next&&beats<(phase==='planning'?3:10)){
   note(116,.14,.19,0,54);note(95,.095,.15,.15,54);next=t+(phase==='planning'?870:690);beats++
  }
 }
 function punch99(peak){
  if(!mix())return;
  note(185,peak?.14:.094,.18,0,48);
  note(87,.052,.24,.024,43);
 }
 function cheer99(c,peak){
  // A short rising shout, then the stands answering from farther back.
  const at=c.currentTime;
  for(let i=0;i<(peak?9:5);i++){
   const voice=c.createOscillator(),filter=c.createBiquadFilter(),gain=c.createGain();
   const t=at+.025+i*.019+(i>=5?.13:0),base=167+(i*47%109);
   voice.type='sawtooth';filter.type='bandpass';filter.Q.value=2.8;
   filter.frequency.setValueAtTime(660+i*19,t);
   filter.frequency.linearRampToValueAtTime(1050+i*33,t+.16);
   filter.frequency.linearRampToValueAtTime(575+i*12,t+.65);
   voice.frequency.setValueAtTime(base*.8,t);voice.frequency.exponentialRampToValueAtTime(base*1.46,t+.13+i*.009);
   voice.frequency.exponentialRampToValueAtTime(base*1.12,t+.65);
   gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(.024,t+.12);
   gain.gain.exponentialRampToValueAtTime(.0001,t+(peak?1.18:.81));
   voice.connect(filter);filter.connect(gain);gain.connect(bus);voice.start(t);voice.stop(t+1.2)
  }
 }
 function point(us,result,hot,event){
  endBed();prev='';const c=mix();if(!c)return;
  const big=result==='match'||result==='set',duration=result==='match'?2.65:big?1.7:hot?1.2:.7;
  if(us)cheer99(c,big||hot||event?.counter||event?.outcome==='block');
  if(us&&event?.tool95){note(620,.06,.13,0,810);note(920,.10,.09,.09,1120)}
  const wall=us&&event?.outcome==='block',drive=us&&event?.outcome==='kill';
  const turn=drive&&(event.counter||event.exploited);
  if(us&&event?.outcome==='ace'){note(494,.052,.14);note(740,.057,.22,.09)}
  if(wall){note(192,.13,.12,0,60);note(121,.10,.18,.085,45)}
  if(turn){[392,494,587].forEach((hz,i)=>note(hz,.043,.16,.06+i*.075))}
  else if(drive&&event.walls>=2)note(178,.14,.23,.01,49);
  if(us&&(wall||turn||hot)){
   const [wave,g]=wash(c,890,1.25),t=c.currentTime;
   g.linearRampToValueAtTime(.0001,t+.18);g.linearRampToValueAtTime(hot?.15:.10,t+.38);
   g.exponentialRampToValueAtTime(.0001,t+(hot?1.52:.87));wave.stop(t+1.56);
  }
  const level=(big?.28:hot?.21:.135)*(us?1:.65);
  for(const [f,q,amount] of [[550,1.2,1],[1170,1.8,.53],[2720,1.1,.18]]){
   const [src,g]=wash(c,f,q),at=c.currentTime;
   g.linearRampToValueAtTime(level*amount,at+.11);
   g.setValueAtTime(level*amount*.82,at+duration*.36);
   g.exponentialRampToValueAtTime(.0001,at+duration);
   src.stop(at+duration+.02)
  }
  if(big||hot){note(155,.16,.28,0,58);if(us)TouchFeel.tap('skill',settings.haptics!==false)}
 }
 function snapshot(){
  return s.players.map(p=>({id:p.id,skills:Object.fromEntries(Career.paths(p).map(a=>[a.key,{rank:a.rank,value:p[a.key]}]))}))
 }
 function reward(before){
  const cards=[];
  for(const {id,skills} of before){
   const p=s.players.find(v=>v.id===id);if(!p)continue;
   Career.paths(p).forEach((a,i)=>{
    if(a.rank>skills[a.key].rank)cards.push({p,a,active:i<2,old:skills[a.key].value})
   })
  }
  if(!cards.length)return;
  const dlg=document.createElement('dialog');dlg.className='unlock86';dlg.setAttribute('aria-label','특성 개화');
  document.body.append(dlg);
  const card=({p,a,active,old})=>`<article><header><span>${a.rank===1?'특성 개화':'특성 진화'}</span><b>${'★'.repeat(a.rank)}${'☆'.repeat(3-a.rank)}</b></header>
  <div class="portrait86"><i>#${p.no}</i>${uxPortrait(p)}</div>
  <div class="name86">${p.pos}　·　${p.name}</div><h2>${a.name}</h2>
  <p>${Growth.keys[a.key]}　${old} → <strong>${p[a.key]}</strong></p>
  <div class="bonus86">${active?'경기 중 '+Growth.keys[a.key]+' +'+a.bonus+(a.clutch?'　·　세트 포인트 +5':''):'보유 특성 · 상위 두 특성이 경기에 적용돼요'}</div></article>`;
  dlg.innerHTML='<section>'+cards.map(card).join('')+'</section><button autofocus>확인'+(cards.length>1?'　·　'+cards.length+'개 개화':'')+'</button>';
  dlg.querySelector('button').onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove();dlg.showModal();
  TouchFeel.tap('skill',settings.haptics!==false);
  [392,494,587,784,988].forEach((f,i)=>note(f,.073,.55,i*.079))
 }
 function reveal(el){
  if(!el||quiet()||!el.animate)return;
  el.animate([{opacity:.4,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:190,easing:'cubic-bezier(.2,.8,.25,1)'})
 }
 function init(){
  const dialog=$('modal');
  new MutationObserver(()=>{if(dialog.open){endBed();dialog.scrollTop=0;$('modalBody').scrollTop=0;reveal($('modalBody').firstElementChild)}}).observe($('modalBody'),{childList:true});
  let page='';
  new MutationObserver(()=>{
   const host=document.querySelector('#clubRoot .sim-shell'),name=host?.dataset.page;
   if(name!==page){page=name;reveal(host?.querySelector('.sim-page'))}
  }).observe($('clubRoot'),{childList:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
  document.addEventListener('click',e=>{
   const b=e.target.closest('button,summary');if(!b||b.disabled)return;
   if(b.closest('#controls,.arena')||b.matches('#uxConfirmUpgrade,#uxFocus,#confirmClubDay'))return;
   if(b.matches('#soundBtn,#vbSoundToggle,#menuSound')){if(settings.sound)hush();return}
   if(settings.sound&&e.isTrusted){
    audio.start();
    const major=b.matches('.play85,#clubPlay,.primary,.ux-main-action');
    note(major?440:660,.042,.075,0,major?554:490);
    if(major)note(880,.034,.15,.055)
   }
   if(b.matches('[data-desk],.play85,#clubPlay'))TouchFeel.tap('order',settings.haptics!==false)
  },true);
  board()
 }
 return {init,board,punch99,point,tick,endBed,snapshot,reward,situation,note}
})();
