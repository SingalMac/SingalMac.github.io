(function(root){
'use strict';
const cups=['전국고교선수권','전국 초청전','왕중왕전'];
const roles={OH:['attack','윙 스파이커','결정구'],OP:['attack','강타','승부사'],S:['set','정밀 토스','클러치 토스'],MB:['block','철벽','끝장 블록'],L:['receive','수비 범위','슈퍼 세이브']};
function init(s){
 return s.club.career??={level:0,season:1,rounds:[],titles:[0,0,0],records:{},history:[],rivals:{},serial:s.matches};
}
function stage(c){if(c.founding&&!c.founding.founded)return '지역 예선 '+(c.founding.games.length+1)+'차전';return c.rounds.length<3?'본선 '+(c.rounds.length+1)+'차전':c.rounds.filter(r=>r.win).length>=2?'결승':'순위전'}
const titles={attack:'코트의 해결사',block:'블로킹 마스터',receive:'수비의 심장',serve:'서브 에이스',set:'코트의 설계자',mental:'강심장',bond:'연결의 달인'};
function paths(p){
 return Object.entries(titles).map(([key,name])=>{
 const gain=Math.max(0,p[key]-(p.startSkills?.[key]??p[key]));
 const rank=gain>=18||p[key]>=95?3:gain>=12||p[key]>=90?2:gain>=6||p[key]>=80?1:0;
 return {key,name,gain,rank,bonus:[0,4,6,9][rank],clutch:rank>=2?5:0,next:rank===3?0:Math.min([80,90,95][rank]-p[key],[6,12,18][rank]-gain)};
 }).sort((a,b)=>b.rank-a.rank||b.gain-a.gain||bBase(b)-bBase(a));
 function bBase(a){return p[a.key]}
}
function trait(p){return paths(p)[0]}
function boost(s,p){
 const raw=s.players.find(x=>x.id===p.id);if(!raw)return p;
 const out={...p},late=Math.max(...s.score)>=(s.targetPoints||5)-1;
 for(const a of paths(raw).slice(0,2))out[a.key]=Math.min(110,out[a.key]+a.bonus+(late?a.clutch:0));
 return out;
}
// Keep scouting tied to each opponent; a new match can disprove the old report.
const evolutions=['높은 벽','서브 압박','후위 수비','빠른 전환'];
function rivalPlan(c,id){
 const tier=Math.min(4,Math.max(0,c.season-1));
 const style=(id+(c.season-1)*(id%2?3:1))%4;
 const last=c.rivals[id]||{};
 return {style,tier,name:evolutions[style],watch:last.watch,avoid:last.avoid};
}
function frequent(counts){
 const best=Object.entries(counts||{}).sort((a,b)=>b[1]-a[1])[0];
 return best&&best[1]>=3&&best[1]>=Object.values(counts).reduce((a,b)=>a+b,0)*.45?best[0]:null;
}
function draw102(season){
 const final=4+season%4;
 const field=[4,5,6,7].filter(id=>id!==final);
 const offset=season%3;
 return [...field.slice(offset),...field.slice(0,offset),final]
}
function opponentId(s,ahead=0){
 const c=s.club?.career;
 if(!ahead&&c?.live)return c.live.opp;
 if(!c?.founding?.founded)return (s.matches+ahead)%4;
 const pos=c.rounds.length+ahead;
 if(pos>=4)return draw102(c.season+Math.floor(pos/4))[pos%4];
 const field=c.field102||[0,1,2].map(j=>4+(j+c.season-1)%3).concat(7);
 return field[pos];
}
const tests94=[
 ['공격의 폭','한 경기에서 세 가지 공격으로 득점',3],
 ['벽을 읽다','지시한 방향에서 블로킹 득점 2개',2],
 ['다시 일어나','디그 후 같은 랠리에서 공격 득점 3개',3],
 ['서브로 흔들기','우리 서브 때 연속 두 점',2]
];
function mission(c){
 const index=(c.season-1)%tests94.length,[name,task,need]=tests94[index];
 return {index,name,task,need,best:Math.max(0,...c.rounds.map(x=>x.test94||0))};
}
// Once a set, the opposing coach commits to a scoring lane for two full points.
function bench95(s,m,d){
 const set=s.setNo,hit=d.won&&m.touch94?.kind==='attack'&&m.touch94.tactic;
 const lane=hit?root.Engine.attackLane(hit):null;
 const b=m.bench95?.set===set?m.bench95:(m.bench95={set,used:false,left:0,run:0,history:[]});
 b.fresh=false;b.turned=false;
 if(b.left>0){
  const last=d.events?.at(-1);
  if(lane&&lane!==b.lane&&last?.followed&&last.executed&&last.order===hit){
   b.turned=true;
   m.turns95=(m.turns95||0)+1;
   m.turn95={set,score:[s.score[0]+1,s.score[1]],from:b.lane,to:lane,name:s.players.find(p=>p.id===m.touch94.id)?.name};
  }
  b.left--;
 }
 b.run=d.won?b.run+1:0;
 b.history=[...b.history,lane].slice(-3);
 const end=d.won&&s.score[0]+1>=(s.targetPoints||5)&&s.score[0]+1-s.score[1]>=2;
 if(b.used||!lane||end||!(b.run>=3||b.history.filter(x=>x===lane).length>=2))return;
 Object.assign(b,{used:true,left:2,lane,fresh:true});
}
function remember94(s,m,d){
 if(m.practice)return;
 const e=d.events?.at(-1),won=d.won,point=m.touch94;
 const hit=won&&point?.kind==='attack',wall=won&&e?.kind==='defense'&&e.outcome==='block'&&e.correct&&e.followed&&e.order;
 bench95(s,m,d);
 const stats=m.totals94??={routes:[],wall:0,dig:0,run:0,best:0};
 if(hit&&!stats.routes.includes(point.tactic))stats.routes.push(point.tactic);
 if(wall)stats.wall++;
 if(hit&&m.dig94)stats.dig++;
 stats.run=s.serve&&won?stats.run+1:0;stats.best=Math.max(stats.best,stats.run);
 const name=s.players.find(p=>p.id===point?.id)?.name;
 const prior=s.club.career.last?.miss94;
 const late=Math.max(...s.score)>=(s.targetPoints||5)-1;
 if(!won&&s.mistake&&late){
  const p=s.players.find(p=>p.id===s.mistake);
  if(p)m.miss94={id:p.id,name:p.name,set:s.setNo,score:s.score.join(' 대 ')};
 }
 if(name&&won&&prior?.id===point.id&&prior.name===name&&!m.answer94){
  const action={attack:'공격을 꽂았다',block:'상대 공격을 막았다',serve:'서브로 점수를 냈다'}[point.kind];
  const line={block:'“이번엔 손 안 뺐어요.”',serve:'“이번에도 같은 데로 넣었어요.”',attack:'“다음 공도 줘.”'}[point.kind];
  m.answer94=prior.name+'의 지난 경기 '+prior.set+'세트, '+prior.score+'에서 나온 범실. 이번엔 '+s.setNo+'세트에 '+action+'. '+line+' 벤치에서 먼저 일어난 건 감독이었다.';
 }
 m.touch94=null;m.dig94=false;
}
function begin(s,practice=false){const c=init(s);const id=practice?s.matches%4:opponentId(s);c.live={plan:practice?null:rivalPlan(c,id),players:{},reads:0,practice,opp:id,round:practice?'연습경기':stage(c)}}
const empty=()=>({kills:0,aces:0,blocks:0,digs:0,passes:0,assists:0,games:0,mvp:0});
function record(s,event,d){
 const live=s.club?.career?.live;if(!live)return;
 if(event==='dig'&&d.success)live.dig94=true;
 if(event==='attack'&&d.outcome==='kill'||event==='block'&&d.outcome==='block'||event==='serve'&&d.ace)
  live.touch94={kind:event,id:d.playerId,tactic:d.tactic};
 if(event==='point')remember94(s,live,d);
 const row=id=>live.players[id]??=empty();
 if(event==='attack'&&d.tactic){
  const lanes=live.lanes??={},k=d.tactic==='tip'?'short':d.tactic==='push'?'deep':root.Engine.attackLane(d.tactic);
  lanes[k]=(lanes[k]||0)+1;
 }
 if(event==='point'){
  const calls=live.calls??={};
  for(const e of d.events||[])if(e.kind==='defense'&&e.order)calls[e.order]=(calls[e.order]||0)+1;

  const a=d.events?.at(-1);if(d.won&&a?.order&&a.followed&&((a.kind==='attack'&&a.outcome==='kill'&&a.executed)||(a.kind==='defense'&&a.outcome==='block'&&a.correct)))live.reads++;
 }
 if(!d.playerId)return;
 const p=row(d.playerId);
 if(event==='attack'){p.attempts=(p.attempts||0)+1;if(d.outcome==='kill')p.trackedKills=(p.trackedKills||0)+1}
 if(event==='attack'&&d.outcome==='kill'){p.kills++;if(d.setterId&&d.setterId!==d.playerId)row(d.setterId).assists++}
 if(event==='block'&&d.outcome==='block')p.blocks++;
 if(event==='serve'&&d.ace)p.aces++;
 if(event==='dig'&&d.success)p.digs++;
 if(event==='receive'&&d.quality>=70&&!d.error)p.passes++;
}
const milestones=[6,18,36,60,100];
function ranks(c){
 const level=k=>milestones.filter(n=>(c.squad?.[k]||0)>=n).length;
 return {finish:level('finish'),link:level('link'),wall:level('wall')};
}
// A pennant belongs to a national season. Use only completed official matches.
const goals=[
 {name:'삼각 편대',tip:'공격 득점 3명 이상',unit:'명',need:3},
 {name:'철벽 전위',tip:'블로킹 득점 2개 이상',unit:'개',need:2},
 {name:'끝까지 추격',tip:'팀 디그 6개 이상',unit:'개',need:6}
];
function teamGoal(c){
 const key=goals[c.goal90]?c.goal90:(c.season-1)%goals.length;
 const list=c.rounds.map((x,i)=>{
  if(x.mark90!=null)return x.mark90;
  const old=c.history?.find(r=>r.season===c.season&&r.opp===x.opp&&r.round==='본선 '+(i+1)+'차전');
  return old?.box?goalValue(key,old.box):null;
 });
 return {...goals[key],key,list,count:list.filter(n=>n!==null&&n>=goals[key].need).length};
}
function chooseGoal(c,key){
 if(c.live||c.rounds.length||!goals[key]||!Number.isInteger(key)||c.founding&&!c.founding.founded)return false;
 c.goal90=key;return true;
}
function goalValue(key,box){
 const rows=Object.values(box);
 return key===0?rows.filter(p=>p.kills>0).length:rows.reduce((n,p)=>n+(p[key===1?'blocks':'digs']||0),0);
}
function finish(s){
 const c=init(s);if(!c.live||c.serial>=s.matches)return;
 const m=c.live;c.serial=s.matches;c.live=null;
 const win=s.sets[0]>s.sets[1],level=c.level,title=win&&m.round==='결승',last=c.rivals[m.opp],rating=p=>3*(p.kills+p.aces+p.blocks)+2*p.digs+p.passes+1.5*p.assists;
 const best=Object.keys(m.players).sort((a,b)=>rating(m.players[b])-rating(m.players[a]))[0];
 const mvp=best&&rating(m.players[best])>0?Number(best):null;
 for(const id of new Set([...(s.club.matchParticipants||[]),...s.lineup,...Object.keys(m.players).map(Number)])){
  const r=c.records[id]??=empty(),p=m.players[id]??empty();r.games++;for(const k of Object.keys(p))r[k]=(r[k]||0)+p[k];if(id===mvp)r.mvp++;
 }
 const result={round:m.round,season:c.season,level,win,opp:m.opp,sets:s.sets.slice(),reads:m.reads,mvp,stats:m.players[mvp],title,revenge:win&&last?.win===false};
 result.turn95=m.turn95;result.turns95=m.turns95||0;
 const history=c.history||[];
 const final=history.find(x=>x.round==='결승'&&x.opp===m.opp);
 result.rematch95=!!(m.round==='결승'&&final&&!final.win&&final.season!==c.season);
 result.reverse95=!!(win&&s.setScores?.length===5&&s.setScores.slice(0,2).every(x=>x[0]<x[1]));
 result.seniors95=s.players.filter(p=>p.grade===3).map(p=>p.name);
 result.miss94=m.miss94;result.answer94=m.answer94;
 result.box=JSON.parse(JSON.stringify(m.players));
 result.roster=s.players.map(({id,name,no,pos})=>({id,name,no,pos}));
 result.participants=Array.from(new Set([...(s.club.matchParticipants||[]),...s.lineup,...Object.keys(m.players).map(Number)]));
 c.last=result;
 if(!m.practice&&win&&s.wins===100)result.century95=true;
 if(!m.practice)c.rivals[m.opp]={win,sets:result.sets,wins:(last?.wins||0)+Number(win),losses:(last?.losses||0)+Number(!win),watch:frequent(m.lanes),avoid:frequent(m.calls)};
 c.history=[result,...c.history].slice(0,24);
 if(m.practice)return result;
 const gain={finish:0,link:0,wall:0},prior=ranks(c);
 for(const p of Object.values(m.players)){
  gain.finish+=p.kills+p.aces;gain.link+=p.passes+p.assists;gain.wall+=p.blocks+p.digs;
 }
 c.squad??={};
 for(const k of Object.keys(gain))c.squad[k]=(c.squad[k]||0)+gain[k];
 result.squad={prior,gain};
 if(c.founding&&root.Founding.record(s,result))return result;
 // A senior and an underclassman each put a point on the board in a win.
 const scorers=s.players.filter(p=>{
  const row=m.players[p.id];
  return row&&row.kills+row.aces+row.blocks>0
 });
 const seniors=scorers.filter(p=>p.grade===3),juniors=scorers.filter(p=>p.grade<3);
 const relay=win&&seniors.length>0&&juniors.length>0;
 const before=c.rounds.filter(x=>x.relay102).length;
 result.relay102={made:relay,count:before+Number(relay),earned:relay&&before===1,
  pair:relay?[seniors[0].name,juniors[0].name]:[]};
 const g=teamGoal(c),mark90=goalValue(g.key,result.box);
 const challenge=mission(c),stats=m.totals94;
 const value=stats?[stats.routes.filter(Boolean).length,stats.wall,stats.dig,stats.best][challenge.index]:0;
 result.test94={...challenge,value,earned:challenge.best<challenge.need&&value>=challenge.need};
 c.rounds.push({relay102:relay,turns95:result.turns95,test94:value,win,opp:m.opp,sets:result.sets,reads:m.reads,gain,mark90});
 result.goal90={key:g.key,value:mark90,count:teamGoal(c).count};
 const record=c.record??={won:0,lost:0,streak:0,best:0,aces:0,blocks:0,digs:0,kills:0};
 record[win?'won':'lost']++;record.streak=win?record.streak+1:0;record.best=Math.max(record.best,record.streak);
 for(const p of Object.values(m.players))for(const k of ['aces','blocks','digs','kills'])record[k]+=p[k];
 if(title){c.titles[level]++;c.level=Math.min(2,level+1)}
 if(c.rounds.length===4){
  const season={season:c.season,level,title,rounds:c.rounds,wins:c.rounds.filter(r=>r.win).length,reads:c.rounds.reduce((n,r)=>n+(r.reads||0),0)};
  const best=c.legacy95??={};
  if(!c.seasons?.at(-1)?.streak95&&c.seasons?.at(-1)?.title){
   let chain=0;
   for(const y of c.seasons){chain=y.title?chain+1:0;best.streak=Math.max(best.streak||0,chain)}
   c.seasons.at(-1).streak95=chain;
  }
  const total=k=>c.rounds.reduce((sum,x)=>sum+(x.gain?.[k]||0),0);
  const turns=c.rounds.reduce((sum,x)=>sum+(x.turns95||0),0);
  const streak=title?1+(c.seasons?.at(-1)?.streak95??(c.seasons?.at(-1)?.title?1:0)):0;
  season.streak95=streak;
  season.relay102={count:result.relay102.count,names:s.players.filter(p=>p.grade===3).map(p=>p.name)};
  const marks={streak,perfect:title&&season.wins===4?1:0,wall:title?total('wall'):0,turns,revive:title&&result.reverse95?1:0};
  result.badges95=[];
  for(const [key,goal,label] of goals95){
   if(key==='wins')continue;
   if((best[key]||0)<goal&&marks[key]>=goal)result.badges95.push(label);
   best[key]=Math.max(best[key]||0,marks[key]);
  }
  season.badges95=result.badges95;
  season.goal90=result.goal90;
  const challengeEnd=mission(c);
  if(challengeEnd.best>=challengeEnd.need)season.medal94=challengeEnd.name;
  delete c.goal90;
  (c.seasons??=[]).push(season);
  result.seasonEnd={wins:season.wins,reads:season.reads};
  c.rounds=[];c.season++;
  c.field102=draw102(c.season)}
 return result;
}
function summary(p){return '공격 득점 '+p.kills+' · 블록 '+p.blocks+' · 에이스 '+p.aces+' · 디그 '+p.digs+' · 도움 '+p.assists+' · 양호 리시브 '+p.passes}
const goals95=[['perfect',1,'본선부터 전승 우승'],['streak',3,'전국대회 3연패'],['wall',60,'블록·디그 60개로 우승'],['turns',4,'한 시즌 역공 지시 4회 성공'],['revive',1,'결승 리버스 스윕'],['wins',100,'감독 통산 100승']];
function progress95(s){
 const c=s.club.career,best={...c.legacy95,wins:s.wins||0};
 let run=0;
 for(const a of c.seasons||[]){
  run=a.title?run+1:0;best.streak=Math.max(best.streak||0,run);
  if(a.title&&a.wins===4)best.perfect=1;
  if(a.title)best.wall=Math.max(best.wall||0,(a.rounds||[]).reduce((n,x)=>n+(x.gain?.wall||0),0));
 }
 best.turns=Math.max(best.turns||0,c.rounds.reduce((n,x)=>n+(x.turns95||0),0));
 return goals95.map(([key,goal,label])=>({key,label,goal,value:best[key]||0,done:best[key]>=goal}));
}
const api={progress95,mission,goals,chooseGoal,teamGoal,opponentId,paths,rivalPlan,milestones,ranks,init,stage,trait,boost,begin,record,finish,cups,summary};
root.Career=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
