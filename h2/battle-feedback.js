(function(root){
'use strict';
const G=typeof module!=='undefined'?require('./card-battle.js'):root.CardBattle;
const R=typeof module!=='undefined'?require('./odds.js'):root.DuelOdds;
const L=typeof module!=='undefined'?require('./live-battle.js'):root.LiveBattle;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function selection(id,help,side){return R.supportContext(R.info(id,side).action,side,R.style(help));}
function match79(e){
 if(!e?.picks||e.rest)return '';
 const bat=e.picks[e.attack],arm=e.picks[1-e.attack];
 if(!bat||!arm||bat.basicMain||arm.basicMain)return '';
 const a=G.base(bat.action),d=G.base(arm.action);
 if(a==='wait')return d==='bait'?'유인구를 참아 볼넷 ↑':['fast','infield','strikeout'].includes(d)?'직구를 지켜봐 삼진 ↑':'기다리기 · 볼넷 또는 삼진';
 if(d==='hold')return '퀵 투구 · 단타 일부가 땅볼로';
 if(a==='steal')return '전력 질주 · 내야안타 ↑';
 if(a==='bunt')return '번트 · 진루 시도';
 if(a==='sf')return '외야로 띄워 태그업 시도';
 if(d==='bait'&&['power','clutch'].includes(a))return '유인구에 큰 스윙 · 안타 ↓';
 if(d==='breaking'&&a==='contact')return '변화구로 타이밍 뺏기';
 if(d==='strikeout')return '강속구로 안타 억제';
 if(a==='clutch')return '득점권 집중타격';
 const zone=R.info(bat.id,0).zone,pitch=R.info(arm.id,1).zone;
 return zone===pitch?zone+' 적중 · 안타 ↑':zone+' 노림 / '+pitch+' 투구';
}
function recap(e){
 if(!e?.picks||!e.odds)return null;if(e.intentional)return{reading:'고의사구',support:'주자 1루 출루',outcome:'주력과 보조 카드 유지',effects:[]};if(e.rest)return{reading:e.type==='BB'?'수비 체력 부족 · 볼넷':'공격 체력 부족 · 삼진',support:'체력 100 완전 회복 · 사용한 카드 없음',outcome:'다음 타석에서 카드를 골라주세요.',effects:[]};
 const ownSide=e.attack===0?0:1,own=e.picks[0],action=G.base(e.picks[e.attack].action),stages=e.odds.stages||[];
 const title=e.odds.read?.title||'확률 승부',key=ownSide===0?'attack':'defense',i=stages.findIndex(s=>s.key===key);
 let effects=[];
 if(i>0){const before=stages[i-1].buckets,after=stages[i].buckets;
  const delta=L.focus(after,action).chance-L.focus(before,action).chance;
  effects.push({label:(ownSide?'상대 ':'')+L.focus(after,action).label,delta});
  if(!['wait','bunt','sf'].includes(action)){const long=b=>b.filter(x=>['2B','HR'].includes(x.type)).reduce((n,x)=>n+x.weight,0)/100;
   effects.push({label:(ownSide?'상대 ':'')+'장타',delta:long(after)-long(before)});}
 }
 const fmt=x=>Math.abs(x)<.05?'변화 없음':(x>0?'+':'')+x.toFixed(1)+'%p';
 let support=R.info(own.help,ownSide,'assist').name+' · '+(effects.length?effects.map(x=>x.label+' '+fmt(x.delta)).join(' / '):'확률 상세는 이전 기록에 없어요');
 const courseHit=title==='노린 코스 적중!',courseMiss=title==='노린 코스가 빗나갔다';
 let reading=courseHit?(ownSide?'상대가 투구 코스를 맞혔어요':'노린 코스 적중'):courseMiss?(ownSide?'상대가 투구 코스를 놓쳤어요':'노린 코스와 다른 투구'):title;
 let outcome=Number.isFinite(e.chance)?'이번 '+(G.N[e.type]||e.type)+' 확률 '+e.chance.toFixed(1)+'%':'이전 기록에는 결과 확률이 없어요';
 if(courseHit&&['K','GB','FO','DP'].includes(e.type))outcome+=' · 코스를 맞혀도 아웃은 나올 수 있어요';
 if(courseMiss&&['1B','2B','HR'].includes(e.type))outcome+=' · 코스가 달라도 안타는 나올 수 있어요';
 if(e.steal?.home)outcome+=' · '+G.N[e.steal.type];else if(e.steal)outcome+=' · 도루는 별도 판정';if(e.decider)outcome+=' · '+(e.matchWinner===0?'우리 팀':'상대')+' 최종 승리';if(own.wildMain||own.wildAssist)outcome+=' · 랜덤 회복 +'+(20*(Number(!!own.wildMain)+Number(!!own.wildAssist)));
 const growth=e.steal?.growth||e.odds.growth;
 if(growth)support=growth.text;
 const star=e.steal?.stars?.[0]||e.odds.stars?.find(x=>x.ours)||e.odds.stars?.[0];
 if(star)support=(star.ours?'★ ':'상대 ')+star.text+(growth?' · '+growth.name:'');
 if(e.odds.plan){
  support=e.odds.plan.text+(e.odds.link?' · 연계 +'+e.odds.link.points+'%p':'');
  if(e.type===e.odds.plan.target)reading='작전 적중 · '+e.odds.plan.trait;
 }
 if(e.exHeal)support='EX 조합 · 체력 +'+e.exHeal+'　'+support;
 if(e.masterHeal)support='적중 회복 · 체력 +'+e.masterHeal+'　'+support;
 if(e.readLabel)reading=e.readLabel+' · '+(e.readHeal?'체력 +'+e.readHeal:'체력 최대');
 if(e.perfect)reading=(e.odds.trap?'역작전 적중':'완벽한 작전')+(e.readHeal?' · 체력 +'+e.readHeal:'');
 if(e.odds.signFit)support='맞춤 사인 +'+e.odds.signFit+'%p · '+support;
 if(e.signal?.changed&&!e.odds.signFit)support='사인 변경 · '+support;
 const field=e.odds.duel;
 if(field){
  const cardEffect=support;
  support=field.name+' · '+field.detail;
  if(field.hitRun&&field.go&&e.type==='1B')support='히트앤드런 성공 · 단타에 1루에서 3루까지';
  if(field.ground&&e.type==='GB')support='우측 진루타 · 아웃을 주고 3루 진루';
  if(field.squeeze&&e.type==='SAC')support=e.runs?'스퀴즈 성공 · 3루 주자 득점':'스퀴즈 · 홈에서 아웃';
  if(!e.perfect&&!e.readLabel){reading=support;support=cardEffect}
  else {reading+=' · '+field.name;support=cardEffect}
 }
 if(!field&&!e.perfect&&!e.readLabel&&!e.odds.plan&&!e.decider&&match79(e))reading='상성 · '+match79(e);
 if(e.odds.link&&!support.includes('연계'))support='연계 +'+e.odds.link.points+'%p · '+support;
 const c=e.odds.command;
 if(c){
  reading=c.name+' · '+c.text+(c.points?' +'+c.points+'%p':'');
  support=c.golden?'작전이 바꾼 결과 · '+G.N[c.old]+' → '+G.N[e.type]:c.points?G.N[c.target]+' '+c.before.toFixed(1)+'% → '+c.after.toFixed(1)+'%'+(c.heal?' · 체력 +'+c.heal:''):c.state==='blocked'?c.against+'에 막혀 추가 보정 없음':'목표 결과가 없어 추가 보정 없음';
 }else if(e.odds.duel84?.result){
  const d=e.odds.duel84;
  reading=(d.result>0?'상성 승리':'상성 열세')+' · '+d.kind+' × '+d.foe+' · 합계 '+(d.delta>0?'+':'')+d.delta+'%p';
 }else if(e.edgeWin)reading='상성 승리 · 상대 '+e.edgeWin+(e.readHeal?' · 체력 +'+e.readHeal:'');
 return {reading,support,outcome,effects};
}
function html(e){let r=recap(e);return r?'<div class="battle-feedback"><b>'+(e.boost?'★ 승부수 · ':'')+esc(r.reading)+'</b><span>'+esc(r.support)+'</span><small>'+esc(r.outcome)+'</small></div>':'';}
const API={match79,selection,recap,html};if(typeof module!=='undefined')module.exports=API;else root.BattleFeedback=API;
})(typeof window!=='undefined'?window:globalThis);
