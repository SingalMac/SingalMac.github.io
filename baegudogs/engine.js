(function(root){
const serveRead=root.ServeRead||(typeof require==='function'?require('./serve-read.js'):null);
const condition=root.PlayerCondition||(typeof require==='function'?require('./condition.js'):null);
const power=root.TacticalPower||(typeof require==='function'?require('./tactical-power.js'):null);
const roster=root.WonderRoster||(typeof require==='function'?require('./roster.js'):null);
const exertion=root.Exertion||(typeof require==='function'?require('./exertion.js'):null);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const base=[
{id:1,name:'한서윤',no:7,pos:'S',role:'세터',serve:68,receive:67,attack:43,block:56,set:84,mental:79,stamina:100,bond:68},
{id:2,name:'윤하린',no:11,pos:'OH',role:'아웃사이드 히터',serve:76,receive:75,attack:82,block:66,set:43,mental:72,stamina:100,bond:68},
{id:3,name:'장민서',no:4,pos:'MB',role:'미들 블로커',serve:58,receive:42,attack:78,block:85,set:35,mental:68,stamina:100,bond:65},
{id:4,name:'이채원',no:9,pos:'OP',role:'아포짓',serve:80,receive:52,attack:86,block:73,set:40,mental:65,stamina:100,bond:61},
{id:5,name:'박지유',no:15,pos:'OH',role:'아웃사이드 히터',serve:65,receive:86,attack:70,block:62,set:48,mental:83,stamina:100,bond:72},
{id:6,name:'최다온',no:6,pos:'MB',role:'미들 블로커',serve:63,receive:44,attack:73,block:79,set:38,mental:76,stamina:100,bond:64},
{id:7,name:'정시우',no:18,pos:'OH',role:'아웃사이드 히터',serve:72,receive:69,attack:74,block:61,set:45,mental:70,stamina:100,bond:58},
{id:8,name:'강예린',no:3,pos:'MB',role:'미들 블로커',serve:55,receive:48,attack:67,block:75,set:37,mental:80,stamina:100,bond:60}];
const tactics=[{id:'left',name:'레프트 오픈',desc:'높은 공으로 정면 승부',min:0},{id:'right',name:'라이트 공격',desc:'오른쪽에서 강하게',min:0},{id:'quick',name:'중앙속공',desc:'빠른 토스로 블록 돌파',min:64},{id:'backA',name:'백A 속공',desc:'세터 뒤 짧은 속공',min:68},{id:'slide',name:'C 이동공격',desc:'세터 뒤로 이동해 공격',min:72},{id:'pipe',name:'백어택',desc:'후위에서 뛰어오르는 한 방',min:48},{id:'tip',name:'페인트',desc:'블로킹 뒤 짧은 공간에 살짝',min:40},{id:'push',name:'푸시',desc:'빈 뒷공간으로 밀어 넣기',min:42}];
const serveZones={1:{x:.78,y:.12,z:.08},2:{x:.78,y:.34,z:.08},3:{x:.50,y:.34,z:.08},4:{x:.22,y:.34,z:.08},5:{x:.22,y:.12,z:.08},6:{x:.50,y:.12,z:.08}};
// Use only the two equipped traits, including when a match is restored.
const styles95=[
 ['백토스','세터 뒤로 넘기는 백A와 이동 C의 토스가 빨라집니다.'],
 ['높은 타점','대각 강타를 깊게 꽂고 공에 속도를 더합니다.'],
 ['첫 박자','중앙속공에서 빠르게 뛰어 블로커보다 먼저 때립니다.'],
 ['손끝 공략','두 명 이상이 막으면 손끝을 맞혀 밖으로 보낼 수 있습니다.'],
 ['끝까지 추격','후위에서 디그 범위가 넓고 다음 연결이 안정적입니다.'],
 ['이동 블록','옆 공격수를 돕는 블로킹에 한 발 먼저 붙습니다.']
];
function style95(p){
 if(!p)return 0;
 const id=['한여울','강다온','서이현','윤해솔','진나루','채은결'].indexOf(p.name)+1;
 return id||({S:1,OP:4,OH:p.gift===1?5:2,MB:p.gift===1?6:3})[p.pos]||0;
}
function tempo95(s,t,h,setter){
 return (style95(setter)===1&&['backA','slide'].includes(t)?32:0)+(style95(h)===3&&t==='quick'?36:0);
}
function rank94(s,p,key){
 const raw=s.players.find(x=>x.id===p?.id);
 return raw&&root.Career?.paths?root.Career.paths(raw).slice(0,2).find(a=>a.key===key)?.rank||0:0;
}
function threshold94(s,meta){
 const setter=s.players.find(p=>s.emergencySetterId?p.id===s.emergencySetterId:p.pos==='S'&&s.lineup.includes(p.id));
 return Math.max(0,meta.min-(['quick','slide','backA','pipe'].includes(meta.id)?rank94(s,setter,'set')*4:0));
}
function serveTarget(s,requested,roll=Math.random(),scatter=Math.random()){const p=livePlayer(s,0),zone=serveZones[requested]?+requested:6,skill=p.serve*.7+p.mental*.2+p.bond*.1,probability=clamp(.25+skill*.007+(s.risk==='safe'?.05:0),.30,.95),followed=roll<probability,others=[1,2,3,4,5,6].filter(z=>z!==zone),actual=followed?zone:others[Math.min(4,Math.floor(clamp(scatter,0,1)*5))];return {requested:zone,actual,followed,probability,to:{...serveZones[actual]}}}
function substitute(){return false}
function fresh(){return {newIntake:true,v:1,players:JSON.parse(JSON.stringify(base)),tp:3,wins:0,losses:0,matches:0,lineup:[1,2,3,4,5,6],score:[0,0],sets:[0,0],setNo:1,serve:true,started:false,finished:false,rotation:0,timeouts:2,subs:0,momentum:0,history:[],logs:[],target:5,risk:'balanced',defense:'read',attackHistory:{},setScores:[],short:true,targetPoints:5};}
function player(s,slot){return s.players.find(p=>p.id===s.lineup[slot])}
function courtPlayers(s){return Array.from({length:6},(_,i)=>player(s,i))}
const coachSkills=[
{id:'shout',name:'선수 호명',line:'집중해!',desc:'에이스 호명 · 2랠리',detail:'현재 출전한 OH 중 공격이 가장 높은 선수를 호명합니다. 각성 시 공격 +16·멘탈 +12, 부담을 느끼면 공격 −8·멘탈 −14. 10% 확률로 팀 전체가 각성합니다.'},
{id:'cheer',name:'할 수 있어!',line:'한 점씩 따면 돼. 다시 가!',desc:'팀 응원 · 2랠리',detail:'팀 전체 멘탈 +10·공격 +5. 20% 확률로 호흡 +12가 더해지는 원팀 이벤트가 발생합니다.'},
{id:'focus',name:'집중해!',line:'집중해! 공 끝까지 봐!',desc:'수비 집중 · 2랠리',detail:'85% 확률로 팀 리시브 +14·토스 +12·멘탈 +6. 15% 확률로 몸이 굳어 리시브 −6·토스 −5.'}];
// Morale is match state, never a mutation of trained ratings.
function moralePlayer(s,p){if(!p)return p;const shift=((s.teamMorale??50)-50)*.025+((s.playerMorale?.[p.id]??50)-50)*.035;if(!shift)return p;const copy={...p};for(const k of ['attack','receive','set','block','serve','mental'])copy[k]=clamp(p[k]+shift*(k==='mental'?1.5:1),0,110);return copy}
function commandState(s,kind,issued){s.commandPenalty=issued?null:{kind,factor:.89};return s.commandPenalty}
function commandAdjust(s,p){const f=s.commandPenalty;if(!f)return p;const keys=f.kind==='attack'?['attack','set','mental','bond']:['block','receive','mental','bond'],copy={...p};for(const key of keys)if(Number.isFinite(copy[key]))copy[key]*=f.factor;return copy}
function effective(s,p){if(!p)return p;if(exertion)p=exertion.adjust(p);if(condition)p=condition.adjust(p);if(s.club&&root.Club)p=root.Club.adjust(s,p);if(s.club&&root.Career)p=root.Career.boost(s,p);if(typeof School!=="undefined")p=School.adjust(p);if(roster)p=roster.adjust(p);p=moralePlayer(s,p);const f=s.coachEffect;if(f&&f.remaining>0&&(!f.targetId||f.targetId===p.id)){p={...p};for(const [k,v] of Object.entries(f.mods))p[k]=clamp((p[k]||0)+v,0,110)}return commandAdjust(s,p)}
function livePlayer(s,slot){return effective(s,player(s,slot))}
function rallyCall(s,id,roll=Math.random()){
 if(s.callWait>0){s.callWait--;return null}
 const p=s.players.find(p=>p.id===id);
 if(!p||!s.started||s.finished||s.coachEffect||roll>=.36)return null;
 s.callWait=4;
 s.coachEffect={skill:'shout',targetId:id,remaining:2,bad:false,event:p.name+' 각성!',mods:{attack:16,mental:12,receive:12,serve:12,set:12,block:12}};
 return p;
}
function activateCoach(){return null}
function hitter(s,t){const front=[1,2,3].map(i=>({p:player(s,i),slot:i}));let arr;if(['quick','backA','slide'].includes(t))arr=front.filter(o=>o.p.pos==='MB'&&o.p.id!==s.emergencySetterId);else if(t==='pipe')arr=[0,4,5].map(i=>({p:player(s,i),slot:i})).filter(o=>['OH','OP'].includes(o.p.pos)&&o.p.id!==s.emergencySetterId);else arr=front.filter(o=>!['S','L'].includes(o.p.pos)&&o.p.id!==s.emergencySetterId);if(!arr.length)return null;if(t==='right')return arr.find(o=>o.p.pos==='OP')||arr.sort((a,b)=>b.slot-a.slot)[0];if(t==='left')return arr.find(o=>o.p.pos==='OH')||arr[0];return arr.sort((a,b)=>b.p.attack-a.p.attack)[0];}
function target(t){return {x:t==='left'?.16:['right','slide','push'].includes(t)?.84:t==='backA'?.67:.48,y:t==='pipe'?.72:.565}}
function channel(t){return ['quick','backA'].includes(t)?'middle':['slide','push'].includes(t)?'right':t==='tip'?'middle':t==='pipe'?'back':t}
function safeTactic(s,q){return ['left','right','pipe','quick'].find(t=>hitter(s,t)&&q>=tactics.find(x=>x.id===t).min)||'left'}
function soft(t){return t==='tip'||t==='push'}
function landing(s,t){if(!s.lineShot&&['left','right'].includes(t)&&style95(hitter(s,t)?.p)===2)return {x:t==='left'?.77:.22,y:.12,z:0};if(s.lineShot&&(t==="left"||t==="right"))return {x:t==="left"?.09:.91,y:.15,z:0};if(t==='tip')return {x:.48,y:.32,z:0};if(t==='push')return {x:.84,y:.08,z:0};return {x:t==='left'?.77:['right','slide'].includes(t)?.22:t==='backA'?.29:.52,y:t==='pipe'?.10:.17,z:0}}
function blockInfo(s,t){const x=target(t).x,reach=t==='pipe'?.22:['quick','backA','slide'].includes(t)?.15:.18;const list=s.liveBlockers||[.17,s.blockRead==='left'?.22:s.blockRead==='right'?.78:.5,.83].map(v=>({x:v,ability:76,ready:1}));let count=0,pressure=0;for(const b of list){const dx=Math.max(0,Math.abs(b.x-x)-.012*(b.reach94||0)),ready=clamp(b.ready??1,0,1),ability=clamp((b.ability??78)/100,.2,1);if(dx<.135&&ready>=.35)count++;pressure+=Math.max(0,1-dx/reach)*ready*ability}return {count,pressure}}
function coverage(s,t){return s.liveBlockers?blockInfo(s,t).count:null}
function groundCover(s,t){const point=landing(s,t);const list=s.liveDefenders||[{x:.18,y:.14},{x:.82,y:.14},{x:.5,y:.09}];const range=t==='tip'?4:t==='push'?4.5:t==='pipe'?3.2:['quick','backA','slide'].includes(t)?2.8:3.5;return list.reduce((best,d)=>{const meters=Math.hypot((d.x-point.x)*9,(d.y-point.y)*18);return Math.max(best,clamp(1-meters/range,0,1)*(d.ability??76)/85)},0)}
function competition(s){
 const m=s.club?.career?.live;
 if(!m||m.practice)return 0;
 const c=s.club.career;
 if(c.founding&&!c.founding.founded)return .128+.006*c.founding.games.length-Math.min(.064,((c.founding.attempt||1)-1)*.032);
 // Published round difficulty, independent of score, win streak or player stats.
 const base=[.049,.053,.054,m.round==='결승'?.064:.046][c.rounds.length]||0;
 return base+(c.season===1?.17:.137)+(m.round==='결승'?.034:0)+Math.min(.018,(c.season-1)*.004);
}
function readEdge(s,t){
 if(!s.club?.career?.live||s.commandPenalty||!s.call88||s.call88!==t)return 0;
 if(!root.PatternBook)return 0;const counts=root.PatternBook.blocks(s).counts,v=counts[attackLane(t)];
 const open=Math.min(...Object.values(counts))===v?Math.max(...Object.values(counts))-v:-1;
 return (matchup(s,t).danger?-.09:open>=2?.11:open===1?.06:open<0?-.05:0);
}
function odds(s,t,q){const h=hitter(s,t),meta=tactics.find(x=>x.id===t);if(!h||!meta||q<threshold94(s,meta))return null;const p=roster?roster.attack(effective(s,h.p),t):effective(s,h.p),setter=effective(s,s.players.find(x=>s.emergencySetterId?x.id===s.emergencySetterId:s.lineup.includes(x.id)&&x.pos==='S')),setting=setter?.set||40,tech=p.attack*.4+p.receive*.2+p.mental*.2+p.bond*.2,wall=blockInfo(s,t),ground=groundCover(s,t),fatigue=0,pressure=Math.max(...s.score)>=((s.targetPoints||5))-2?(p.mental-72)*.0015:0,repeat=Math.min(.12,(s.attackHistory[t]||0)*.022),common=fatigue-competition(s)+readEdge(s,t)-(s.club?.career?.level||0)*.009+(p.bond-65)*.001+pressure+(s.syncBonus||0)-(s.approachPenalty||0)-repeat+(s.club&&root.Club?root.Club.edge(s,t):0);
let kill,block,error;if(soft(t)){kill=.18+tech*.0038+setting*.001+q*.0008+common-wall.pressure*(t==='tip'?.025:.045)-ground*(t==='tip'?.27:.25)+(wall.count>=2&&t==='tip'?.025:0);block=.018+wall.pressure*(t==='tip'?.052:.075);error=.03+(100-tech)*.0007+Math.max(0,60-q)*.001}
else{kill=.10+p.attack*.0036+setting*.0013+q*.0015+common-wall.pressure*(t==='pipe'?.105:.13)-(wall.count>=2?.05:0)+(s.liveDefenders?.length ? .10-ground*.25 : -ground*.055);if(['quick','backA','slide'].includes(t))kill+=.055;if(t==='pipe')kill+=.03;if(wall.count===0)kill+=.035;block=.025+wall.pressure*(t==='pipe'?.105:.13)+(wall.count>=2?.035:0);error=.025+(100-p.attack)*.001+Math.max(0,60-q)*.0014}
// Different defenses leave different scoring lanes. Preserve the probability mass.
const rival=s.club?.career?.live;let tool95=0;
if(rival&&!rival.practice){
 const trained=(h.p.attack-65)*.0011+((setter?.set||65)-65)*.00065;
 kill+=clamp(trained,-.025,.054);
 if(soft(t)&&ground<.42)kill+=.068;
 const id=rival.opp,repeatRoute=(s.attackHistory[t]||0)>=.9;
 if(id===0||id===4){
  if(['quick','slide','backA','tip'].includes(t))kill+=.045;
  else if(wall.count>=2){block+=.047;kill-=.035}
 }
 if(id===2||id===6)kill+=repeatRoute?-.075:soft(t)?.052:.012;
 if(id===7)kill+=repeatRoute?-.085:.025;
}
if(!soft(t)&&wall.count>=2){
 if(style95(h.p)===4){tool95=Math.min(.042,Math.max(0,block-.012));block-=tool95;kill+=tool95}
 const tool=Math.min(block-.012,rank94(s,h.p,'attack')*.017);
 if(tool>0){block-=tool;kill+=tool}
}
block=clamp(block,.012,.44);error=clamp(error+(s.executionPenalty||0),.025,.20);kill=clamp(kill,.12,Math.min(.82,.94-block-error));const dig=1-kill-block-error;return {kill,block,error,dig,tool95,blockers:wall.count,blockPressure:wall.pressure,groundCover:ground,landing:landing(s,t)}}
// Same screen coordinates as attack lanes; snapshots are taken at opponent contact.
// The quality of the first contact constrains tempo before the block is called.
function freeBall(q,roll=Math.random()){return q<45&&roll<(45-q)*.022}
function rallyRoute(s,enemy,q,roll=Math.random(),aim=Math.random()){
 const plan=s.club?.career?.live?.plan,style=plan?.style??(s.opponentIndex??s.matches)%4;
 const mid=enemy.lane==='middle',weak=q<55,fast=q>=72;
 const recent=(s.depthCalls||[]).slice(-3),shallow=recent.filter(v=>v==='short').length>=2;
 const tip=shallow?.045:style===2?.25:.14;
 const kind=weak?'high':roll<tip?'tip':roll<tip+(shallow?.32:.15)?'roll':
  mid&&fast&&roll>(style===3?.80:.59)?'pipe':mid&&fast?'quick':mid?'pipe':fast&&style===3?'shoot':'wing';
 const line=aim<([.4,.25,.32,.29][style]),x=mid?.19+.62*aim:line?enemy.x>.5?.92:.08:1-enemy.x;
 const target=kind==='tip'?{x:mid?.5:enemy.x>.5?.68:.32,y:.68}:{x,y:kind==='roll'?.96:kind==='pipe'?.91:.84};
 return {kind,target,soft:kind==='tip'||kind==='roll',label:{high:'높은 공',quick:'속공',pipe:'후위 공격',shoot:'빠른 측면',tip:'페인트',roll:'깊은 연타',wing:'측면 강타'}[kind]};
}
function defenseOdds(s,x,blockers,options={}){
 let count=0,wall=0;
 for(const b of blockers){const dx=Math.max(0,Math.abs(b.x-x)-.012*(b.reach94||0)),ready=clamp(b.ready??1,0,1),ability=clamp((b.ability??70)/100,.1,1.1);if(dx<.135&&ready>=.35)count++;wall+=Math.max(0,1-dx/.18)*ready*ability}
 const rear=[0,4,5].map(slot=>livePlayer(s,slot)),receive=rear.reduce((a,p)=>a+p.receive,0)/3;
 const route=options.route;
 if(route?.soft)wall*=.48;
 const aligned=options.read&&count>0,missed=options.read===false;
 const skillWall=blockers.reduce((best,b)=>Math.max(best,Math.abs(b.x-x)<.15&&b.ready>=.35?b.ability||65:0),0);
 const reward=aligned?clamp(.145+(skillWall-65)*.002,.12,.215)*(route?.soft?.52:1):0;
 const block=clamp(.018+reward+wall*.145+(count>=2?.035:0),.018,.55),error=options.disrupted?.09:.035;
 const near=route&&options.rear?Math.min(...options.rear.map(p=>Math.max(0,Math.hypot((p.x-route.target.x)*9,(p.y-route.target.y)*18)-(p.chase95?.36:0)))):2;
 const location=clamp((near-2)*.081,-.13,.15);
 const tempo=({high:-.055,shoot:.03,quick:.035,pipe:.02,tip:-.035,roll:-.04})[route?.kind]||0;
 const kill=clamp(.40+competition(s)*.75+(missed?.08:aligned?-.15:0)+location+tempo+(s.club?.career?.level||0)*.008+(s.club&&root.Club?root.Club.defenseEdge(s):0)-(receive-65)*.002-wall*.055+(options.manual&&count===0?.04:0)-(options.disrupted?.09:0),.10,Math.min(.70,.96-block-error));
 return {kill,block,error,dig:1-kill-block-error,blockers:count,blockPressure:wall};
}
const laneNames={left:'왼쪽',middle:'중앙',right:'오른쪽'};
function attackLane(t){const x=target(t).x;return x<.33?'left':x>.70?'right':'middle'}
function observe(s,t){s.scoutMemory=[...(s.scoutMemory||[]),t].slice(-8)}
function scout(s){
 const shift=s.club?.career?.live?.bench95;
 if(shift?.left>0&&shift.set===s.setNo){
  const lane=shift.lane,x={left:.16,middle:.48,right:.84}[lane];
  return {lane,trap:true,confidence:.86,front:[x-.045,x+.045,lane==='left'?.75:.21],rear:[{x:.18,y:.15},{x:.82,y:.15},{x:.5,y:.09}],pattern:'balanced',repeats:2,label:laneNames[lane]+' 집중 수비'};
 }
 const recent=(s.scoutMemory||[]).slice(-6),counts={left:0,middle:0,right:0};recent.forEach(t=>counts[attackLane(t)]++);
 // Two consecutive attacks force a commitment, even after a mixed history.
 const last=recent.at(-1),pair=recent.length>=2&&attackLane(last)===attackLane(recent.at(-2));
 const lane=pair?attackLane(last):Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0],n=counts[lane];
 const tendency=recent.length?clamp((n===1?.22:n===2?.55:n===3?.79:.96)*n/recent.length,0,.96):0;
 const confidence=pair?Math.max(.72,tendency):tendency;
 const tips=recent.filter(t=>t==='tip').length,pushes=recent.filter(t=>t==='push').length;
 const pattern=pair&&last===recent.at(-2)&&soft(last)?(last==='tip'?'short':'deep'):tips>=2&&tips>pushes?'short':pushes>=2?'deep':'balanced';
 const trap=pair&&!soft(last)&&!soft(recent.at(-2)),focus=trap||confidence>=.6&&Math.max(tips,pushes)<n*.7;
 let front=[.16,.50,.84];if(focus){const x={left:.16,middle:.48,right:.84}[lane];front=confidence>.9?[x-.065,x,x+.065]:lane==='left'?[x-.04,x+.04,.68]:lane==='right'?[.32,x-.04,x+.04]:[.43,.53,.84]}
 const rear=pattern==='short'?[{x:.20,y:.30},{x:.78,y:.30},{x:.48,y:.32}]:pattern==='deep'?[{x:.16,y:.06},{x:.84,y:.08},{x:.5,y:.09}]:[{x:.18,y:.15},{x:.82,y:.15},{x:.5,y:.09}];
 return {lane,trap,confidence,front,rear,pattern,repeats:n,label:focus?laneNames[lane]+(confidence>.9?' 공격을 강하게 경계':' 공격을 경계'):pattern==='short'?'페인트를 읽고 전진 수비':pattern==='deep'?'푸시를 읽고 후방 수비':'균형 수비 · 탐색 중'};
}
// Spacing shows a tendency, never a completed wall or a guaranteed next read.
function guardShape(s,read=scout(s)){
 const turn=s.opponentGuardTurn||0,team=(s.opponentIndex??s.matches??0)%4;
 const defaults=[['left','middle','right'],['left','left','middle'],['middle','right','middle'],['right','middle','left']];
 const plan=s.club?.career?.live?.plan,prior=turn<=2?plan?.watch:null;
 const learned=read.confidence>=.45,lane=learned?read.lane:['left','right','middle'].includes(prior)?prior:defaults[team][turn%3],direction=lane==='left'?-1:lane==='right'?1:0;
 const strength=learned?clamp(read.confidence,.45,.96):.38;
 const shift=direction*(.09+.14*strength),wing=direction*(.025+.035*strength);
 const front=[{slot:1,x:.18+wing,y:.39},{slot:2,x:.5+shift,y:.39},{slot:3,x:.82+wing,y:.39}];
 // Team base defense, then rotate coverage; a repeated placement overrides the base.
 const shells=[
  [[.13,.10],[.87,.10],[.50,.065]],
  [[.22,.29],[.78,.29],[.48,.32]],
  [[.10,.17],[.62,.24],[.34,.10]],
  [[.38,.24],[.90,.17],[.66,.10]],
  [[.23,.16],[.77,.16],[.50,.29]]
 ];
 const step=Math.max(0,turn-1)%5,behind=s.score?.[0]>s.score?.[1];
 const base=plan?.tier?plan.style:team;
 const shape=prior==='short'?1:prior==='deep'?0:[base,behind?(team+3)%4:4,(team+2)%4,team,(team+1)%4][step];
 const rear=shells[shape].map(([x,y],i)=>{
  if(read.pattern!=='balanced')({x,y}=read.rear[i]);
  if(i===2&&learned)x=.5+direction*.12;
  const [a,b]=s.lastLandings||[];
  if(a&&b&&Math.abs(a.x-b.x)<.12&&Math.abs(a.y-b.y)<.1&&i===(b.x<.35?0:b.x>.65?1:2)){
   x=b.x;y=b.y;
  }
  return {slot:[0,4,5][i],x,y};
 });
 return {lane,strength,pattern:read.pattern,front,rear};
}
function matchup(s,t){const plan=s.opponentPlan||scout(s),x=target(t).x,n=plan.front.filter(v=>Math.abs(v-x)<.135).length;if(soft(t)){const read=t==='tip'?plan.pattern==='short':plan.pattern==='deep';return {danger:read,text:read?'상대가 이 공간을 지키는 중':t==='tip'&&plan.pattern==='deep'?'짧은 공간 열림':t==='push'&&plan.pattern==='short'?'뒷공간 열림':'수비 빈 공간을 노림'}}return {danger:n>=2,text:n>=2?'읽힌 코스 · 블록 반응 예상':n===0?'블로킹 반대편 공략':'블로킹 타이밍 승부'}}
const opponentPatterns=[{left:.25,middle:.23,right:.52},{left:.50,middle:.20,right:.30},{left:.25,middle:.50,right:.25},{left:.36,middle:.28,right:.36},{left:.20,middle:.17,right:.63},{left:.65,middle:.20,right:.15},{left:.24,middle:.54,right:.22},{left:.17,middle:.66,right:.17}];
function opponentChoice(s,disrupted=false,roll=Math.random()){
 const memory=(s.blockMemory||[]).slice(-5),counts={left:0,middle:0,right:0};memory.forEach(l=>counts[l]++);const repeated=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0],n=counts[repeated],weights=serveRead?serveRead.attackWeights(s,opponentPatterns[s.club?.career?.live?.opp??s.matches%4]):{...opponentPatterns[s.club?.career?.live?.opp??s.matches%4]};const plan=s.club?.career?.live?.plan;
 if(s.club?.career?.live?.opp===3||s.club?.career?.live?.opp===7)weights.middle*=disrupted?.72:1.43;
 if(plan?.tier&&plan.style===3)weights.middle*=1.65;
 const focus=Object.keys(weights).sort((a,b)=>weights[b]-weights[a])[0];
 weights[focus]*=1.65;
 if(plan?.avoid&&memory.length<3)weights[plan.avoid]*=.56;
 if(disrupted)weights.middle*=.32;if(n>=2)weights[repeated]*=s.club?.career?.live?.opp>=4?(n>=4?.49:n===3?.84:.98):(n>=4?.46:n===3?.82:.97);
 // An intrinsic tendency remains readable, but repeated blocks encourage a probabilistic counter.
 const total=Object.values(weights).reduce((a,b)=>a+b,0);let r=clamp(roll,0,1-Number.EPSILON)*total;for(const lane of ['left','middle','right']){r-=weights[lane];if(r<=0)return {lane,x:{left:.18,middle:.48,right:.82}[lane],counter:n>=2&&lane!==repeated}}return {lane:'right',x:.82,counter:n>=2&&repeated!=='right'};
}
function verdictCore(events,us){const e=events.at(-1);if(!e)return {title:us?'서브 승부 · 득점':'서브 승부 · 실점',reason:'이번 포인트는 공격·블로킹 작전을 쓰기 전에 끝났습니다.',tone:'neutral'};
 if(e.kind==='defense'){if(e.outcome==='block')return {title:'수비 작전 적중!',reason:`${laneNames[e.lane]||'기본'} 수비 · ${e.walls}명 블로킹으로 차단`,tone:'good'};if(e.outcome==='error')return {title:'상대 공격 범실',reason:'상대 범실로 얻은 점수 · 작전 성공과는 구분합니다.',tone:'neutral'};if(e.correct&&!e.walls)return {title:'방향은 맞았다 · 도착 지연',reason:'블로커가 제때 도착하거나 점프하지 못했습니다.',tone:'neutral'};if(e.correct)return {title:us?'수비 방향 적중':'방향은 맞았다 · 뚫림',reason:`공격 방향은 읽었지만 ${e.walls}명 블록을 상대가 돌파`,tone:us?'good':'neutral'};return {title:'블로킹 반대가 열렸다',reason:`${laneNames[e.lane]||'기본'} 블로킹 → 상대 ${laneNames[e.enemy]} 공격`,tone:'bad'}}
 if(!e.executed)return {title:us?'작전 변경 · 연결로 득점':'작전 수행 실패',reason:e.adapted?'리시브가 흔들려 약속한 공격을 쓰지 못했습니다.':'선수 호흡이 늦어 계획한 공격 대신 오픈으로 전환했습니다.',tone:us?'neutral':'bad'};
 if(e.outcome==='kill')return {title:e.exploited?'작전 적중 · 빈틈 득점!':'공격 성공 · 돌파!',reason:e.exploited?`${e.name} · ${e.opponentLabel||'상대 수비'}의 빈틈 공략 · 블록 ${e.walls}명`:`${e.name} 수행 · 상대 ${e.walls}명 블로킹을 뚫었습니다.`,tone:'good'};
 return {title:e.outcome==='block'?(e.walls>=2?'읽혔다 · 블록에 막힘':'블로킹에 걸렸다'):e.outcome==='error'?'작전 수행 · 마무리 범실':'공격은 통했지만 디그',reason:e.outcome==='block'?e.walls?`상대 ${e.walls}명 블로킹에 차단됐습니다.`:'완성된 벽은 없었지만 블로킹 손끝에 걸렸습니다.':'작전 수행과 실제 득점은 별도로 결정됩니다.',tone:e.outcome==='dig'?'neutral':'bad'};
}
function verdict(events,us){const result=verdictCore(events,us),a=events.filter(e=>e.kind==='attack').at(-1),d=events.filter(e=>e.kind==='defense').at(-1);
 result.attackSummary=!a?'공격: 기회 없음':!a.executed?'공격: '+(a.adapted?'연결 불안':'호흡 실패')+' → 작전 변경':'공격: '+(a.exploited?'빈틈 공략':a.quality<55?'높은 연결 · '+a.walls+'인벽':a.walls>=2?a.walls+'인벽과 승부':'약속한 공격')+' → '+({kill:'득점',block:'차단',error:'범실',dig:'상대 디그'}[a.outcome]||'연결');
 result.defenseSummary=!d?'수비: 기회 없음':'수비: '+(d.outcome==='block'?'방향 적중 → 차단 득점':d.outcome==='error'?'상대 범실':d.correct?'방향 적중 → '+(d.outcome==='kill'?'차단 실패':'디그 연결'):(laneNames[d.lane]||'기본')+' 블록 → 상대 '+laneNames[d.enemy]);return result;
}
function playerStatus(s,id){const p=s.players.find(p=>p.id===id),team=s.tacticalPower?.active?.remaining>0?s.tacticalPower.active:null,call=s.coachEffect?.remaining>0&&(!s.coachEffect.targetId||s.coachEffect.targetId===id)?s.coachEffect:null;if(!p||(!team&&!call))return null;const before=effective({...s,coachEffect:null,tacticalPower:s.tacticalPower?{...s.tacticalPower,active:null}:null},p),after=effective(s,p),keys=[...new Set([...Object.keys(team?.mods||{}),...Object.keys(call?.mods||{})])],changes=keys.map(key=>({key,delta:Math.round(after[key]-before[key])})).filter(x=>x.delta);return {team:!!team&&!call,bad:!!call?.bad,label:call?(call.bad?'위축':call.skill==='focus'?'집중':call.skill==='cheer'?'자신감':'각성')+(team?' · 원팀':''):'원팀 각성',remaining:call?.remaining||team.remaining,changes}}

// Commit at the setter's touch: past tendencies inform a guess, never a pre-built wall.
// The blocker opposite the hitter is the anchor, regardless of the team's read.
// The call influences helpers' first read and closing time, never basic defense.
function blockAssignments(front,focusX,attackX,netY,participants=2){
 const anchor=[...front].sort((a,b)=>Math.abs(a.x-attackX)-Math.abs(b.x-attackX))[0];if(!anchor)return [];
 const helpers=front.filter(p=>p.slot!==anchor.slot).sort((a,b)=>Math.abs(a.x-focusX)-Math.abs(b.x-focusX)).slice(0,Math.max(0,participants-1)),wrongRead=Math.abs(focusX-attackX)>.2;
 return [{slot:anchor.slot,target:{x:attackX,y:netY},local:true,readDelay:0},...helpers.map((p,i)=>({slot:p.slot,target:{x:clamp(attackX+(p.x>=attackX?1:-1)*.085*(i+1),.07,.93),y:netY},local:false,readDelay:wrongRead?180:0}))];
}
function blockMotion(from,to,flight,reaction=0){const travel=Math.hypot((from.x-to.x)*9,(from.y-to.y)*18)/5.5*1000,jumpAt=Math.max(flight-210,reaction+travel-165),f=(flight-jumpAt)/520,progress=clamp((flight-reaction)/Math.max(1,travel),0,1);return {travel,jumpAt,contact:{x:from.x+(to.x-from.x)*progress,y:from.y+(to.y-from.y)*progress},ready:f>=0&&f<=1?.35+.65*Math.sin(f*Math.PI):.12}}
function blockContest(s,t,roll=Math.random()){
 const actual=attackLane(t),read=s.opponentPlan||scout(s),weights={left:1,middle:1,right:1};weights[actual]+=.8;
 if(s.opponentGuard&&read.confidence<.45)weights[s.opponentGuard.lane]+=1.25;
 weights[read.lane]+=read.confidence*(read.trap?4.5:2.4);
 const focus=s.club?.career?.live?.bench95;
 if(focus?.left>0&&focus.set===s.setNo)weights[focus.lane]+=6;
 const total=Object.values(weights).reduce((a,b)=>a+b,0);let r=roll*total,chosen='right';for(const lane of ['left','middle','right']){r-=weights[lane];if(r<=0){chosen=lane;break}}
 // A committed helper cannot close the opposite wing in time. The local still jumps.
 const stranded=read.trap&&chosen===read.lane&&actual!==chosen;
 return {stranded,lane:chosen,x:{left:.16,middle:.48,right:.84}[chosen],correct:chosen===actual,predicted:chosen===read.lane&&read.confidence>=.6};
}
function availableHitter(s,t,q){
 const meta=tactics.find(x=>x.id===t);
 return meta&&q>=threshold94(s,meta)?hitter(s,t):null;
}
// Only the immediately preceding, correctly called dig opens a transition.
function counterWindow(s){
 const d=s.rallyEvidence?.at(-1);
 return !!(d?.kind==='defense'&&d.order&&d.followed&&d.correct&&d.walls>0&&d.outcome==='dig');
}
function counterRoute(t){return ['quick','pipe','backA','slide'].includes(t)}
function counterOdds(s,odds,t,input){
 if(!odds||!counterWindow(s)||!counterRoute(t)||!input.manual||!input.commanded||!input.directive?.followed||input.directive.order!==t)return odds;
 // Take probability only from the opposing dig, keeping block and error risk.
 const gain=Math.max(0,Math.min(.125,odds.dig-.04,.85-odds.kill));
 return {...odds,kill:odds.kill+gain,dig:odds.dig-gain,counter:true};
}
// Only use information available before the setter receives the ball.
function routes100(s,q){
 const read=s.opponentPlan||scout(s),guard=s.opponentGuard||guardShape(s,read);
 const counter=counterWindow(s),history=s.attackHistory||{};
 const counts=root.PatternBook?.blocks(s)?.counts||{};
 const pool=[];
 for(const {id:t} of tactics){
  const h=availableHitter(s,t,q);if(!h)continue;
  const lane=attackLane(t),wing=t==='left'||t==='right',touch=soft(t),fast=counterRoute(t);
  const watch=guard.lane===lane&&guard.strength>=.45;
  const danger=matchup(s,t).danger;
  const free=touch?(t==='tip'?read.pattern==='deep':read.pattern==='short'):
   (read.confidence>=.45&&read.front.every(x=>Math.abs(target(t).x-x)>.135));
  const rear=guard.rear||[],p=landing(s,t);
  const space=touch&&rear.length&&rear.every(d=>Math.hypot((d.x-p.x)*9,(d.y-p.y)*18)>2.8);
  const fit={quick:2.8,backA:2.75,slide:2.7,pipe:2.1,tip:2.15,push:2.1,left:2.4,right:2.4}[t];
  const gap=touch&&rear.length&&rear.every(d=>Math.hypot((d.x-p.x)*9,(d.y-p.y)*18)>2.05);
  const weight=fit+(gap?1.55:0)+(h.p.attack-60)*.025+(counter&&fast?3:0)+(free?3:0)+(space?1.7:0)
    -(danger?4:0)-(watch&&!touch?1.6:0)-Math.min(3,(history[t]||0)*2.4)
    -Math.min(1.8,(counts[lane]||0)*.14)+(wing&&q<55?2:0);
  const reason=danger?'집중 수비':counter&&fast?'역습 기회':touch?(t==='tip'?(gap||free?'앞 공간':'짧게 떨구기'):(gap||free?'뒤 공간':'깊게 밀기')):free&&wing?'블록 틈새':
   ({quick:'중앙 돌파',backA:'세터 뒤 속공',slide:'이동 공격',pipe:'후위 강타',left:'왼쪽 오픈',right:'오른쪽 오픈'})[t];
  pool.push({t,lane,wing,touch,fast,weight,reason,power:h.p.attack})
 }
 const chosen=[];
 function pick(candidates){
  const score=a=>a.weight-(chosen.some(b=>b.lane===a.lane)?1.5:0);
  const item=candidates.filter(a=>!chosen.includes(a)).sort((a,b)=>score(b)-score(a))[0];
  if(item)chosen.push(item)
 }
 // Keep the strongest available wing as an option even when well marked.
 const wings=pool.filter(a=>a.wing);
 pick(wings.filter(a=>a.power===Math.max(...wings.map(b=>b.power))));
 if(counter||q>=64)pick(pool.filter(a=>a.fast));
 if(!chosen.some(a=>a.touch)&&read.pattern!=='balanced')pick(pool.filter(a=>a.touch));
 while(chosen.length<Math.min(3,pool.length))pick(pool);
 const order=['left','tip','quick','pipe','backA','slide','push','right'];
 return chosen.sort((a,b)=>order.indexOf(a.t)-order.indexOf(b.t)).map(({t,reason})=>[t,reason])
}
function attackWeights(s,q){return tactics.filter(t=>availableHitter(s,t.id,q)).map(t=>{const h=effective(s,hitter(s,t.id).p);return {t:t.id,weight:(h.attack/100)*(matchup(s,t.id).danger?.38:1)*(t.id==='quick'&&q>=80?1.2:1)}})}
function weightedChoice(choices,roll){let r=clamp(roll,0,1-Number.EPSILON)*choices.reduce((n,c)=>n+c.weight,0);for(const c of choices){r-=c.weight;if(r<=0)return c.t}return choices.at(-1)?.t}
function autoAttack(s,q=75,roll=Math.random()){return weightedChoice(attackWeights(s,q),roll)||safeTactic(s,q)}
// A directive biases a choice. Execution and point outcome get independent rolls.
function attackDecision(s,order,q=75,roll=Math.random()){
 const choices=attackWeights(s,q),requested=choices.find(c=>c.t===order),setter=s.players.find(p=>s.emergencySetterId?p.id===s.emergencySetterId:s.lineup.includes(p.id)&&p.pos==='S'),h=order&&hitter(s,order),actorIds=[setter?.id].filter(Boolean);
 if(!requested)return {order:order||null,feasible:!order,tactic:autoAttack(s,q,roll),followed:false,probability:0,actorIds};
 const p=effective(s,setter||h.p),baseline=requested.weight/choices.reduce((n,c)=>n+c.weight,0),spiker=effective(s,h.p),skill=.30*p.set+.22*p.bond+.18*spiker.attack+.18*spiker.bond+.12*spiker.mental,
 difficulty=({quick:.061,pipe:.056,backA:.083,slide:.092,tip:.025,push:.026})[order]||0,
 late=Math.max(...s.score)>=(s.targetPoints||5)-1,
 link=rank94(s,setter,'bond')+rank94(s,h.p,'bond'),
 focus=late?rank94(s,h.p,'mental'):0,
 support=.886+(skill-65)*.0046+(q-85)*.0012-difficulty+link*.009+focus*.016+
 ((s.coachTrust??60)-60)*.0011+((s.teamMorale??50)-50)*.0006-(matchup(s,order).danger?.064:0),
 probability=clamp(support+(baseline-.125)*.07,.44,difficulty>=.05?.935:.976),followed=roll<probability;
 return {order,feasible:true,tactic:followed?order:weightedChoice(choices.filter(c=>c.t!==order),(roll-probability)/(1-probability))||order,followed,probability,actorIds};
}
function blockDecision(s,order,auto,roll=Math.random()){
 const actorIds=[1,2,3].map(i=>player(s,i).id);if(!order)return {order:null,feasible:true,lane:auto,followed:false,probability:0,actorIds};
 const ps=[1,2,3].map(i=>livePlayer(s,i)),skill=ps.reduce((n,p)=>n+p.bond*.65+p.mental*.35,0)/3,support=clamp(.39+skill*.005+((s.coachTrust??60)-60)*.002,.35,.82),probability=Math.min(.93,support+(1-support)*(order===auto?.6:.2)),followed=roll<probability,others=['left','middle','right'].filter(t=>t!==order).map(t=>({t,weight:t===auto?3:1}));
 return {order,feasible:true,lane:followed?order:weightedChoice(others,(roll-probability)/(1-probability)),followed,probability,actorIds};
}
function settleMorale(s,us,events=[]){
 // Only the deciding touch gets credit; an earlier order cannot claim a later point.
 const e=events.at(-1),directed=!!e?.order&&e.feasible!==false,followed=directed&&e.followed===true;
 const kind=!directed?'autonomous':followed?'followed':'deviated',table={autonomous:us?[1,1,0]:[-1,-1,0],followed:us?[4,6,3]:[-1,-2,0],deviated:us?[2,3,1]:[-4,-7,-3]},[team,individual,trust]=table[kind],before=s.teamMorale??50;
 s.teamMorale=clamp(before+team,0,100);s.coachTrust=clamp((s.coachTrust??60)+trust,10,95);s.playerMorale??={};const actorIds=[...new Set(e?.actorIds||[])];for(const id of actorIds)s.playerMorale[id]=clamp((s.playerMorale[id]??50)+individual,0,100);
 return {kind,us,delta:s.teamMorale-before,individual,trust,actorIds};
}
function autoBlock(s,enemyLane,roll=Math.random()){
 const awareness=[1,2,3].reduce((n,i)=>{const p=livePlayer(s,i);return n+p.mental*.5+p.block*.3+p.bond*.2},0)/3,read=clamp(.25+awareness*.005,.4,.78);if(roll<read)return enemyLane;const others=['left','middle','right'].filter(l=>l!==enemyLane);return others[roll<(1+read)/2?0:1];
}
function execution(s,t,q=85,roll=Math.random()){
 const h=hitter(s,t),setter=effective(s,s.players.find(p=>s.emergencySetterId?p.id===s.emergencySetterId:s.lineup.includes(p.id)&&p.pos==='S')),p=h?(roster?roster.attack(effective(s,h.p),t):effective(s,h.p)):null,meta=tactics.find(x=>x.id===t);
 if(!p||!meta||q<threshold94(s,meta))return {probability:0,succeeded:false,adapted:true,tactic:safeTactic(s,q),delay:190};
 const skill=(setter?.set||40)*.25+p.attack*.25+p.mental*.25+p.bond*.25,difficulty={quick:.10,backA:.15,slide:.18,pipe:.10,tip:.07,push:.08}[t]||0;
 const probability=clamp(.93+(skill-65)*.0036+(q-85)*.0017-difficulty*.66,.42,.988),succeeded=roll<probability;
 const outs=['left','right'].filter(k=>availableHitter(s,k,q));
 const rescue=outs.length?outs[Math.min(outs.length-1,Math.floor(Math.max(0,roll-probability)/(1-probability)*outs.length))]:safeTactic(s,q);
 return {probability,succeeded,adapted:false,tactic:succeeded?t:rescue,delay:Math.round(Math.max(0,100-skill)*(succeeded?2:5)+(!succeeded?140:0))};
}
function blockExecution(s,roll=Math.random()){
 const ps=[1,2,3].map(i=>livePlayer(s,i)),skill=ps.reduce((n,p)=>n+p.block*.5+p.mental*.25+p.bond*.25,0)/3,probability=clamp(.22+skill*.008,.3,.96),succeeded=roll<probability;
 return {probability,succeeded,delay:Math.round(Math.max(0,100-skill)*4+(succeeded?0:270)),participants:succeeded?2:1};
}
function coverChance(s,id,distance=0){const raw=s.players.find(p=>p.id===id);if(!raw)return .08;const p=effective(s,raw),skill=p.receive*.55+p.mental*.25+p.bond*.20,pace=exertion?exertion.state(raw).pace:1;return clamp(.08+skill*.0058-Math.max(0,distance)/pace*.065,.08,.82);}
function chance(s,t,q){return odds(s,t,q)?.kill??null}
function resolve(odds,roll=Math.random()){if(!odds)throw new Error('Unavailable attack');const r=clamp(roll,0,1-Number.EPSILON);if(r<odds.kill)return 'kill';if(r<odds.kill+odds.block)return 'block';if(r<odds.kill+odds.block+odds.error)return 'error';return 'dig'}
function lanes(s,q,scheme='standard'){
const valid=t=>chance(s,t,q)!==null;
const first=ts=>ts.find(valid);
const middle=first(scheme==='touch'?['tip','quick','pipe']:scheme==='back'?['pipe','quick','backA']:scheme==='trick'?['backA','quick','pipe']:['quick','pipe','backA']);
const fallback=safeTactic(s,q);
return [{id:'left',title:'왼쪽',key:'1',tactic:first(['left','right'])||fallback},{id:'middle',title:'중앙',key:'2',tactic:middle||fallback,safe:!middle},{id:'right',title:'오른쪽',key:'3',tactic:first(scheme==='touch'?['push','right','left']:scheme==='trick'?['slide','right','left']:['right','left'])||fallback}].map(o=>({...o,title:o.safe?'살리기':o.title,detail:o.safe?'높게 연결':tactics.find(t=>t.id===o.tactic).name}));
}
function award(s,us){const active=courtPlayers(s);s.coachCharge=clamp((s.coachCharge??100)+25,0,100);if(s.coachEffect&&--s.coachEffect.remaining<=0)s.coachEffect=null;s.score[us?0:1]++;s.momentum=clamp(s.momentum+(us?1:-1),-8,8);if(s.serve!==us&&us){s.lineup.push(s.lineup.shift());s.rotation=(s.rotation+1)%6;}s.serve=us;const limit=s.targetPoints||5;if(Math.max(...s.score)>=limit&&Math.abs(s.score[0]-s.score[1])>=2){s.setScores.push([...s.score]);s.sets[us?0:1]++;if(s.sets.some(x=>x>=3)){s.finished=true;s.started=false;s.coachEffect=null;if(s.tacticalPower)s.tacticalPower.active=null;s.matches++;s[us?'wins':'losses']++;s.tp+=4;if(!s.club)s.players.forEach(p=>p.stamina=100);return 'match';}s.setNo++;s.score=[0,0];s.serve=s.setNo%2===1;s.timeouts=2;s.subs=0;s.attackHistory={};s.players.forEach(p=>p.stamina=clamp(p.stamina+10,25,100));return 'set';}return 'point';}
function train(s,id,kind){if(s.tp<1||s.started)return false;const p=s.players.find(x=>x.id===id);const groups={attack:['attack'],serve:['serve'],receive:['receive'],block:['block'],set:['set'],bond:['bond','mental']};const keys=groups[kind];if(!p||!keys||keys.every(k=>p[k]>=95))return false;keys.forEach(k=>p[k]=clamp(p[k]+1,0,95));s.tp--;return true;}
root.Engine={routes100,style95,styles95,tempo95,rank94,threshold94,rallyCall,freeBall,rallyRoute,counterWindow,counterRoute,counterOdds,availableHitter,guardShape,commandState,commandAdjust,serveTarget,serveZones,substitute,courtPlayers,coverChance,blockAssignments,attackDecision,blockDecision,settleMorale,blockMotion,playerStatus,blockContest,autoAttack,autoBlock,attackLane,observe,scout,matchup,opponentChoice,verdict,execution,blockExecution,defenseOdds,effective,livePlayer,activateCoach,coachSkills,fresh,player,hitter,chance,award,train,tactics,clamp,target,channel,safeTactic,coverage,lanes,soft,landing,blockInfo,groundCover,odds,resolve};if(typeof module!=='undefined')module.exports=root.Engine;
})(typeof window!=='undefined'?window:globalThis);
