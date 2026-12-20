(function(root){
'use strict';
const G=typeof module!=='undefined'?require('./card-battle.js'):root.CardBattle,R=typeof module!=='undefined'?require('./odds.js'):root.DuelOdds;
const WHEN={always:'항상',baitOrAce:'유인구·강속구 상대',vsInfield:'낮은 직구 상대',productive:'2아웃 전 주자',runners:'주자 있을 때',risp:'득점권',taggable:'2아웃 전 3루',zeroOut:'무사',twoOut:'2아웃',empty:'주자 없을 때',attackAhead:'앞설 때',attackBehind:'뒤질 때',tie:'동점',patientBatter:'볼 고르기 상대',vsFast:'직구 상대',vsCurve:'변화구 상대',vsBait:'유인구 상대',vsAce:'강속구 상대',bunting:'번트 때',third:'3루 주자',late:'9회',firstInning:'8회',loaded:'만루',powerBatter:'강타 상대',doubleReady:'2아웃 전 1루',defenseAhead:'수비팀 리드',defenseBehind:'수비팀 열세',contactBatter:'컨택 상대',pushBatter:'밀어치기 상대'};
function cue(id,side){let m=R.info(id,side);if(R.isBasic(id))return{title:'랜덤 찬스',text:'체력 +20 · 종류별 경기당 3회'};
 if(m.base==='steal')return{title:'전력 질주',text:'도루 +12%p · 타격 시 내야안타↑'};
 if(m.base==='hold')return{title:'퀵 투구',text:'견제 시 +12%p · 투구 시 단타 일부를 땅볼로'};
 let effect=G.SET.E[G.C[m.action].effect];if(side===1&&id==='read_pitcher')return{title:'직구 승부',text:'볼 고르기 상대 삼진↑ · 별도 견제 보정 없음'};if(effect){let text;
  if(effect.to==='rush')text='안타·2루타 때 주자 한 루 추가';
  else if(effect.to==='advance')text='땅볼·뜬공 아웃에도 주자 한 루 진루';
  else if(effect.to==='up')text='단타·2루타 일부가 한 단계 긴 타구로';
  else if(effect.to==='down')text='홈런·2루타 일부가 한 단계 짧은 타구로';
  else if(effect.to==='relay')text='2루타 일부를 단타로';
  else if(effect.to==='hold')text='도루 성공 일부를 실패로';
  else {let name=effect.to==='1B'?'단타':G.N[effect.to],last=(name.charCodeAt(name.length-1)-44032)%28;text=effect.from.map(t=>G.N[t]).join('·')+' 일부를 '+name+(last===0||last===8?'로':'으로');}
  return{title:effect.when==='patientBatter'?(side===0?'볼 고르기':'볼 고르기 상대'):WHEN[effect.when]||'고유 효과',text};
 }
 const common={contact:['같은 코스','안타 확률↑'],wait:['유인구 상대','볼넷 확률↑ · 직구에는 삼진 주의'],power:['장타 노림','구종 간파 시 2루타↑ · 체력 소모 큼'],push:['같은 코스','반대 방향 타격 · 안타 확률↑'],bunt:['주자 진루','타자 희생 · 주력 소모 0'],clutch:['득점권','안타를 노리는 타격'],sf:['3루·2아웃 전','뜬공으로 태그업 득점'],fast:['볼 고르기 상대','삼진 확률↑'],bait:['강타 상대','삼진 확률↑ · 볼 고르기에는 볼넷 위험'],strikeout:['강속구','삼진을 노리는 투구 · 체력 소모 큼'],breaking:['컨택 상대','안타 확률↓'],infield:['낮은 코스','땅볼·병살 유도'],deep:['장타 억제','큰 타구를 외야에서 처리']};let x=common[m.base]||['기본 효과','코스와 주자 상황 확인'];return{title:x[0],text:x[1]};}
function important(e){return !!e&&(e.inning===9||!!e.boost||!!e.decider||!!e.steal||e.before?.bases?.every(Boolean)||!!e.before?.bases?.[2]||!!e.before?.bases?.[1]&&e.before.score?.[e.attack]<e.before.score?.[1-e.attack]||!!e.odds?.link&&!!e.odds?.plan);}
function quick(e,compact){return !!compact&&!important(e);}
function resultTime(e,compact=false){return quick(e,compact)?8.8:e?.steal&&!e.steal.skipped?19.4:11.15;}
function phaseAt(t,e,compact=false){if(!quick(e,compact))return null;return t<.2?'locked':t<.65?'main':t<1.1?'attack-assist':t<1.55?'assist':t<1.95?'teams':t<2.3?'matchup':t<2.55?'wheel-ready':t<7.95?'rolling':t<8.8?'wheel-stop':'result';}
function wheelSeconds(e,compact=false,stealing=false){return stealing?4.9:5.4;}
function wheelWindow(e,compact=false,stealing=false){return stealing?[13.65,18.55]:quick(e,compact)?[2.55,7.95]:[4.9,10.3];}
function revealWindows(e,compact=false){let bounds=quick(e,compact)?[.2,.65,1.1,1.55,1.95,2.3]:e?.odds?.stages?.some(s=>s.key==='teams')?[.4,1.3,2.1,2.95,3.7,4.3]:[.4,1.4,2.4,3.4,3.4,4.3],phases=['main','attack-assist','assist','teams','matchup'],seconds=quick(e,compact)?[1.75,1.45,1.45,1.15,1.8]:[1.9,1.8,1.8,1.4,1.8];return phases.map((phase,i)=>({phase,start:bounds[i],end:bounds[i+1],seconds:seconds[i]})).filter(x=>x.end>x.start);}
function blendSeconds(e,compact,phase){let w=revealWindows(e,compact).find(x=>x.phase===phase);return w?(w.end-w.start)*(['main','attack-assist','assist'].includes(phase)?.84:.6):.55;}
function pace(e,compact){if(!compact)return 1;
 if(quick(e,true))return 2.35;
 if(e?.decider||e?.before?.bases?.every(Boolean)||e?.inning===9&&Math.abs(e.before?.score?.[0]-e.before?.score?.[1])<=1)return 1.4;
 return 1.95}
function stakes(e){
 const bases=e?.before?.bases||[],score=e?.before?.score||[0,0];
 if(e?.decider)return '승부결정전';
 if(e?.before?.outs===2&&bases.length===3&&bases.every(Boolean))return '2아웃 만루';
 if(e?.inning===9&&e.attack===1&&score[1]<=score[0]&&score[1]+bases.filter(Boolean).length+1>score[0])return '끝내기 기회';
 if(bases.some(Boolean)&&score[e.attack]<score[1-e.attack]&&score[e.attack]+bases.filter(Boolean).length+1>score[1-e.attack])return '역전 기회';
 if(e?.inning===9&&bases.length===3&&bases.every(Boolean))return '9회 만루';
 if(e?.inning===9)return score[0]===score[1]?'9회 동점':'9회 마지막 승부';
 if(bases[1]||bases[2])return '득점권';
 return '';
}
function tempo(e){
 const b=e?.before?.bases||[],s=e?.before?.score||[0,0];
 if(e?.decider||stakes(e)==='끝내기 기회'||(e?.inning===9&&e.before?.outs===2&&Math.abs(s[0]-s[1])<=1))return 4;
 if(e?.inning===9&&Math.abs(s[0]-s[1])<=1||b.filter(Boolean).length===3||stakes(e)==='역전 기회')return 3;
 if(b[1]||b[2]||e?.boost||e?.signal||e?.odds?.link&&e?.odds?.plan)return 2;
 return b[0]?1:0;
}
function chapters90(e){
 const o=e?.odds,t=o?.stages?.at(-1)?.replay90;
 if(!t?.edge)return [];
 const changed=(a,b)=>Object.keys(a).some(k=>a[k]!==b[k]);
 const parts=[];
 const team=Object.fromEntries(o.stages.at(-2).buckets.map(x=>[x.type,x.weight]));
 if(changed(team,t.situation))parts.push('situation');
 if(changed(t.situation,t.combo)||o.link||o.plan)parts.push('combo');
 if(changed(t.combo,t.pressure))parts.push('pressure');
 parts.push('edge');
 if(changed(t.edge,t.bench))parts.push('bench');
 if(o.command)parts.push('call');
 return parts;
}
function revealSeconds(w,e,compact,speed){
 if(e?.odds?.stages?.at(-1)?.replay90?.edge){
  const normal={main:1.12,'attack-assist':.72,assist:.84,teams:.46};
  const secs=w.phase==='matchup'?chapters90(e).length*2.85:normal[w.phase];
  if(secs)return secs*(w.phase==='matchup'&&compact?.86:1)/(speed===2?1.75:1);
 }
 if(w.phase==='matchup'&&e?.odds?.duel84?.result===1)return (e.odds.command?3.25:2.75)/(speed===2?1.65:1);
 if(w.phase==='matchup'&&(e?.odds?.command||e?.edgeWin||e?.odds?.duel84))return (e.odds.command?2.45:1.85)/(speed===2?1.65:1);
 if(!compact)return w.seconds/speed;
 const measured=[[1.52,.78,.78,.32,1.15],[1.62,.82,.82,.34,1.19],[1.76,.88,.88,.38,1.28],[1.95,.96,.96,.44,1.4],[2.12,1.04,1.04,.5,1.54]];
 const rows=speed===1?measured:[[.83,.39,.39,.10,.24],[.93,.45,.45,.13,.28],[1.08,.55,.55,.16,.34],[1.35,.74,.74,.25,.52],[1.52,.85,.85,.32,.62]];
 if(e?.perfect&&w.phase==='matchup')return speed===2?.55:1.62;
 return rows[tempo(e)][['main','attack-assist','assist','teams','matchup'].indexOf(w.phase)]*(speed===2?.65:1);
}
// Use the existing saved phase markers, mapping each segment to screen time.
function advance(t,dt,e,compact=false,speed=1){
 const short=quick(e,compact),[begin,end]=wheelWindow(e,compact),fast=speed===2;
 const level=tempo(e),scaled=(values)=>values[level]*(fast?.62:1);
 const segments=[],add=(a,b,d)=>segments.push([a,b,(b-a)/d]);
 const windows=revealWindows(e,compact);
 add(0,windows[0].start,e?.odds?.stages?.at(-1)?.replay90?(fast?.20:.36):compact?(fast?scaled([.19,.24,.32,.54,.72]):scaled([.36,.4,.45,.6,.75])):Math.max(windows[0].start/speed,level>=3?.72:.31));
 for(const w of windows)add(w.start,w.end,revealSeconds(w,e,compact,speed));
 add(short?2.3:4.3,begin,compact?(fast?scaled([.13,.17,.23,.33,.42]):scaled([.48,.52,.58,.62,.68])):1.2/speed);
 add(begin,end,compact?(fast?scaled([1.78,2.12,2.58,3.66,4.35]):scaled([3.55,3.85,4.2,4.85,5.35])):(fast?2.7:6.1));
 add(end,short?8.8:11.15,e?.odds?.command?.golden?(fast?1.8:2.85):compact?(fast?scaled([.26,.30,.37,.51,.60]):scaled([.61,.65,.7,.81,.92])):.85/.7/speed);
 if(e?.steal&&!e.steal.skipped){
  add(11.15,12.95,compact?(fast?.73:1.1):1.8/speed);
  add(12.95,13.65,compact?.35:.7/.62/speed);
  add(13.65,18.55,compact?(fast?2.14:4.65):(fast?2.45:5.45));
  add(18.55,19.4,compact?.48:.85/.7/speed);
 }
 for(const [a,b,rate] of segments){
  if(t>=b-1e-9)continue;
  const needed=(b-t)/rate;
  if(dt<needed-1e-9)return t+dt*rate;
  t=b;dt=Math.max(0,dt-needed);
 }
 return t+dt*speed;
}
// A fixed landing point and a continuous speed curve. No second draw at the pointer.
function wheelAngle(progress,roll,short=false){
 const p=Math.max(0,Math.min(1,progress)),total=(short?1080:1440)-roll*.036;
 if(p===1)return total;
 // Speed at each knot is in relative units. Integrate the linear ramps.
 const times=[0,.115,.26,.50,.69,.82,.935,1],speeds=[0,1,1,.48,.225,.11,.052,0];
 let distance=0,area=0;
 for(let i=1;i<times.length;i++){
  const dt=times[i]-times[i-1],u=Math.max(0,Math.min(1,(p-times[i-1])/dt)),v=speeds[i-1];
  distance+=dt*u*(v+(speeds[i]-v)*u/2);
  area+=dt*(v+speeds[i])/2;
 }
 return total*distance/area;
}
// Practice moves existing physical cards between pools, preserving all 60 cards.
function put(g,p,pool,ids){let hand=g.hands[p][pool],zones=[hand,g.decks[p][pool],g.discards[p][pool]];ids.forEach((id,i)=>{let zone=zones.find(z=>z.includes(id)),j=zone.indexOf(id);[hand[i],zone[j]]=[zone[j],hand[i]];});}
function prepareLesson(g,step){g.practice={step};g.attack=0;g.phase='play';g.awaiting=false;g.inning=1;g.outs=0;g.bases=[null,null,null];g.score=[0,0];g.stamina=[step===2?20:100,100];
 put(g,0,'main',['contact','power','push','wait','bunt']);put(g,0,'assist',['contact','wait','power']);put(g,1,'main',['contact']);put(g,1,'assist',['wait']);g.aiPick={main:0,assist:0};return g;}
function lessonError(g,pool,index){if(!g.practice)return '';let step=g.practice.step,id=index===-2?R.BASIC_ID:g.hands[0][pool][index];if(step===0&&pool==='main'&&id!=='contact')return '연습 1: 가운데 노려치기로 같은 코스를 골라보세요.';if(step===1&&((pool==='main'&&!['contact','power','push'].includes(id))||(pool==='assist'&&!['contact','wait'].includes(id))))return '연습 2: 타격 주력과 컨택업 또는 파워업을 조합해 보세요.';if(step===2&&index!==-2)return '연습 3: 랜덤카드 두 장으로 체력을 회복해 보세요.';return '';}
function lesson(g){let step=g.practice?.step;if(step===undefined)return null;return [
 {title:'1 / 3 · 코스 읽기',text:'상대는 가운데 직구. 가운데 노려치기를 고르고 보조를 붙여보세요. 적중해도 안타가 확정되지는 않아요.'},
 {title:'2 / 3 · 보조로 방향 바꾸기',text:'새 상황: 체력 100, 상대는 가운데 직구. 주력을 고른 뒤 컨택업(안타)과 파워업(장타)을 비교해 보세요. 둘 다 장단점이 있고, 체력 비용도 달라요.'},
 {title:'3 / 3 · 쉬어갈 때를 알기',text:'체력 20인 새 상황이에요. 랜덤 주력·보조를 함께 쓰면 +40 회복. 무작위 카드의 실제 효과로 승부하며 각 종류는 경기당 3회예요.'}
 ][step];}
const API={chapters90,tempo,stakes,revealSeconds,pace,cue,important,quick,resultTime,phaseAt,wheelSeconds,wheelWindow,revealWindows,blendSeconds,advance,wheelAngle,put,prepareLesson,lessonError,lesson};if(typeof module!=='undefined')module.exports=API;else root.PlayExperience=API;
})(typeof window!=='undefined'?window:globalThis);
