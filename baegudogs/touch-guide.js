// Read only completed rallies. Never reveal the upcoming opponent choice.
const TouchGuide=(()=>{
 const side={left:'왼쪽',middle:'중앙',right:'오른쪽'};
 function serve(s){
  const a=ServeRead.read(s);
  if(a.count>=2)return a.zone+'번 쪽으로 리베로 이동';
  return '번호를 누르면 바로 서브';
 }
 function heading(context,order,tendency,space,counter,quality,line,short){
  if(context==='defense'){
   if(order)return side[order]+' 블록'+(short?' · 전진':' · 또 누르면 전진');
   if(tendency.total>=3){
    const best=Object.keys(side).filter(k=>tendency.counts[k]===Math.max(...Object.values(tendency.counts)));
    if(best.length===1)return '최근 공격 · '+side[best[0]]+' '+tendency.percent[best[0]]+'%';
   }
   return '블록할 위치를 누르세요';
  }
  if(order)return ['left','right'].includes(order)?side[order]+(line?' 직선 → 대각':' 대각 → 직선')+' 전환':'공격 지시 · 변경 가능';
  if(quality<64)return '연결 불안 · 가능한 공격 선택';
  if(counter)return '역습 기회 · 공격 선택';
  return space?'공격 선택 · '+space:'공격 방법을 누르세요';
 }
 function reply(e){
  if(!e||!['attack','defense'].includes(e.kind))return '';
  const def=e.kind==='defense';
  if(def&&e.outcome==='error')return '상대 공격 범실';
  if(!e.order)return def?'자율 수비 · 다음엔 블록 위치 선택':'자율 공격 · 다음엔 공격 선택';
  if(def){
   if(!e.followed)return '선수 판단 · '+(side[e.lane]||'기본')+' 블록';
   if(!e.correct)return '상대는 '+(side[e.enemy]||'다른 방향')+' 공격';
   return e.outcome==='block'?side[e.lane]+' 블록 적중!':'방향 적중 · 수비 실패';
  }
  if(!e.followed||!e.executed)return '선수 판단 · '+(e.name||'공격 전환');
  if(e.outcome==='block')return '상대 블록에 막혔어요';
  if(e.outcome==='error')return '지시 수행 · 공격 범실';
  return e.outcome==='kill'?(e.exploited?'빈틈 공략 성공!':'공격 지시 적중!'):'지시 수행 · 상대 디그';
 }
 function next(s){
  const c=s.club.career,r=c.last;
  if(s.club.school?.pending)return '졸업식과 신입생 선발';
  if(r?.founding?.n===7)return c.founding.founded?'전국대회 준비':'성장 유지하고 재도전';
  if(r?.seasonEnd)return '다음 시즌 준비';
  return Career.stage(c)+' 준비';
 }
 function recap(s,awards){
  const m=s.matchStats,r=s.club.career.last;
  const xp=awards.reduce((n,p)=>n+p.xp,0);
  const rows=Object.entries(m.scout?.routes||{}).filter(([,a])=>a[1]>=3)
   .sort(([,a],[,b])=>b[0]/b[1]-a[0]/a[1]||b[1]-a[1]);
  const name=rows.length&&Engine.tactics.find(t=>t.id===rows[0][0])?.name;
  const line=r?.title?'우승을 함께한 여섯 명의 기록은 기록관에 남아요.':
   r?.founding?.n===7&&r.founding.w<4?'선수의 능력치와 경험치를 그대로 갖고 다시 도전해요.':
   m.receive.errors>=3?'리시브 범실 '+m.receive.errors+'개 · 다음 훈련은 리시브부터.':
   m.attack.blocked>=4?'공격이 '+m.attack.blocked+'번 막혔어요. 다음엔 페인트로 블록 뒤를 노려보세요.':
   name&&rows[0][1][0]?name+' '+rows[0][1][1]+'회 중 '+rows[0][1][0]+'득점 · 다음 경기에도 활용해 보세요.':
   m.serve.errors>=2?'서브 범실 '+m.serve.errors+'개 · 서브 훈련으로 정확도를 키워보세요.':'작전판에서 상대 공격이 몰린 쪽을 확인해 보세요.';
  return `<section class="recap91"><b>${r?.win?'경기 보상':'패배해도 성장'}　·　팀 합계 +${xp} XP</b><span>${line}</span></section>`;
 }
 return {serve,heading,reply,next,recap};
})();
