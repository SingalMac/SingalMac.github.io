(function(root){
'use strict';
const condition=root.PlayerCondition||(typeof require==='function'?require('./condition.js'):null);
const roster=root.WonderRoster||(typeof require==='function'?require('./roster.js'):null);
const G=root.Growth||(typeof require==='function'?require('./growth.js'):null);
const E=root.Engine||(typeof require==='function'?require('./engine.js'):null),clamp=E.clamp;
const extra=[
{id:9,name:'오수빈',no:2,pos:'S',role:'세터',serve:72,receive:62,attack:46,block:60,set:78,mental:85,stamina:100,bond:76},
{id:10,name:'배유진',no:20,pos:'OP',role:'아포짓',serve:67,receive:66,attack:77,block:81,set:38,mental:82,stamina:100,bond:75},
{id:11,name:'서은재',no:13,pos:'OH',role:'아웃사이드 히터',serve:78,receive:63,attack:85,block:68,set:39,mental:62,stamina:100,bond:54},
{id:12,name:'문하은',no:16,pos:'MB',role:'미들 블로커',serve:61,receive:50,attack:83,block:69,set:35,mental:74,stamina:100,bond:71}
];
const profiles={1:{tempo:'fast',tag:'빠른 토스'},2:{tempo:'fast',tag:'공수 균형'},3:{tempo:'fast',tag:'높은 벽'},4:{tempo:'high',tag:'파워 에이스'},5:{tempo:'high',tag:'리시브 중심'},6:{tempo:'fast',tag:'안정적인 속공'},7:{tempo:'high',tag:'연결과 커버'},8:{tempo:'high',tag:'수비형 미들'},9:{tempo:'high',tag:'높은 토스'},10:{tempo:'high',tag:'블로킹형 아포짓'},11:{tempo:'high',tag:'강타 · 기복'},12:{tempo:'fast',tag:'기동형 미들'}};
const opponents=[{name:'블루웨이브',tag:'높이의 팀',detail:'높은 블로킹 · 빠른 연결과 페인트로 흔들기',block:86,receive:70,serve:74,attack:79,counter:'speed'}, {name:'레드스파크',tag:'강서브의 팀',detail:'강한 서브 · 리시브와 안정적인 연결이 관건',block:74,receive:74,serve:87,attack:81,counter:'control'}, {name:'그린윙스',tag:'끈질긴 수비',detail:'높은 디그 능력 · 결정력과 다양한 코스가 관건',block:73,receive:87,serve:71,attack:75,counter:'power'}, {name:'골든폭스',tag:'빠른 연결',detail:'빠른 속공 · 중앙 반응과 블로킹 호흡이 관건',block:77,receive:76,serve:78,attack:83,counter:'wall'}];
opponents.push(
 {name:'해솔여고',tag:'높은 벽',detail:'높은 블록 · 속공과 이동 공격으로 간격 벌리기',block:91,receive:78,serve:79,attack:83,counter:'speed'},
 {name:'북성여고',tag:'강서브',detail:'목적타 서브 · 안정적인 리시브로 첫 공 살리기',block:81,receive:82,serve:91,attack:84,counter:'control'},
 {name:'청람고',tag:'끈질긴 수비',detail:'촘촘한 후위 · 강타와 짧은 공 섞기',block:80,receive:93,serve:80,attack:82,counter:'power'},
 {name:'태산여고',tag:'전국 최강',detail:'빠른 중앙 전개 · 미들 블로커로 속공 견제',block:89,receive:89,serve:88,attack:92,counter:'wall'});
const systems={balanced:{name:'균형 배구',detail:'공격·연결·수비 균형'},speed:{name:'스피드 배구',detail:'토스·속공 강화 / 강타 소폭 감소'},power:{name:'파워 배구',detail:'강타 강화 / 리시브 소폭 감소'},control:{name:'연결 배구',detail:'리시브·토스 강화 / 강타 소폭 감소'},wall:{name:'블로킹 배구',detail:'블로킹 강화 / 토스 소폭 감소'}};
const roles=['S','OH','MB','OP','OH','MB'];
const plans={rest:'휴식',light:'가벼운 조율',attack:'공격 훈련',serve:'서브 훈련',receive:'리시브 훈련',block:'블로킹 훈련',set:'토스 훈련',bond:'팀 호흡',rehab:'재활'};
function init(s){
 if(!s.club){s.club={v:1,day:1,nextMatchDay:1,round:s.matches+1,starters:[1,2,3,4,5,6],system:'balanced',dayPlans:{},worked:{},pairs:{},journal:[],notice:'선발과 팀 색깔을 정하고 첫 경기를 준비하세요.',lastFinished:s.matches};}
 const c=s.club;if(!c.six)for(const p of extra)if(!s.players.some(x=>x.id===p.id))s.players.push({...p});for(const p of s.players){p.form??=0;p.fatigue??=0;p.injury??=null;p.matchesPlayed??=0}c.dayPlans??={};c.worked??={};c.pairs??={};c.journal??=[];c.starters??=[1,2,3,4,5,6];if(roster)roster.apply(s);
 if(!c.six){
  const ids=s.started?s.lineup:c.starters;
  c.future=s.players.filter(p=>!ids.includes(p.id));s.players=s.players.filter(p=>ids.includes(p.id));
  if(s.started){const available=s.players.slice();c.starters=roles.map((role,i)=>{
   let j=available.findIndex(p=>p.id===c.starters[i]&&p.pos===role);
   if(j<0)j=available.findIndex(p=>p.pos===role);
   return available.splice(j,1)[0].id;
  })}
  if(c.school?.pending)c.school.pending=c.school.pending.filter(r=>ids.includes(r.id));
  c.six=true;c.liberoId=0;s.pendingSub=false;s.coachEffect=null;s.tacticalPower=null;
  c.notice='여섯 명의 장점을 살릴 전술을 정하세요.';
 }
 for(const p of s.players){p.stamina=100;p.fatigue=0;p.injury=null;p.startSkills??=Object.fromEntries(Object.keys(G.keys).map(k=>[k,p[k]]))}
 profiles[10].tag='연결형 세터';profiles[12].tag='윙 공격';for(const p of s.players){profiles[p.id]??={tempo:'high',tag:p.pos==='L'?'후위 수비 전문':p.role}}if(condition)condition.ensure(s);G.init(s);return c;
}
function opponent(s){
 const id=root.Career?.opponentId?.(s)??s.matches%4,base={...opponents[id]};
 if(s.club?.career?.founding&&!s.club.career.founding.founded){
  const relief=Math.max(0,10-2*s.club.career.founding.games.length);
  for(const key of ['block','attack','serve','receive'])base[key]-=relief;
 }
 const c=s.club?.career,plan=c?.live?.plan||(c&&root.Career?.rivalPlan?.(c,id));
 if(!plan?.tier)return base;
 const key=['block','serve','receive','attack'][plan.style];
 if(id>=4)return {...base,tag:plan.name,detail:opponents[4+plan.style].detail,[key]:base[key]+Math.min(5,plan.tier+(c.rivals[id]?.win?1:0))};
 return {...base,tag:plan.name,detail:opponents[plan.style].detail,[key]:base[key]+2*plan.tier};
}
// Pair-specific chemistry is deferred. Keep stored pair history for a future update.
function pair(){return 0;}
function chemistry(){return 0;}
function adjust(s,p){if(!s.club)return p;const c=s.club,ids=s.started?s.lineup:c.starters;const included=ids.includes(p.id)||p.id===c.liberoId,copy={...p},cohesion=included?chemistry(s,ids):0,form=p.form||0,fatigue=0,sys=systems[c.system]?c.system:'balanced',mods={attack:0,receive:0,set:0,block:0,mental:0};
 if(included&&sys==='speed'){mods.set=3;mods.attack=-1}if(included&&sys==='power'){mods.attack=3;mods.receive=-2}if(included&&sys==='control'){mods.receive=3;mods.set=2;mods.attack=-2}if(included&&sys==='wall'){mods.block=4;mods.set=-2}

 const team=root.Career?.ranks?.(c.career||{});
 if(team){mods.attack+=team.finish;mods.receive+=team.link;mods.set+=team.link;mods.block+=team.wall;mods.mental+=team.wall}
 for(const k of Object.keys(mods))copy[k]=clamp(p[k]+form*.5-fatigue+cohesion*.45+mods[k],0,110);copy.serve=clamp(p.serve+form*.4-fatigue+(team?.finish||0),0,110);copy.bond=clamp(p.bond+cohesion,0,110);return copy;
}
function edge(s,t){if(!s.club)return 0;const system=s.club.system,opp=opponent(s),fit=system===opp.counter?.025:system==='balanced'?0:-.006,speed=['quick','backA','slide'].includes(t);return fit+(system==='speed'&&speed?.025:system==='power'&&!E.soft(t)&&!speed?.012:0)}
function defenseEdge(s){return s.club?(opponent(s).attack-79)*.002+(s.club.system===opponent(s).counter?-.012:0):0}
function validate(s,ids=s.club.starters){if(ids.length!==6||new Set(ids).size!==6)return '선발 6명을 중복 없이 선택하세요.';for(let i=0;i<6;i++){const p=s.players.find(p=>p.id===ids[i]);if(!p||p.pos!==roles[i])return 'S 1명 · OP 1명 · OH 2명 · MB 2명으로 구성하세요.';if(p.injury)return p.name+' · 재활 '+p.injury.days+'일 남음'}return null}
function ready(s){return validate(s)||(s.club.day<s.club.nextMatchDay?'경기까지 '+(s.club.nextMatchDay-s.club.day)+'일 남았습니다. 훈련과 조율으로 준비하세요.':null)}
function setStarter(s,slot,id){if(s.started||!Number.isInteger(slot)||slot<0||slot>5)return false;const p=s.players.find(p=>p.id===id);if(!p||p.pos!==roles[slot]||p.injury)return false;const c=s.club,old=c.starters[slot],index=c.starters.indexOf(id);if(index>=0)c.starters[index]=old;c.starters[slot]=id;s.lineup=[...c.starters];return true}
function preview(s,p,ids=s.club.starters){const next=[...ids],slot=roles.indexOf(p.pos);if(slot>=0&&!next.includes(p.id))next[slot]=p.id;const view={...s,lineup:next,club:{...s.club,starters:next,liberoId:p.pos==='L'?p.id:s.club.liberoId}};return E.effective(view,p)}
function rating(s,p,ids=s.club.starters){const a=preview(s,p,ids),weights={S:{set:.6,mental:.2,bond:.2},MB:{block:.5,attack:.4,mental:.1},OH:{attack:.5,receive:.35,mental:.15},OP:{attack:.65,block:.2,mental:.15},L:{receive:.8,set:.1,mental:.1}}[p.pos];return Object.entries(weights).reduce((n,[k,w])=>n+a[k]*w,0)}
function recommend(s){if(s.started)return false;const used=new Set(),ids=[],proposed=[...s.club.starters];for(let i=0;i<roles.length;i++){const role=roles[i],list=s.players.filter(p=>p.pos===role&&!p.injury&&!used.has(p.id)).sort((a,b)=>rating(s,b,proposed)-rating(s,a,proposed));if(!list.length)return false;ids.push(list[0].id);proposed[i]=list[0].id;used.add(list[0].id)}s.club.starters=ids;s.lineup=[...ids];const ls=s.players.filter(p=>p.pos==='L'&&!p.injury).sort((a,b)=>rating(s,b)-rating(s,a));s.club.liberoId=ls[0]?.id||0;return true}
function injuryRisk(){return 0}
function hurt(p,roll,rng){const risk=injuryRisk(p,roll);if(rng()>=risk)return null;const serious=rng()<.12;p.injury={name:serious?'근육 부상':'가벼운 염좌',days:serious?5+Math.floor(rng()*3):2+Math.floor(rng()*2)};return p.name+' · '+p.injury.name+' · '+p.injury.days+'일 재활'}
function addJournal(s,lines){s.club.journal=[...lines.map(text=>({day:s.club.day,text})),...s.club.journal].slice(0,24)}
function finishMatch(s,rng=Math.random){const c=s.club;if(!c||c.lastFinished===s.matches)return [];c.lastFinished=s.matches;const reports=[];const participants=[...new Set([...(c.matchParticipants||[]),...s.lineup])];c.lastGrowthReward={match:s.matches,won:s.sets[0]>s.sets[1],players:G.reward(s,participants,c.matchGrowth||{})};for(const p of s.players){if(!new Set([...(c.matchParticipants||[]),...s.lineup]).has(p.id))continue;p.matchesPlayed++;p.form=clamp((p.form||0)+(s.sets[0]>s.sets[1]?1:-1),-6,6);const event=hurt(p,'match',rng);if(event)reports.push(event)}learnPairs(s,s.lineup,.08);c.nextMatchDay=c.day+3;c.round=s.matches+1;c.notice=reports.length?reports.join(' / '):'경기 종료. 선수별 훈련 방향을 정하세요.';addJournal(s,[...reports,'경기 종료 · '+s.sets.join(' : ')+' · 다음 경기 DAY '+c.nextMatchDay]);return reports}
function learnPairs(s,ids,amount){const setters=ids.map(id=>s.players.find(p=>p.id===id)).filter(p=>p?.pos==='S');for(const setter of setters)for(const id of ids){if(id===setter.id)continue;const key=[id,setter.id].sort((a,b)=>a-b).join('-');s.club.pairs[key]=clamp((s.club.pairs[key]||0)+amount,0,4)}}
function focus(s,id,kind,rng=Math.random){const c=s.club,p=s.players.find(p=>p.id===id);if(s.started||!p||p.injury||c.worked[id]===c.day||!E.train(s,id,kind))return false;c.worked[id]=c.day;const event=hurt(p,'training',rng);c.notice=event||p.name+' 집중 훈련 완료. 오늘 추가 훈련은 하지 않습니다.';addJournal(s,[c.notice]);return true}
function advanceDay(s,rng=Math.random){if(s.started)return false;const c=s.club,lines=[],practice=[];for(const p of s.players){const plan=c.dayPlans[p.id]||'rest';if(p.injury){p.injury.days--;if(p.injury.days<=0){p.injury=null;lines.push(p.name+' · 재활 완료')}continue}
 const worked=c.worked[p.id]===c.day;if(plan==='rest'||plan==='rehab'||worked){p.form=clamp(p.form+(p.form<0?1:0),-6,6);continue}
 if(plan==='light'){p.form=clamp(p.form+(rng()<.65?1:0),-6,6);continue}
 if(!['attack','serve','receive','block','set','bond'].includes(plan))continue;const reps=p.drills??={};reps[plan]=(reps[plan]||0)+1;const growth=Number(reps[plan]>=3);if(growth){
 reps[plan]=0;
 if(p.form<0)p.form++;
}for(const k of plan==='bond'?['bond','mental']:[plan])p[k]=clamp(p[k]+growth,0,95);{const xp=12+4*(c.school?.levels[0]||0)+(c.school?.mentorRole===p.pos?4:0);G.add(p,xp);lines.push(p.name+' · '+plans[plan]+(growth?' +1':' '+reps[plan]+'/3')+' · 경험치 +'+xp);}if(plan==='bond')practice.push(p.id);const event=hurt(p,'training',rng);if(event)lines.push(event);
 }
 if(practice.length>=2)learnPairs(s,practice,.3);if(c.day>=c.nextMatchDay)c.nextMatchDay=c.day+1;c.day++;if(condition)condition.ensure(s);c.notice=lines.length?(lines.slice(0,3).join(' / ')+(lines.length>3?' 외 '+(lines.length-3)+'건 · 아래 기록 확인':'')):'선수들이 휴식과 재활을 마쳤습니다. 몸 상태를 확인하세요.';addJournal(s,lines.length?lines:['팀 휴식 · 컨디션 관리']);return true}
const Club={init,profiles,opponents,systems,plans,roles,opponent,pair,chemistry,adjust,edge,defenseEdge,validate,ready,setStarter,preview,rating,recommend,injuryRisk,finishMatch,focus,advanceDay};root.Club=Club;if(typeof module!=='undefined')module.exports=Club;
})(typeof window!=='undefined'?window:globalThis);
