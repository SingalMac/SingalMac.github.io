(function(root){
'use strict';
const SET=typeof module!=='undefined'?require('./card-set.js'):root.CardSet;
const C={
contact:{name:'컨택',icon:'⚾',cost:0,side:0,tag:'출루',desc:'직구·깊은 외야에 안타. 변화구에는 땅볼.'},
wait:{name:'볼 고르기',icon:'👀',cost:0,side:0,tag:'출루',desc:'유인구·변화구를 참아 볼넷. 직구에는 삼진.'},
power:{name:'풀스윙',icon:'💥',cost:2,side:0,tag:'장타',desc:'직구에 홈런! 유인구는 삼진, 깊은 외야는 뜬공.'},
push:{name:'밀어치기',icon:'🌠',cost:1,side:0,tag:'돌파',desc:'전진 수비를 넘겨 2루타. 직구·변화구에는 안타.'},
bunt:{name:'희생번트',icon:'🤏',cost:1,side:0,tag:'진루',desc:'아웃 하나로 주자를 한 루씩. 전진 수비에는 병살.'},
steal:{name:'도루',icon:'💨',cost:1,side:0,tag:'주루',desc:'타석을 쓰지 않고 한 루 전진. 견제에는 도루 실패.'},
clutch:{name:'적시타',icon:'🎯',cost:1,side:0,tag:'득점',desc:'득점권에서 안타. 유인구·승부구에는 삼진.'},
sf:{name:'희생플라이',icon:'🕊️',cost:1,side:0,tag:'득점',desc:'3루 주자를 불러들이고 1아웃. 유인구에는 삼진.'},
fast:{name:'직구 승부',icon:'⚾',cost:0,side:1,tag:'정면',desc:'볼 고르기를 삼진으로. 컨택에는 안타, 풀스윙엔 홈런.'},
breaking:{name:'변화구',icon:'🌀',cost:1,side:1,tag:'땅볼',desc:'컨택을 땅볼로. 풀스윙에는 2루타, 기다리면 볼넷.'},
bait:{name:'유인구',icon:'🪝',cost:1,side:1,tag:'헛스윙',desc:'풀스윙·적시타를 삼진으로. 볼 고르기에는 볼넷.'},
infield:{name:'전진 수비',icon:'🧤',cost:1,side:1,tag:'병살',desc:'1루에 주자가 있으면 컨택을 병살로. 밀어치기엔 2루타.'},
deep:{name:'외야 깊게',icon:'🌲',cost:1,side:1,tag:'장타 봉쇄',desc:'풀스윙을 뜬공으로. 짧은 컨택에는 안타.'},
strikeout:{name:'승부구',icon:'🔥',cost:2,side:1,tag:'필살',desc:'타자를 삼진으로 잡아요. 도루까지 막지는 못해요.'},
hold:{name:'견제',icon:'🔒',cost:1,side:1,tag:'도루 저지',desc:'도루를 잡아 1아웃. 타격 카드에는 안타·장타 허용.'},
basic:{name:'기본 승부',icon:'↻',cost:0,side:0,tag:'카드 보충',desc:'타자 1아웃을 내주고 다음 카드를 뽑아요.'}
};
const N={HOME:'홈 세이프',TAG:'홈 아웃',K:'삼진',BB:'볼넷','1B':'안타','2B':'2루타',HR:'홈런',GB:'땅볼 아웃',FO:'뜬공 아웃',DP:'병살',SF:'희생플라이',SAC:'희생번트',SB:'도루 성공',CS:'도루 실패'};

// Physical cards have two faces. Their identity survives the change of sides.
const PAIRS={contact:'fast',wait:'bait',power:'strikeout',push:'breaking',bunt:'infield',steal:'hold',clutch:'deep',sf:'breaking'};
const SUPPORT={
contact:[['정타 보강','땅볼 아웃을 안타로 바꿔요.'],['존 공략','볼 고르기로 얻는 볼넷을 삼진으로 바꿔요.']],
wait:[['공 지켜보기','유인구·승부구에 당한 삼진을 볼넷으로 바꿔요.'],['낙차 보강','풀스윙의 홈런·2루타를 삼진으로 바꿔요.']],
power:[['장타 강화','안타는 2루타, 2루타는 홈런으로!'],['구위 강화','안타를 땅볼 아웃으로 바꿔요.']],
push:[['빈틈 공략','전진 수비에 막힌 땅볼·병살을 안타로 바꿔요.'],['제구 보강','볼넷을 땅볼 아웃으로 바꿔요.']],
bunt:[['진루 작전','2아웃 전 땅볼·뜬공 아웃에도 모든 주자 한 루 진루.'],['병살 연결','2아웃 전 1루 주자가 있으면 땅볼을 병살로!']],
steal:[['전력 질주','안타·2루타 때 기존 주자가 한 루 더 달려요.'],['주자 견제','도루를 잡고, 전력 질주의 추가 진루도 막아요.']],
clutch:[['찬스 집중','득점권에서 땅볼·뜬공 아웃을 안타로 바꿔요.'],['장타 경계','홈런은 2루타, 2루타는 안타로 줄여요.']],
sf:[['태그업','2아웃 전 3루 주자가 있으면 뜬공을 희생플라이로!'],['외야 집중','2루타를 뜬공 아웃으로 바꿔요.']]
};
const META={},LINKS={};
for(let id of Object.keys(PAIRS)){META[id]={family:id,art:id};LINKS[id]=SET.BASE_LINKS[id]}
for(let entry of SET.extras){let {id,family,off,def,links}=entry,defId='d_'+id;C[id]={...C[off.base],name:off.name,cost:off.cost,base:off.base,effect:off.effect,short:SET.E[off.effect].text,desc:'기본 '+C[off.base].name+'. '+C[off.base].desc+' 고유: '+SET.E[off.effect].text};C[defId]={...C[def.base],name:def.name,cost:def.cost,base:def.base,effect:def.effect,short:SET.E[def.effect].text,desc:'기본 '+C[def.base].name+'. '+C[def.base].desc+' 고유: '+SET.E[def.effect].text};PAIRS[id]=defId;SUPPORT[id]=links.map(key=>[SET.E[key].name,SET.E[key].text]);LINKS[id]=links;META[id]={family,art:family}}
const DECK=Object.keys(PAIRS),MAX_HAND=3;
// EX editions share their original art and legal plays, but have separate inventory and upgrades.
const starter18=new Set(['contact','first_pitch','cut_foul','two_strike','power','fast_hunter','curve_hunter','first_cannon','push','outside','inside_out','wait','count_work','steal','jump_start','bunt','clutch','sf']);
const SPECIAL=DECK.filter(x=>!starter18.has(x)).map(x=>{
 const id='ex_'+x;
 C[id]={...C[x]};PAIRS[id]=PAIRS[x];META[id]={...META[x],source:x};
 SUPPORT[id]=SUPPORT[x];LINKS[id]=LINKS[x];
 return id;
});
const ALL=[...DECK,...SPECIAL];
const source=id=>META[id]?.source||id;
const base=id=>C[id]?.base||id;
const copy=x=>JSON.parse(JSON.stringify(x));
function rnd(g){g.rng=(Math.imul(1664525,g.rng)+1013904223)>>>0;return g.rng/4294967296}
function shuffle(g,list){let a=list.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(rnd(g)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function face(g,id,p=0){return p===g.attack?id:PAIRS[id]}
function support(g,id,p=0){return SUPPORT[id][p===g.attack?0:1]}
function draw(g,p){if(g.hand[p].length>=MAX_HAND)return false;if(!g.draw[p].length){g.draw[p]=shuffle(g,g.discard[p]);g.discard[p]=[];g.cycles[p]++}if(!g.draw[p].length)return false;g.hand[p].push(g.draw[p].pop());return true}
function resetField(g){g.outs=0;g.bases=[null,null,null];if(g.inning>3)g.bases[1]={id:'extra'+g.inning+'-'+g.attack,name:'승부치기 주자',order:'R'}}
function create(seed,club=0,opponent=1){let g={v:3,rng:seed>>>0,clubs:[club,opponent],inning:1,attack:0,outs:0,bases:[null,null,null],score:[0,0],hits:[0,0],errors:[0,0],order:[0,0],turn:0,phase:'play',history:[],used:[[],[]],last:null,energy:[4,4],draw:[[],[]],hand:[[],[]],discard:[[],[]],cycles:[0,0],drawn:[false,false],aiSlots:[],awaiting:false};for(let p=0;p<2;p++){g.draw[p]=shuffle(g,DECK);for(let i=0;i<3;i++)draw(g,p)}if(g.hand[0].every(id=>!['contact','wait','power','push'].includes(base(id)))){let i=g.draw[0].findIndex(id=>['contact','wait','power','push'].includes(base(id)));[g.hand[0][0],g.draw[0][i]]=[g.draw[0][i],g.hand[0][0]]}plan(g);return g}
function legalAction(g,id,p=0){if(!C[id])return '없는 카드';id=base(id);if(id==='bunt'&&(g.outs>=2||(!g.bases[0]&&!g.bases[1])||g.bases[2]))return '희생번트: 2아웃 전 · 1·2루 주자 필요 · 3루는 비워야 해요';if(id==='steal'&&!((g.bases[1]&&!g.bases[2])||(g.bases[0]&&!g.bases[1])))return '도루: 앞 베이스가 빈 주자가 필요해요';if(id==='clutch'&&!g.bases[1]&&!g.bases[2])return '적시타: 2루 또는 3루 주자가 필요해요';if(id==='sf'&&(!g.bases[2]||g.outs>=2))return '희생플라이: 3루 주자 · 2아웃 전에만 가능해요';return ''}
function selection(g,slots,p=0){if(!Array.isArray(slots)||slots.length>3||new Set(slots).size!==slots.length||slots.some(i=>!Number.isInteger(i)||i<0||i>=g.hand[p].length))return{error:'보유 카드에서 최대 3장을 골라요.'};let cards=slots.map(i=>g.hand[p][i]),action=cards.length?face(g,cards[0],p):p===g.attack?'basic':'fast',extras=cards.slice(1),cost=cards.length?C[action].cost+extras.length:0,error=legalAction(g,action,p);if(cost>g.energy[p])error='작전력이 부족해요. 연계를 줄이거나 카드를 아껴요.';return{cards,action,extras,cost,error}}
function plan(g){let p=1,opts=g.hand[p].map((id,i)=>i).filter(i=>!selection(g,[i],p).error),recent=g.used[0].slice(-4).map(base),count=id=>recent.filter(x=>x===id).length;if(!opts.length){g.aiSlots=[];return}let weights=opts.map(i=>{let id=base(face(g,g.hand[p][i],p)),v=1+rnd(g)*2;if(g.attack===0){if(id==='bait')v+=count('power')*1.5;if(id==='fast')v+=count('wait')*1.5;if(id==='infield'&&g.bases[0]&&g.outs<2)v+=2;if(id==='strikeout'&&g.bases.some(Boolean))v+=1.5}else{if(id==='power')v+=count('fast')*1.5+(g.bases.some(Boolean)?1:0);if(id==='wait')v+=count('bait')*1.5;if(id==='clutch'||id==='sf')v+=2;if(id==='contact')v+=.7}return v});let slots=[opts[weights.indexOf(Math.max(...weights))]],rest=g.hand[p].map((id,i)=>i).filter(i=>!slots.includes(i));for(let i of shuffle(g,rest)){if(slots.length>=3)break;if(rnd(g)<(g.hand[p].length>=3?.5:.3)&&!selection(g,[...slots,i],p).error)slots.push(i)}g.aiSlots=slots}
function condition(g,key,a,d){let bats=base(a),pitch=base(d),r=g.bases.some(Boolean),risp=!!(g.bases[1]||g.bases[2]),delta=g.score[g.attack]-g.score[1-g.attack];return {always:true,baitOrAce:['bait','strikeout'].includes(pitch),vsInfield:pitch==='infield',productive:g.outs<2&&r,runners:r,risp,taggable:!!g.bases[2]&&g.outs<2,zeroOut:g.outs===0,twoOut:g.outs===2,empty:!r,attackAhead:delta>0,attackBehind:delta<0,tie:delta===0,patientBatter:bats==='wait',vsFast:pitch==='fast',vsCurve:pitch==='breaking',vsBait:pitch==='bait',vsAce:pitch==='strikeout',bunting:bats==='bunt',third:!!g.bases[2],late:g.inning>=7?g.inning===9:g.inning>=3,firstInning:g.inning===(g.startInning??(g.rules===20?8:7))||g.inning===1,loaded:g.bases.every(Boolean),powerBatter:bats==='power',doubleReady:!!g.bases[0]&&g.outs<2,defenseAhead:delta<0,defenseBehind:delta>0,contactBatter:bats==='contact',pushBatter:bats==='push'}[key]===true}
function combine(g,a,d,as=[],ds=[]){let [type,baseWhy]=outcome(g,a,d),notes=[],rush=false,advance=false;
function apply(key,label){let e=SET.E[key],before=type,hit=false;if(condition(g,e.when,a,d)){if(e.to==='hold'||e.to==='relay'){if(rush){rush=false;notes.push(label+': 추가 진루 차단');hit=true}if(e.to==='hold'&&type==='SB'){type='CS';hit=true}if(e.to==='relay'&&type==='2B'){type='1B';hit=true}}else if(e.from.includes(type)){if(e.to==='rush'){rush=true;hit=true;notes.push(label+': 주자 추가 진루 준비')}else if(e.to==='advance'){advance=true;hit=true;notes.push(label+': 아웃 타구 진루 준비')}else{type=e.to==='up'?(type==='1B'?'2B':'HR'):e.to==='down'?(type==='HR'?'2B':'1B'):e.to;hit=type!==before}}}if(type!==before)notes.push(label+': '+N[before]+' → '+N[type]);if(!hit)notes.push(label+' 불발 (조건·대상 없음)')}
if(C[a].effect)apply(C[a].effect,C[a].name+' 고유');if(C[d].effect)apply(C[d].effect,C[d].name+' 고유');for(let id of as)apply(LINKS[id][0],SUPPORT[id][0][0]);for(let id of ds)apply(LINKS[id][1],SUPPORT[id][1][0]);if(rush&&!['1B','2B'].includes(type)){rush=false;notes.push('추가 진루 불발: 안타 차단')}if(advance&&!['GB','FO'].includes(type)){advance=false;notes.push('진루 불발: 해당 아웃 타구 아님')}return{type,why:baseWhy+(notes.length?' '+notes.join(' · '):''),notes,rush,advance}}
function outcome(g,a,d){a=base(a);d=base(d);if(a==='basic')return ['K','보유 카드를 아끼기 위해 한 타석을 내줬어요.'];if(a==='steal')return d==='hold'?['CS','견제가 도루를 읽었어요. 주자가 잡힙니다.']:['SB','투수가 타자에 집중한 사이 한 루를 훔쳤어요.'];if(d==='strikeout')return ['K','아껴 둔 승부구가 타자를 압도했어요.'];if(a==='wait')return d==='fast'?['K','직구가 스트라이크존을 통과했는데 기다렸어요.']:['BB','존 밖으로 빠지는 공을 끝까지 참았어요.'];if(a==='bunt')return d==='infield'?['DP','전진한 내야수가 번트를 잡아 선행 주자와 타자를 잡았어요.']:d==='bait'?['K','유인구에 배트를 내밀어 번트에 실패했어요.']:['SAC','타자를 희생하고 주자를 한 루 보냈어요.'];if(a==='sf')return d==='bait'?['K','낮게 빠지는 유인구를 띄우려다 헛스윙했어요.']:['SF','외야까지 띄워 3루 주자가 태그업했어요.'];if(a==='power'){if(d==='fast'||d==='infield')return ['HR','정면 승부를 힘껏 받아쳐 담장을 넘겼어요!'];if(d==='bait')return ['K','크게 휘두른 배트 아래로 공이 빠졌어요.'];if(d==='deep')return ['FO','깊게 물러선 외야수가 큰 타구를 잡았어요.'];return ['2B','힘 있는 타구가 외야를 갈랐어요.']}
if(a==='push')return d==='infield'?['2B','앞으로 나온 내야수 뒤 빈 공간을 노렸어요.']:d==='bait'?['GB','낮은 유인구를 건드려 땅볼이 됐어요.']:['1B','공을 끝까지 보고 빈 곳으로 밀었어요.'];if(a==='clutch')return d==='bait'?['K','득점 욕심에 유인구를 따라갔어요.']:d==='infield'?['GB','앞으로 나온 내야 수비에 막혔어요.']:['1B','득점권에서 짧고 정확하게 주자를 불렀어요.'];if(d==='breaking')return ['GB','변화구 타이밍을 놓쳐 내야 땅볼이 됐어요.'];if(d==='bait')return ['FO','낮은 유인구를 억지로 건드려 뜬공이 됐어요.'];if(d==='infield')return g.bases[0]&&g.outs<2?['DP','전진 수비가 빠르게 2루와 1루를 연결했어요.']:['GB','전진한 내야수 정면으로 굴러갔어요.'];return ['1B','짧은 스윙이 공을 정확히 맞혔어요.']}
function snapshot(g){return{score:g.score.slice(),hits:g.hits.slice(),errors:[0,0],outs:g.outs,bases:copy(g.bases)}}
function resolve(g,a,d,as=[],ds=[],forced=null){let combo=forced||combine(g,a,d,as,ds),{type,why}=combo,before=snapshot(g),moves=[],runs=0,batter={id:'b'+g.turn,name:'타자',order:g.order[g.attack]%9+1,hand:g.turn%3?'우':'좌'};
function move(r,from,to,out=false){if(!r)return;moves.push({...r,from,to,out});if(to===4&&!out){g.score[g.attack]++;runs++}}
function out(r,from,to=from){move(r,from,to,true);g.outs++}
if(type==='BB'){if(g.bases[0]){if(g.bases[1]){if(g.bases[2])move(g.bases[2],3,4);move(g.bases[1],2,3);g.bases[2]=g.bases[1]}move(g.bases[0],1,2);g.bases[1]=g.bases[0]}g.bases[0]=batter;move(batter,0,1)}
else if(['1B','2B','HR'].includes(type)){g.hits[g.attack]++;let n=type==='1B'?1:type==='2B'?2:4,next=[null,null,null];for(let i=2;i>=0;i--)if(g.bases[i]){let to=type==='1B'&&i>=1?4:Math.min(4,i+1+n+(combo.rush?1:0));move(g.bases[i],i+1,to);if(to<4)next[to-1]=g.bases[i]}move(batter,0,n);if(n<4)next[n-1]=batter;g.bases=next}
else if(type==='SB'||type==='CS'){let i=g.bases[1]&&!g.bases[2]?1:0,r=g.bases[i];g.bases[i]=null;if(type==='CS')out(r,i+1,i+2);else{move(r,i+1,i+2);g.bases[i+1]=r}}
else if(type==='DP'){let i=base(a)==='bunt'?g.bases.findLastIndex(Boolean):0;if(g.bases[i]){out(g.bases[i],i+1,Math.min(4,i+2));g.bases[i]=null}out(batter,0,1)}
else{out(batter,0,type==='GB'?1:0);if(type==='SF'){move(g.bases[2],3,4);g.bases[2]=null}if(type==='SAC'||combo.advance&&['GB','FO'].includes(type)&&before.outs<2){if(g.bases[2]){move(g.bases[2],3,4);g.bases[2]=null}for(let i=1;i>=0;i--)if(g.bases[i]){move(g.bases[i],i+1,i+2);g.bases[i+1]=g.bases[i];g.bases[i]=null}}}
g.outs=Math.min(3,g.outs);return{type,why,before,after:snapshot(g),moves,runs,batter,attack:g.attack,def:1-g.attack,inning:g.inning,pitcher:'상대 투수',role:'starter',field:type==='GB'||type==='DP'||type==='SAC'?6:8,angle:.12,depth:['HR','FO','SF'].includes(type)?1:.7,a,d,combo:combo.notes}}

function play(g,slots=[]){if(g.phase!=='play')throw Error('경기가 끝났어요');let own=selection(g,slots),ai=selection(g,g.aiSlots,1);if(own.error)throw Error(own.error);if(ai.error)throw Error('상대 패가 올바르지 않아요');let picks=[own,ai],att=picks[g.attack],def=picks[1-g.attack],energyBefore=g.energy.slice(),handsBefore=g.hand.map(x=>x.length);
for(let p=0;p<2;p++){let chosen=p===0?slots:g.aiSlots;g.energy[p]-=picks[p].cost;for(let i of chosen.slice().sort((a,b)=>b-a))g.discard[p].push(g.hand[p].splice(i,1)[0]);g.used[p].push(picks[p].action)}
let e=resolve(g,att.action,def.action,att.extras,def.extras);e.picks=copy(picks);e.energyBefore=energyBefore;e.handsBefore=handsBefore;if(!['SB','CS'].includes(e.type))g.order[g.attack]++;g.turn++;g.last=e;g.history.unshift({inning:e.inning,attack:e.attack,a:e.a,d:e.d,type:e.type,runs:e.runs,why:e.why,picks:copy(picks)});g.history=g.history.slice(0,120);let transition='';if(g.inning>=3&&g.attack===1&&g.score[1]>g.score[0])g.phase='over';else if(g.outs===3){if(g.inning>=3&&(g.attack===1&&g.score[0]!==g.score[1]||g.attack===0&&g.score[1]>g.score[0]))g.phase='over';else{if(g.attack===1)g.inning++;g.attack=1-g.attack;resetField(g);transition=g.attack===0?'공격 시작':'수비 시작'}}if(g.phase==='play'){for(let p=0;p<2;p++){g.energy[p]=Math.min(4,g.energy[p]+1);g.drawn[p]=0;while(g.hand[p].length<MAX_HAND&&draw(g,p))g.drawn[p]++}plan(g)}e.transition=transition;e.over=g.phase==='over';return e}
const API={SPECIAL,ALL,source,C,N,PAIRS,SUPPORT,META,LINKS,SET,base,DECK,MAX_HAND,create,face,support,selection,play,outcome,snapshot,plan,combine,resolve,legalAction,condition};if(typeof module!=='undefined')module.exports=API;else root.CardBattle=API;
})(typeof window!=='undefined'?window:globalThis);
