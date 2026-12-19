'use strict';
const Gym=(()=>{
const slots=[[85,187,71],[194,181,68],[315,187,71],[63,301,86],[200,312,90],[337,301,86]];
const medal='<svg viewBox="0 0 40 40" width="28" height="28" aria-hidden="true"><path d="M11 7H4Q4 22 17 21M29 7H36Q36 22 23 21" fill="none" stroke="#ffc950" stroke-width="3"/><path fill="#ffc64e" stroke="#98511b" d="M9 4h22q-1 16-9 19v7h6v4H12v-4h6v-7Q10 20 9 4Z"/><path fill="#fff5ac" d="M13 6h4l1 13q-5-5-5-13"/><path fill="#87503e" d="M9 34h22v4H9z"/></svg>';
const cups=()=>s.club.career.titles.reduce((a,b)=>a+b,0);
let quote=0;
function talk(){
 const c=s.club.career,r=c.last,p=s.players.find(uxCanGrow);
 return [s.started?'한 점씩. 아직 끝난 거 아니야.':p?p.name+' 훈련 준비됐어. 한번 볼까?':r?.win?'어제 이긴 건 어제고, 오늘은 첫 공부터.':r?'어제 놓친 공, 오늘 여기서 다시 해 보자.':'공 떨어지기 전에, 먼저 이름 불러 줘.',
 Club.opponent(s).detail.split('·').at(-1).trim()+'!','블록이 따라오면 손끝을 봐. 밀어도 돼.','오늘은 누가 먼저 “내 거” 할래?'][quote%4];
}
function home(){
 const a=s.club.school,c=s.club.career,f=c.founding,q=f&&!f.founded,opp=Club.opponent(s),days=s.club.nextMatchDay-s.club.day;
 const pending=STORY_MODE&&Prologue.pending(s),practice=STORY_MODE&&s.chapterOne?.stage!=='complete';
 const action=pending?'prologue':s.started?'match':days>0?'day':'lineup';
 const stage=practice?'첫 연습경기':Career.stage(c),games=q?f.games:c.rounds,n=q?7:4;
 const wins=games.filter(g=>g.win).length;
 const goal=q?depotGoal(wins,games.length):games.length===3?stage:wins>=2?'결승 확정':games.length-wins>=2?'순위전 확정':'결승까지 '+(2-wins)+'승';
 const storyLine=q?(games.length===0?'이사장이 내건 조건은 지역 예선 7경기 중 4승. 여섯 명의 팀으로 배구부를 지켜야 해.':`예선 ${games.length+1}차전. 현재 ${wins}승 ${games.length-wins}패. 4승을 채우면 배구부를 지키고 전국대회로 간다.`):!f?.founded?'첫 경기를 준비하고 팀의 작전을 익힌다.':c.rounds.length===0?'지역 예선 통과. 전국대회 본선 3경기 중 2승을 거두면 결승에 진출한다.':c.rounds.length<3?`본선 ${c.rounds.length+1}차전. 현재 ${wins}승 ${c.rounds.length-wins}패. 2승을 채워야 결승에 간다.`:Career.stage(c)==='결승'?'결승 한 경기. 이기면 전국대회 우승이다.':`이번 시즌 ${wins}승 ${c.rounds.length-wins}패. 결과를 기록하고 다음 시즌에 다시 도전한다.`;
 const badges=a.hall.slice(0,2).map(p=>`<i class="jersey85">${p.no}</i>`).join('');
 return `<div class="gym85"><section class="floor85" aria-label="원더고 배구부 훈련">
 <canvas aria-hidden="true"></canvas>
 <button class="history85" id="mem85">${medal}<b>× ${cups()}</b>${badges}<span>기록관 ›</span></button>
 <button class="camp85" data-campus="${a.pending?1:0}">${a.pending?'졸업식':a.coins+' C　학교 ›'}</button>
 ${s.players.map((p,i)=>{const [x,y,h]=slots[i];return `<button class="ath85" data-player="${p.id}" style="left:${x/4}%;top:${y/3.42}%;height:${h/3.42}%" aria-label="${p.name} 육성"><span>${p.name}${uxCanGrow(p)?'<i>＋</i>':''}</span></button>`}).join('')}
 </section><section class="side85">
 ${!s.started&&s.finished&&c.last?.box&&s.club.lastGrowthReward&&c.last.round!=='연습경기'?`<button id="review92"><span>지난 경기 · ${Club.opponents[c.last.opp].name}　${c.last.sets.join('–')}</span><b>${s.review92?'결과 확인':'다시 보기'} ›</b></button>`:''}
 <button id="talk85"><img src="${__bdA(__bdA('assets/characters/coach-00.png'))}" alt="감독"><span><small>감독　·　${a.year}년 차</small><b>${talk()}</b></span><em>◆</em></button>
 <button class="film-room story-thread103" data-comic><span><b>원더고의 이야기 · ${practice?'첫 연습':q?'해체 위기':!f?.founded?'새 감독 부임':Career.cups[c.level]}</b><small>${storyLine}</small></span><em>만화 1화부터 보기 ›</em></button>
 <section class="ticket85"><button class="stage85" ${f&&!practice?'data-depot':'data-desk="calendar"'}><b>${stage} ›</b><span>${practice?'기본기 점검':goal}</span></button>
 <div class="path85">${Array.from({length:n},(_,i)=>`<i class="${games[i]?games[i].win?'win':'loss':i===games.length?'now':''}">${games[i]?games[i].win?'승':'패':i===3&&!q?'최종':i+1}</i>`).join('')}</div>
 <div class="versus85"><b>원더고</b><em>${s.started?s.score.join(' : '):'VS'}</em><b data-mark="${["B","R","G","F","H","B","C","T"][Career.opponentId(s)]}">${opp.name}</b></div>
 <button class="play85" ${a.pending?'data-campus="1"':'data-ux-primary="'+action+'"'}>${a.pending?'졸업과 영입':pending?'기본 훈련 시작':s.started?'경기 계속':days>0?'오늘 일정 마치기 · D−'+days:'경기 준비'}　▸</button></section>
 <div class="links85"><button data-desk="training">${s.players.some(uxCanGrow)?"성장 가능 "+s.players.filter(uxCanGrow).length+"명":"선수 육성"}</button><button data-book>선수 기록실</button><button data-campus="2">유니폼</button></div>
 ${!q&&!practice?goalStrip90(c)+Play94.challenge(c):""}${rivalBrief()}${squadCard()}</section></div>`;
}
function animate(){
 const canvas=document.querySelector('.floor85 canvas');if(!canvas)return;
 const c=canvas.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 canvas.width=800;canvas.height=684;c.scale(2,2);
 const cast=s.players.map((p,i)=>({...CourtCast.identity(p,i,0),front:true}));
 let last=-100,start=performance.now();
 function frame(t){
  if(!canvas.isConnected||$('teamView').hidden)return;
  if(!still||t-start<2600||!document.readyState.includes("complete"))requestAnimationFrame(frame);
  if(t-last<40||(!still&&$('modal').open))return;last=t;
  c.clearRect(0,0,400,342);
  const sec=still?.32:Math.max(0,t-start)/1000;
  for(let k=0;k<2;k++){
   const u=(sec/(k?1.03:.91)+k*1.55)%4,idx=[0,1,2,1,0],step=Math.floor(u),v=u-step;
   const l=idx[step],r=idx[step+1],base=k*3;
   const hand=i=>{let [x,y,h]=slots[i+base];return [x+(i===0?20:i===2?-20:0),y-h*(i===1?.98:.56)]};
   for(let i=0;i<3;i++){
    const [x,y,h]=slots[base+i],d=i===l?v:i===r?1-v:1;
    const jump=i===1?Math.max(0,1-(d/.26)**2)*10:0;
    const pose=i===1?(d<.17?6:d<.62?4:0):d<.34?3:0;
    c.save();c.translate(x,y);c.fillStyle='#73341b45';c.beginPath();c.ellipse(0,0,h*.32,h*.057,0,0,7);c.fill();
    c.translate(0,-jump-Math.sin(sec*3+i)*1.2);if(i===2)c.scale(-1,1);
    CourtCast.draw(c,cast[base+i],h,pose,t);c.restore();
   }
   const [x,y]=hand(l),[X,Y]=hand(r);
   c.save();c.translate(x+(X-x)*v,y+(Y-y)*v-4*v*(1-v)*(k?20:47));c.rotate(sec*5);
   c.fillStyle='#fffbbb';c.strokeStyle='#273951';c.lineWidth=1.4;c.beginPath();c.arc(0,0,8,0,7);c.fill();c.stroke();c.clip();
   for(let j=0;j<3;j++){c.rotate(2.094);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(5,0,7,9);c.lineTo(3,9);c.quadraticCurveTo(5,5,0,0);c.fillStyle='#1659a8';c.fill();c.strokeStyle='#ffad17';c.stroke()}c.restore();
  }
 }
 requestAnimationFrame(frame);
}
function history(){
 const c=s.club.career,a=s.club.school,r=c.last;
 const goals=Career.progress95(s);
 const rivals=Object.entries(c.rivals||{}).filter(([i,x])=>Club.opponents[i]&&x).sort((a,b)=>b[1].losses-a[1].losses);
 openModal(`<h2>원더고 기록관</h2>
 <details class="goals95"><summary>감독 도전　${goals.filter(x=>x.done).length} / ${goals.length}</summary>
 ${goals.map(x=>`<div><span>${x.label}</span><b>${x.done?'★ 달성':x.value+' / '+x.goal}</b></div>`).join('')}
 <small>최고 기록 기준 · 역공은 상대 작전타임 뒤 다른 코스로 지시해 득점하면 인정됩니다.</small></details>
 ${rivals.length?`<details class="goals95"><summary>학교별 상대 전적</summary>${rivals.map(([i,x])=>`<div><span>${Club.opponents[i].name}</span><b>${x.wins||0}승 ${x.losses||0}패</b></div>`).join('')}</details>`:''}<section class="gallery85"><div>${medal}<b>우승 ${cups()}회　·　${s.wins}승 ${s.losses}패</b></div>
 ${flags90(c)}${(c.seasons||[]).filter(y=>y.medal94).slice(-6).reverse().map(y=>`<p>★ ${y.season}시즌 · ${y.medal94}</p>`).join("")}${c.titles.map((n,i)=>n?`<p>${Career.cups[i]}　× ${n}</p>`:'').join('')}
 ${s.matches?`<figure><div>${(r?.roster||s.players).slice(0,6).map(p=>uxPortrait(s.players.find(q=>q.name===p.name)||a.hall.find(q=>q.name===p.name)||p)).join('')}</div><figcaption>${r?.round||'우리 팀'}　${r?.sets?.join(' : ')||''}</figcaption></figure>`:'<p>첫 경기가 끝나면 이 자리에 단체사진을 걸자.</p>'}
 ${a.hall.length?'<h3>졸업생 유니폼</h3><div class="hall85">'+a.hall.map(p=>`<span><i class="jersey85">${p.no}</i>${p.name}</span>`).join('')+'</div>':''}
 ${a.diary?.length?'<button id="stories85" class="book-open">경기 후 이야기 다시 보기</button>':''}
 <button data-book class="book-open">선수 기록실</button>${seasonArchive(c)}</section>`);
 if($('stories85'))$('stories85').onclick=()=>readDiary();
}
function bind(){
 document.querySelector('[data-comic]').onclick=()=>Serial.open(0);
 $('talk85').onclick=()=>{quote++;$('talk85').querySelector('b').textContent=talk();$('talk85').querySelector('img').src=__bdA('assets/characters/coach-0'+quote%5+'.png')};
 if($('review92'))$('review92').onclick=()=>s.review92?afterWhistle():showResult();
 $('mem85').onclick=history;animate();
}
function intro(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const panel=document.createElement('div');panel.className='intro85';
 panel.innerHTML=`<small>${s.club.career.live?.round||'경기 시작'}</small><b>원더고</b><em>VS</em><strong>${Club.opponent(s).name}</strong>`;
 const duel=Moments.rematch(s.club.career,Career.opponentId(s));
 if(duel){const sub=document.createElement('small');sub.className='duel87';sub.textContent=duel;panel.append(sub);panel.style.animationDuration='1.95s'}
 $('matchView').append(panel);setTimeout(()=>panel.remove(),duel?2000:1250);
}
function star(){
 const r=s.club.career.last,p=s.players.find(q=>q.id===r?.mvp);
 if(!p||!r.stats)return '';
 const a=r.stats;return `<div class="star85">${uxPortrait(p)}<div><small>MVP　 ·　 #${p.no}</small><b>${p.name}</b><span>득점 ${a.kills+a.blocks+a.aces}　디그 ${a.digs}　도움 ${a.assists}</span></div></div>`;
}
return {home,bind,intro,star};
})();

function goalStrip90(c){
 const g=Career.teamGoal(c),editable=!c.live&&!c.rounds.length;
 return `<button id="goal90" class="goal90"><span><small>${c.season}시즌　·　${g.count>=3?'깃발 획득':editable?'목표 선택 ›':'팀 도전 ›'}</small><b>${g.name}　${Math.min(3,g.count)}/3</b></span><span>${g.tip}</span></button>`;
}
function goalDesk90(){
 const c=s.club.career,g=Career.teamGoal(c),editable=!c.live&&!c.rounds.length;
 openModal(`<section class="pledge90"><small>원더고　/　${c.season}시즌</small><h2>우리 팀의 약속</h2><p>전국대회 네 경기 중 세 경기에서 목표를 달성하면 기록관에 깃발이 걸려요. 패한 경기도 인정돼요.</p>
 ${Career.goals.map((o,i)=>`<button data-pledge="${i}" aria-pressed="${i===g.key}" ${editable?'':'disabled'}><b>${o.name} ${i===g.key?'✓':''}</b><span>${o.tip}</span></button>`).join('')}
 <p>${editable?'첫 경기 전까지 바꿀 수 있어요.':'이번 시즌 목표가 확정됐어요.'}</p>
 ${c.rounds.map((r,i)=>`<p>${Club.opponents[r.opp].name}　${g.list[i]===null?'기록 없음':g.list[i]+g.unit+(g.list[i]>=g.need?'　✓ 달성':'')}</p>`).join('')}
 <button class="primary" id="pledgeDone">${editable?'이 목표로 준비하기':'체육관으로'}</button></section>`);
 $('modal').scrollTop=0;
 let key=g.key;
 const buttons=[...$('modalBody').querySelectorAll('[data-pledge]')];
 buttons.forEach((b,i)=>b.onclick=()=>{key=i;buttons.forEach((v,n)=>{v.setAttribute('aria-pressed',n===key);v.firstChild.textContent=Career.goals[n].name+(n===key?' ✓':'')})});
 $('pledgeDone').onclick=()=>{if(editable&&Career.chooseGoal(c,key)){save();$('goal90').outerHTML=goalStrip90(c)}$('modal').close()};
}
function flags90(c){
 const all=(c.seasons||[]).filter(x=>x.goal90?.count>=3);
 if(Career.teamGoal(c).count>=3)all.push({season:c.season,goal90:Career.teamGoal(c)});
 if(!all.length)return '';
 return '<h3>시즌 깃발</h3><div class="flags90">'+Career.goals.map((o,i)=>{
 const wins=all.filter(v=>v.goal90.key===i);
 return wins.length?`<span>${o.name}<b>× ${wins.length}</b><small>첫 획득 ${wins[0].season}시즌</small></span>`:'';
 }).join('')+'</div>';
}
document.addEventListener('click',e=>{if(e.target.closest('#goal90'))goalDesk90()});
