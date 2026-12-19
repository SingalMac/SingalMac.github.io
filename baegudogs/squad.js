(()=>{
 function desk(){
  const stats=MatchStats.init(s);
  const actions=[
   ['선수 기록실',()=>openBook()],['학교 운영',()=>schoolDesk()],['상세 기록',showMatchStats],['상대 패턴',showPatternRead],
   ['벤치',()=>$('menuBtn').click()],['팀 관리',()=>showTab('team')],['설정',()=>$('helpBtn').click()],
   [$('soundBtn').textContent,()=>$('soundBtn').click()]
  ];
  if($('autoOrder')&&!$('autoOrder').hidden)actions.push(['지시 취소',()=>$('autoOrder')?.click()]);
  openModal(`<h2>감독 노트</h2><div class="desk-rates">${liveStatItems.map(([key,label])=>{
   const rate=MatchStats.rate(stats[key]);
   return `<div>${label}<b>${rate==null?'—':rate+'%'}</b></div>`
  }).join('')}</div><div class="desk-links">${actions.map(([name])=>`<button>${name}</button>`).join('')}</div>
  <p>레프트·라이트는 한 번 누르면 대각, 다시 누르면 직선 지시예요. 블록은 같은 방향을 두 번 누르면 후위가 짧은 공에 대비해요.</p>`);
  document.querySelectorAll('.desk-links button').forEach((b,i)=>b.onclick=()=>{$('modal').close();actions[i][1]()});
 }
 $('coachDesk').onclick=desk;
 const coach=document.querySelector('#coach .coach-figure');
 coach.setAttribute('role','button');coach.setAttribute('aria-label','감독 노트');coach.tabIndex=0;
 coach.onclick=desk;coach.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();desk()}};
})();
