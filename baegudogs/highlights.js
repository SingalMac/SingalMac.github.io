// Only the break between points belongs to the broadcast overlay.
function pointRibbon(el,us,hit,event,score,result,impact99){
 const end=result!=='point',title=result==='match'&&us&&s.club.career.last?.title;
 const board=document.querySelector('.scoreboard');
 board.append(el);
 board.dataset.flash=us?'home':'away';
 const scorer=us&&event?.kind==='attack'&&event.outcome==='kill'&&s.players.find(p=>p.id===(event.hitter97??event.actorIds?.at(-1)));
 const bench=s.club?.career?.live?.bench95;
 const headline=title?'대회 우승':result==='match'?(us?'경기 승리':'경기 종료'):result==='set'?(us?'세트 승리':'세트 종료'):bench?.fresh?'상대 작전타임':bench?.turned?'역공 적중!':impact99?.call?impact99.call:us&&event?.tool95?'블록 아웃!':us&&event?.outcome==='kill'&&event.counter?'디그 후 역습':us&&event?.outcome==='kill'&&event.walls>=2?'블록 돌파':us&&event?.outcome==='kill'&&event.walls===0&&hit?'노마크 득점':Moments.headline|| (hit?el.textContent:us?'한 점 더!':'상대 득점');
 const tag=end?'세트 '+s.sets.join(' : '):bench?.fresh?({left:'왼쪽',right:'오른쪽',middle:'중앙'})[bench.lane]+' 집중':Moments.tag?Moments.tag:scorer?scorer.name:us&&event?.outcome==='block'?'블로킹':us?'배구독스':Club.opponent(s).name;
 el.dataset.peak=impact99?.accent?'yes':'no';
 el.dataset.tone=!us?'away':end?'gold':hit?'call':'home';
 el.replaceChildren();
 for(const [i,txt] of [headline,score.join(' : '),tag].entries()){
  const part=document.createElement(i===1?'strong':'span');part.textContent=txt;el.append(part);
 }
 if(us){
  const deck=document.createElement('div');deck.className='crowd-streamers';
  const count=end||impact99?.accent?40:hit?28:14;
  for(let i=0;i<count;i++){
   const chip=document.createElement('i');
   chip.style.cssText=(i%2?'right':'left')+':'+(i*7%19)+'%;--fall:'+(32+i*19%68)+'%;--delay:'+(i*31%120)+'ms;--drift:'+(i%2?-1:1)*(6+i*13%36)+'px';
   deck.append(chip);
  }
  el._deck=deck;document.querySelector('.arena').append(deck);
 }
 if(us&&end)victoryChime(result==='match',title);
}
function victoryChime(match,title){
 const c=audio.ctx;if(!settings.sound||!c||c.state!=='running')return;
 const notes=title?[392,494,587,784,988,1175]:match?[392,494,587,784]:[392,587,784];
 notes.forEach((f,i)=>{
  const start=c.currentTime+i*.095,osc=c.createOscillator(),gain=c.createGain();
  osc.type='triangle';osc.frequency.value=f;gain.gain.setValueAtTime(.0001,start);
  gain.gain.linearRampToValueAtTime(.055,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+.48);
  osc.connect(gain).connect(c.destination);osc.start(start);osc.stop(start+.5);
 });
}
function trophyHeader(){
 return `<div class="podium"><svg viewBox="0 0 128 96" aria-hidden="true">
 <g fill="none" stroke="#ffc557" stroke-width="6"><path d="M41 20H17Q16 50 49 51M87 20H111Q112 50 79 51"/></g>
 <path fill="#c57c26" d="M58 51H70V73L88 80H40L58 73Z"/><path fill="#ffe197" d="M60 51H65V75L48 79 60 71Z"/>
 <path fill="#ffcb59" d="M32 11H96L90 39Q86 59 64 62Q42 59 38 39Z"/><path fill="#fff2bc" d="M36 16H47L53 47 44 38Z"/><path fill="#dc9027" d="M91 16L86 40Q83 52 70 55L81 41 84 16Z"/>
 <path stroke="#fff0af" stroke-width="6" stroke-linecap="round" d="M32 11H96"/><path fill="#934927" d="M64 21L69 30 79 32 72 39 73 49 64 44 55 49 56 39 49 32 59 30Z"/>
 <rect x="37" y="78" width="54" height="11" rx="3" fill="#b56f2c"/><path stroke="#ffe6a1" stroke-width="5" d="M37 79H91"/>
 <path fill="white" d="M15 49L18 56 25 59 18 62 15 69 12 62 5 59 12 56ZM108 1L110 7 116 9 110 11 108 17 106 11 100 9 106 7Z"/></svg>
 <b>${Career.cups[s.club.career.last.level]} 우승</b></div>`;
}
