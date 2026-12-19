const Play94=(()=>{
 const labels={left:'레프트',quick:'속공',right:'라이트',pipe:'백어택',tip:'페인트',push:'푸시',backA:'백A',slide:'이동 C'};
 const tips=['높은 블록 뒤에 짧게 놓거나 속공으로 먼저 때리자.','강서브에 흔들리면 양쪽 오픈으로 연결하자.','같은 공격을 반복하면 디그에 걸려. 길고 짧게 섞자.','첫 공이 좋으면 중앙이 빨라. 서브로 먼저 흔들자.','양쪽 벽이 높아. 속공과 이동 C로 간격을 벌리자.','강서브를 버티면 기회야. 낮은 연결에선 오픈부터.','수비가 코스를 기억해. 연속 강타 뒤엔 페인트를.','우리 패턴을 읽고 중앙으로 반격해. 같은 공격은 피하자.'];
 const details={attack:'두 명 이상 블록에 붙으면 손끝을 노려 차단 위험 감소',set:'불안한 리시브에서도 속공과 후위 공격 가능 범위 확대',receive:'디그 후 세터에게 더 정확하게 연결',serve:'강공 서브 범실 감소',block:'옆으로 뻗는 블로킹 범위 확대',mental:'세트 막판 공격 지시 이행률 상승',bond:'세터와 공격수의 작전 호흡 향상'};
 function buttons(q,decision){
  const routes=decision.routes100??=E.routes100(s,q);
  return routes.map(([t,reason])=>[t,labels[t],reason])
 }
 function forecast(t){
  const model=s.started?{...s,commandPenalty:null}:{...s,lineup:s.club.starters,score:[0,0],coachTrust:60,teamMorale:50,playerMorale:{},scoutMemory:[],opponentPlan:null,commandPenalty:null,coachEffect:null,emergencySetterId:null};
  const d=E.attackDecision(model,t,85,0);
  return d.feasible?Math.round(100*d.probability*E.execution(model,t,85,0).probability)+'%':'배치 불가';
 }
 function preview(){
  const c=s.club.career,id=Career.opponentId(s),prior=c.last?.miss94;
  const player=prior&&s.players.find(p=>p.id===prior.id&&p.name===prior.name);
  const last=c.history?.find(x=>x.round==='결승'&&x.opp===id);
  const f=c.founding,knife=f&&!f.founded&&f.games?.length===6&&f.games.filter(g=>g.win).length===3;
  const line=knife?'3승 3패. 내일도 여섯 명이 이 체육관에 모이려면 오늘 이겨야 한다.':Career.stage(c)==='결승'&&last&&!last.win?'지난 결승 '+last.sets.join(' 대 ')+'. 오늘, 같은 학교를 다시 만났다.':'';
  return '<section class="scout94">'+(line?'<p>'+line+'</p>':'')+'<b>'+Club.opponents[id].name+' 공략</b><p>'+(id>=4&&c.season>1?Club.opponent(s).tag+' · '+Club.opponent(s).detail.split('·').at(-1).trim():tips[id])+'</p>'+
   (player?'<p>'+player.name+'　“지난 경기 마지막 고비에서 실수했어요. 오늘도 저를 믿고 맡겨 주세요.”</p>':'')+
   '<p>공이 올라오면 연결과 블록에 맞춰 공격을 골라요. 레프트·라이트는 한 번 더 누르면 직선으로 바뀝니다.</p></section>';
 }
 function challenge(c){
  const m=Career.mission(c),wins=c.rounds.filter(x=>x.relay102).length;
  return '<div class="test94"><b>'+m.name+'　'+(m.best>=m.need?'완료 ✓':'최고 '+m.best+'/'+m.need)+'</b><span>'+m.task+' · 첫 달성 +80 C</span><span>졸업반과 후배가 함께 득점한 승리　'+(wins>=2?'달성 ✓':wins+'/2 · +100 C')+'</span></div>';
 }
 function result(r){
  const a=r?.test94;
  const list=[...(r?.badges95||[])];
  if(r?.relay102?.made)list.push(r.relay102.pair.join(' · ')+' 함께 득점　'+(r.relay102.earned?'졸업반 도전 성공 +100 C':r.relay102.count+'승'));
  if(r?.century95)list.push('감독 통산 100승');
  const marks=list.map(x=>'<div class="test94"><b>★ '+x+'</b></div>').join('')+(r?.turns95?'<div class="test94"><b>상대 작전타임 뒤 역공 '+r.turns95+'회 성공</b></div>':'');
  return marks+(!a?'':'<div class="test94"><b>'+a.name+'　'+a.value+'/'+a.need+'</b><span>'+a.task+(a.earned?' · 달성! 학교 보상에 80 C 포함':'')+'</span></div>');
 }
 return {forecast,preview,buttons,challenge,result,details};
})();
