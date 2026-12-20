(function(root){
'use strict';
const G=typeof module!=='undefined'?require('./card-battle.js'):root.CardBattle;
const R=typeof module!=='undefined'?require('./odds.js'):root.DuelOdds;
const clone=x=>JSON.parse(JSON.stringify(x));
function rnd(g){g.rng=(Math.imul(1664525,g.rng)+1013904223)>>>0;return g.rng/4294967296}
function shuffle(g,a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(rnd(g)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function draw(g,p,pool){let h=g.hands[p][pool],deck=g.decks[p][pool];if(h.length>=(pool==='main'?5:3))return false;if(!deck.length){g.decks[p][pool]=shuffle(g,g.discards[p][pool]);g.discards[p][pool]=[];deck=g.decks[p][pool]}if(!deck.length)return false;
 if(pool==='assist'){
  const taken=new Set(h.map(R.style)),last=R.style(g.discards[p][pool].at(-1));
  let fallback=-1;
  for(let i=deck.length-1;i>=0;i--){
   const style=R.style(deck[i]);
   if(taken.has(style))continue;
   if(fallback<0)fallback=i;
   if(style!==last){fallback=i;break}
  }
  if(fallback>=0)[deck[fallback],deck[deck.length-1]]=[deck[deck.length-1],deck[fallback]];
 }
 h.push(deck.pop());return true}
function side(g,p){return g.attack===p?0:1}
function legalAction(g,action){if(modern(g)&&!g.practice&&!g.suddenDeath&&G.base(action)==='bunt'&&g.bases[2]&&g.outs<2)return '';return G.base(action)==='steal'?'':G.legalAction(g,action)}
const BASIC_INDEX=-2,isChosen=i=>Number.isInteger(i)&&(i>=0||i===BASIC_INDEX);
const WILD_LIMIT=3;
function modern(g){return g.rules===20;}
function maxInnings(g){return modern(g)?9:3;}
function wildRemaining(g,p,pool){return modern(g)?Math.max(0,WILD_LIMIT-(g.wildUsed?.[p]?.[pool]||0)):Infinity;}
function upgrade(g){
 // Preserve live plays and RNG from earlier builds. Only the unplayed opening is reset.
 if(g.phase==='play'&&!g.practice&&g.inning<7){
  const fresh=!g.turn&&!g.history.length&&!g.baseLog?.length&&!g.awaiting&&!g.suddenDeath;
  if(!fresh)g.legacyLine=true;
  g.inning=fresh?8:g.suddenDeath?9:Math.max(7,g.inning+4);
  if(fresh){g.attack=0;g.outs=0;g.bases=[null,null,null];g.score=[0,0];}
 }
 if(!g.practice&&g.inning===7&&!g.turn&&!g.history.length&&!g.baseLog?.length&&!g.awaiting&&!g.suddenDeath&&!g.attack&&!g.outs&&!g.score.some(Boolean)&&!g.bases.some(Boolean))g.inning=8;
 if(!g.practice)g.startInning??=(g.inning===7||g.history.some(e=>e.inning===7)?7:8);
 if(!modern(g)){g.rules=20;g.wildUsed=[{main:0,assist:0},{main:0,assist:0}];}return g;}
function create(seed,club=0,opponent=1){let g=upgrade(createLegacy(seed,club,opponent));g.inning=8;g.startInning=8;plan(g);return g;}
function needsRest(g,p=0,pick={}){if(!modern(g))return false;let mains=isChosen(pick.main)?[pick.main]:[BASIC_INDEX,...g.hands[p].main.map((_,i)=>i)];for(let main of mains)for(let assist of [BASIC_INDEX,...g.hands[p].assist.map((_,i)=>i)])if(!selection(g,{main,assist},p).error)return false;return true;}
function realize(g,pick,p){if(!modern(g))return pick;let out={...pick};for(let pool of ['main','assist'])if(pick[pool==='main'?'wildMain':'wildAssist']){let cards=G.DECK.filter(id=>pool==='assist'||!legalAction(g,side(g,p)===0?id:G.PAIRS[id]));let id=cards[Math.floor(rnd(g)*cards.length)];if(pool==='main'){out.id=id;out.action=side(g,p)===0?id:G.PAIRS[id];out.cards=[];}else{out.help=id;out.extras=[];}}return out;}
function selection(g,pick,p=0){
 if(pick?.fallback)pick={main:BASIC_INDEX,assist:BASIC_INDEX};
 if(!pick||!isChosen(pick.main)||pick.main>=g.hands[p].main.length)return{error:'주력 카드 1장을 골라주세요.'};
 if(!isChosen(pick.assist)||pick.assist>=g.hands[p].assist.length)return{error:'보조 카드 1장을 골라주세요.'};
 let specialMain=pick.main===BASIC_INDEX,specialAssist=pick.assist===BASIC_INDEX,basicMain=specialMain&&!modern(g),basicAssist=specialAssist&&!modern(g),wildMain=specialMain&&modern(g),wildAssist=specialAssist&&modern(g),id=specialMain?R.BASIC_ID:g.hands[p].main[pick.main],help=specialAssist?R.BASIC_ID:g.hands[p].assist[pick.assist],face=side(g,p),action=specialMain?'basic':face===0?id:G.PAIRS[id],error=specialMain?'':legalAction(g,action),mainCost=specialMain?(modern(g)?-20:-15):R.info(id,face).cost,assistCost=specialAssist?(modern(g)?-20:-15):R.info(help,face,'assist').cost,required=Math.max(0,mainCost)+Math.max(0,assistCost),cost=mainCost+assistCost;
 if(wildMain&&!wildRemaining(g,p,'main'))error='랜덤 주력은 경기당 3번 모두 사용했어요.';
 if(wildAssist&&!wildRemaining(g,p,'assist'))error='랜덤 보조는 경기당 3번 모두 사용했어요.';
 if(!error&&required>g.stamina[p])error='체력 부족: '+required+' 필요 / 현재 '+g.stamina[p]+'. 랜덤카드로 회복하세요.';
 return{id,help,action,cost,required,basicMain,basicAssist,wildMain,wildAssist,cards:specialMain?[]:[id],extras:specialAssist?[]:[help],error};
}
function cardError(g,pool,index,pick={},p=0){
 const face=side(g,p),id=index===BASIC_INDEX?R.BASIC_ID:g.hands[p][pool][index];if(!id)return '카드 없음';if(index===BASIC_INDEX&&modern(g)&&!wildRemaining(g,p,pool))return '경기당 3회 모두 사용';
 if(pool==='main'&&!R.isBasic(id)){const invalid=legalAction(g,face===0?id:G.PAIRS[id]);if(invalid)return invalid;}
 const other=pool==='main'?'assist':'main',otherIndex=pick[other],otherId=otherIndex===BASIC_INDEX?R.BASIC_ID:isChosen(otherIndex)?g.hands[p][other][otherIndex]:null;
 const required=Math.max(0,R.info(id,face,pool).cost)+(otherId?Math.max(0,R.info(otherId,face,other).cost):0);
 return required>g.stamina[p]?'체력 부족: '+required+' 필요 / 현재 '+g.stamina[p]:'';
}
const managers=[
 ['강공파','장타를 노리고 직구로 밀어붙여요.',['power','clutch'],['fast','strikeout'],0],
 ['기교파','볼넷을 노리고 변화구로 타이밍을 뺏어요.',['wait','push'],['breaking','deep'],3],
 ['작전파','주자가 나가면 도루와 번트를 즐겨요.',['steal','bunt','sf'],['infield','hold'],5],
 ['승부사','풀스윙을 유도하는 유인구를 즐겨요.',['power','wait'],['bait','breaking'],2],
 ['연결형','단타를 이어 가고 땅볼을 유도해요.',['contact','push'],['infield','fast'],1]
];
// Stable school identities. A tendency is a preference, not a forced play.
const styles89=[
 ['강공','장타','강속구'],['기교','선구','슬라이더'],['작전','번트','전진수비'],
 ['승부','장타','유인구'],['연결','컨택','병살유도'],['속공','초구승부','직구'],
 ['역방향','밀어치기','완급조절'],['기동력','주루','퀵모션'],
 ['끈기','선구','체인지업'],['정교함','연결타','낮은공']
];
function school89(club){const [identity,bat,arm]=styles89[club%styles89.length];return {identity,bat,arm}}
function report89(g,attack=g.attack){
 const club=g.clubs[1],style=styles89[club%styles89.length],side=1-attack;
 const plays=g.history.filter(e=>!e.rest&&e.attack===attack&&e.picks?.[1]?.id&&R.profile(e.picks[1].id,side));
 const kinds=plays.map(e=>R.profile(e.picks[1].id,side).kind);
 const count={};
 for(const k of kinds)count[k]=(count[k]||0)+1;
 return {identity:style[0],bat:style[1],arm:style[2],signature:style[side+1],
  recent:kinds.slice(0,3).reverse(),count,total:kinds.length,
  stamina:g.stamina[1],label:attack?'공격':'투구·수비'};
}
function manager(club){return managers[club%managers.length]}
// Read only completed confrontations on this side. The signal is a tendency, never a leak of the CPU hand.
function adjustment(g){
 if(!modern(g)||g.practice)return null;
 const face=side(g,1),past=g.history.filter(e=>!e.rest&&e.attack===g.attack&&e.picks?.[0]&&!e.picks[0].wildMain).slice(0,2);
 if(past.length<2)return null;
 const [a,b]=past.map(e=>G.base(e.picks[0].action));
 if(a!==b)return null;
 const rows=face?{
  power:['강공 연속 · 유인구 경계',['bait','breaking']],
  wait:['연속 관망 · 직구 경계',['fast','strikeout']],
  contact:['컨택 연속 · 땅볼 유도 주의',['infield','breaking']],
  push:['밀어치기 연속 · 강속구 주의',['strikeout','fast']],
  steal:['주루 연속 · 주자 경계',['hold','infield']],
  sf:['띄우기 연속 · 외야 경계',['deep','strikeout']],
  clutch:['적시타 연속 · 유인구 경계',['bait','deep']],
  bunt:['번트 연속 · 전진수비 경계',['infield','hold']]
 }:{
  fast:['직구 연속 · 상대 장타 노림',['power','clutch']],
  strikeout:['강속구 연속 · 상대 장타 노림',['power','push']],
  bait:['유인구 연속 · 상대 볼넷 노림',['wait']],
  breaking:['변화구 연속 · 상대 컨택 노림',['contact','push']],
  deep:['외야 수비 연속 · 짧은 타구 경계',['bunt','contact']],
  hold:['주자 경계 연속 · 강공 주의',['power','clutch']],
  infield:['땅볼 유도 연속 · 밀어치기 주의',['push','power']]
 };
 const row=rows[a];return row?{text:row[0],targets:row[1]}:null;
}
function plan(g){delete g.scout85;const response=adjustment(g);g.counterHint=response?.text||null;g.counterTargets=response?.targets||[];const signature=styles89[g.clubs[1]%styles89.length][2-g.attack];
 const prior=g.history.filter(e=>!e.rest&&e.attack===g.attack&&e.picks?.[1]?.id).slice(0,2);
 const repeated=prior.length===2&&prior.every(e=>R.traits84(e.picks[1].id,1-g.attack).includes(signature));
 let options=[],face=side(g,1),recent=g.used[0].slice(-4).map(G.base),count=id=>recent.filter(x=>x===id).length;for(let main of [BASIC_INDEX,...g.hands[1].main.map((_,i)=>i)])for(let assist of [BASIC_INDEX,...g.hands[1].assist.map((_,i)=>i)]){let pick=selection(g,{main,assist},1);if(pick.error)continue;let base=G.base(pick.action),support=R.style(pick.help),w=rnd(g)*2.6-(pick.basicMain||pick.wildMain?3:0)-(pick.basicAssist||pick.wildAssist?2:0);
if(face===0){if(base==='wait')w+=count('bait')*.7+(support===3?1.6:[0,2,6].includes(support)?-1.4:0);if(base==='power')w+=count('fast')*.6;if(base==='contact')w+=.4;if(base==='clutch')w+=g.outs===2?1.5:.7;if(base==='bunt')w+=support===7||support===1?1.2:[0,6].includes(support)?-1.6:0;if(base==='sf'&&support===6)w+=1.2;if(base==='steal'&&support===5)w+=1.8;if(g.bases.some(Boolean)&&support===5)w+=.5}
else{if(base==='bait')w+=count('power')*.7-count('wait')*.6;if(base==='fast')w+=count('wait')*.7;if(g.bases[0]&&g.outs<2&&(base==='infield'||support===1))w+=1;if(g.bases[2]&&g.outs<2&&support===0)w+=.7;if(count('steal')&&support===5&&g.bases.some(Boolean))w+=1}
if(modern(g)){
 const profile=manager(g.clubs[1]);
 if(!g.practice&&!g.suddenDeath&&!pick.wildMain&&g.outs<2){
  const tight=g.inning===9&&Math.abs(g.score[0]-g.score[1])<=1;
  if(g.bases[2]&&tight){
   if(face&&['infield','bait','deep'].includes(base))w+=1.25;
   if(!face&&['sf','bunt'].includes(base))w+=1.35;
  }
  if(g.bases[0]&&!g.bases[1]&&!g.bases[2]){
   if(!face&&['contact','push'].includes(base)&&support===5)w+=1.35;
   if(face&&recent.includes('push')&&base==='breaking')w+=1.2;
  }
 }
 if(!g.practice&&!pick.wildMain){
  if(response?.targets.includes(base))w+=4.5;
  if(profile[2+face].includes(base))w+=.48;
  if(R.traits84(pick.id,face).includes(signature))w+=repeated?-1.5:5.8;
 }
 if(g.demo?.cup){
  const n=g.demo.cup.round;
  const lean=n===0?(face?['infield','hold']:['steal','contact']):n===1?(face?['bait','breaking']:['power','clutch']):
   face?(recent.at(-1)==='power'?['bait','breaking']:['fast','strikeout']):(recent.at(-1)==='bait'?['wait']:['power','push']);
  if(lean.includes(base))w+=n===2?1.5:2.7;
  if(!pick.wildMain){
   const plan=R.planFor(g,pick.id,1);
   if(plan)w+=[.55,1.25,2.9][n];
   if(n&&R.sequence(g,pick.id,1))w+=n===2?3.4:1.2;
   if(n===2&&!pick.wildAssist&&R.tactic(pick.id,face,g).partner===support)w+=1.95;
  }
 }
 if(g.demo?.defend&&!pick.wildMain){
  // Plan before the user chooses. Only use the rival hand and public state.
  const fit=!pick.wildAssist&&R.tactic(pick.id,face,g).partner===support;
  if(fit)w+=3;
  if(R.planFor(g,pick.id,1))w+=3;
  if(R.sequence(g,pick.id,1))w+=4;
 }
 if(g.demo?.season>1){
  const cycle=(g.demo.season-1)%3;
  const pool=face?[['strikeout','fast'],['breaking','bait'],['infield','deep']]:[['power','clutch'],['wait','push'],['contact','bunt']];
  if(pool[cycle].includes(base))w+=1.8;
  if(g.demo.episode===4||g.demo.episode===7||g.demo.defend){
   const last=g.history.find(e=>e.attack===g.attack&&!e.rest)?.picks?.[0];
   if(last&&!last.wildMain){
    const same=R.info(pick.id,face).zone===R.info(last.id,1-face).zone;
    if(same)w+=face?-2:2;
    if(face&&base==='bait'&&G.base(last.action)==='power')w+=2.5;
   }
  }
 }
 if(profile[2+face].includes(base))w+=g.demo?.saturday?2.25:1.35;
 if(profile[4]===support)w+=.45;
 const last=g.history.filter(e=>!e.rest&&e.attack===g.attack).slice(0,3).map(e=>R.info(e.picks[0].id,1-face).zone);
 if(last.length>=2&&last[0]===last[1]&&!pick.wildMain&&['몸쪽','가운데','바깥쪽'].includes(last[0])&&R.info(pick.id,face).zone===last[0])w+=face?-1.5:1.5;
}
if(g.stamina[1]<35){w-=Math.max(0,pick.cost)*.06;if(pick.cost<0)w+=1.2}else if(g.stamina[1]>85&&pick.cost<0)w-=.4;options.push({main,assist,w})}
if(!options.length){g.aiPick=modern(g)?{rest:true}:{main:BASIC_INDEX,assist:BASIC_INDEX};return}let best=options.reduce((a,b)=>a.w>b.w?a:b);g.aiPick={main:best.main,assist:best.assist}}
function createLegacy(seed,club=0,opponent=1){let g={v:8,stamina:[100,100],rng:seed>>>0,clubs:[club,opponent],inning:1,attack:0,outs:0,bases:[null,null,null],score:[0,0],hits:[0,0],errors:[0,0],order:[0,0],turn:0,phase:'play',history:[],used:[[],[]],last:null,awaiting:false,hands:[{main:[],assist:[]},{main:[],assist:[]}],decks:[{},{}],discards:[{main:[],assist:[]},{main:[],assist:[]}],drawn:[{},{}]};for(let p=0;p<2;p++)for(let pool of ['main','assist']){g.decks[p][pool]=shuffle(g,G.DECK);for(let i=0;i<(pool==='main'?5:3);i++)draw(g,p,pool)}for(let p=0;p<2;p++){let seen=new Set();for(let i=0;i<g.hands[p].assist.length;i++){let id=g.hands[p].assist[i];if(seen.has(R.style(id))){let j=g.decks[p].assist.findIndex(card=>!seen.has(R.style(card)));[g.hands[p].assist[i],g.decks[p].assist[j]]=[g.decks[p].assist[j],id]}seen.add(R.style(g.hands[p].assist[i]))}}if(g.hands[0].main.every(id=>G.legalAction(g,id))){let i=g.decks[0].main.findIndex(id=>!G.legalAction(g,id));[g.hands[0].main[0],g.decks[0].main[i]]=[g.decks[0].main[i],g.hands[0].main[0]]}plan(g);return g}
// This menu depends only on the player's cards and the public field.
const {edge,labels82}=R;
function calls(g,own){
 if(!own||own.error||own.wildMain||own.wildAssist||g.practice||g.signal||g.timeout||g.phase!=='play'||g.awaiting||g.rules!==20||(g.signalsUsed||0)>=2)return [];
 const a=G.base(own.action),s=R.style(own.help),rows=[],[first,second,third]=g.bases,live=g.outs<2;
 function add(id,name,target,win,lose,styles){
  const fit=styles.includes(s),p=R.profile(own.id,g.attack),counter=p.weak;
  // One call exploits the card's specialty. Other calls hedge against different opponents.
  const targets={double:'히트앤런',stop:'띄우기',charge:'번트',track:'장타',quick:'주루',chase:'당겨치기',freeze:'선구',jam:'컨택',high:'밀어치기',lay:'유인구',count:'슬라이더',line:'후진수비',drag:'시프트',lift:'높은공',gap:'전진수비',run:'병살수비',score:'전진수비',pull:'몸쪽',hole:'시프트',short:'강속구',delay:'체인지업'};
  const alternatives=g.attack?['컨택','장타','밀어치기','선구']:['직구','슬라이더','커브','체인지업'];
  const first=!rows.length;
  win=first?p.strong:[targets[id],...alternatives].find(x=>x!==counter&&!rows.some(r=>r.win===x));
  lose=counter;
  const special={curve_hunter:'커브 기다려 장타',fast_hunter:'직구 타이밍에 강타',shift_break:'시프트 빈 곳 공략',cut_foul:'커트로 실투 유도',first_pitch:'초구부터 공략',drag_bunt:'기습 번트',inside_out:'몸쪽 밀어치기',bunt_feint:'번트 자세에서 강공',run_hit:'히트앤드런'};
  if(first&&!g.attack&&id!=='run'&&id!=='score'&&id!=='line'&&G.source(own.id)!=='run_hit')name=special[G.source(own.id)]||name;
  if(id==='delay')name=win+' 노려 장타';
  if(first&&win==='커터'&&!g.attack)name=target==='BB'?'커터 골라내기':target==='SF'?'커터 띄우기':'커터 노려치기';
  if(id==='hole'&&a==='push')name=win==='시프트'?'시프트 빈 곳 공략':'반대 방향 공략';
  if(!g.attack&&['drag_bunt','bunt_rally','bunt_feint'].includes(G.source(own.id))){
   if(first){name=G.source(own.id)==='bunt_feint'?'번트 자세에서 강공':'기습 번트';target='1B'}
   else{name=third?'스퀴즈':'안전하게 보내기';target='SAC'}
  }
  if(id==='score'&&win!=='전진수비')name='득점권 적시타 노리기';
  if(id==='gap'&&win!=='전진수비')name='외야 빈 곳 노리기';
  if(first&&id==='pull'&&a==='power'&&!special[G.source(own.id)])name=win+' 노려 강타';
  if(id==='pull'&&a==='clutch')name='장타로 주자 불러들이기';
  if(id==='short'&&first&&win==='병살수비')name='내야 사이로 끊어치기';
  if(id==='run'&&first&&win==='병살수비')name='히트앤드런';
  if(id==='line'&&G.source(own.id)==='bunt_feint'&&!g.attack)name='번트 자세에서 강공';
  if(first&&R.special86(own.id,g.attack))name=({strikeout:"결정구 승부",hold:"주자 묶기",deep:"장타 차단",fast:"정면 승부",breaking:"타이밍 흔들기",infield:"내야 압박",bait:"헛스윙 유도",contact:"짧게 끊어치기",power:"장타 노리기",push:"빈 곳 공략",wait:"볼넷 노리기",sf:"외야로 띄우기",clutch:"적시타 노리기",steal:"빠른 발로 출루"}[a]||name);
  const combo87=first&&R.style(own.help)===R.tactic(own.id,g.attack).partner;
  rows.push({id,name,target,win,lose,strong:win,weak:counter,counter,fit,max:combo87?48:fit?38:34})
 }
 if(!g.attack){
  if(a==='wait'){
   add('lay','바깥쪽 공 버리기','BB','bait','fast',[3,4]);
   add('count','풀카운트 승부','BB','breaking','strikeout',[1,7]);
  }else if(a==='bunt'){
   add('line',third?'3루선 스퀴즈':'3루선 희생번트','SAC','deep','infield',[1,7]);
   add('drag','기습 번트','1B','fast','bait',[2,5]);
  }else if(a==='sf'){
   add('lift','외야 깊숙이 띄우기','SF','fast','deep',[0,6]);
   add('gap','전진 수비 뒤 공략','1B','infield','strikeout',[1,7]);
  }else{
   if(first&&!second&&!third&&live&&['contact','push','steal'].includes(a))add('run','히트앤드런','1B','fast','hold',[5,2]);
   if((second||third)&&['contact','push','clutch'].includes(a))add('score','전진 수비 뒤 적시타','1B','infield','bait',[1,7]);
   if(a==='power'||a==='clutch')add('pull','초구 당겨치기',a==='power'?'HR':'2B','fast','bait',[0,2]);
   if(a==='push'||a==='steal')add('hole',a==='steal'?'내야안타 노리기':'반대 방향 공략','1B',a==='steal'?'deep':'infield',a==='steal'?'hold':'strikeout',[1,5]);
   else add('short','짧게 끊어치기','1B','fast','breaking',[1,7]);
   if(a==='contact')add('delay','외야 빈틈 공략','2B','infield','deep',[3,6]);else add('delay','변화구 기다려 장타','2B','breaking','strikeout',[3,6]);
  }
 }else{
  if(first&&live&&['infield','hold','breaking'].includes(a))add('double','낮게 던져 병살 유도','DP','contact','push',[1,6]);
  if(third&&live&&['fast','strikeout','bait'].includes(a))add('stop','삼진으로 태그업 차단','K','sf','contact',[0,7]);
  if(a==='infield')add('charge','번트 전진 수비','GB','bunt','push',[1,5]);
  if(a==='deep')add('track','외야 뒤로 물리기','FO',third&&live?'sf':'power','contact',[1,6]);
  if(a==='hold')add('quick','퀵모션으로 타이밍 뺏기','GB','steal','power',[5,1]);
  if(['bait','breaking'].includes(a))add('chase','낮게 떨어뜨리기','K',a==='bait'?'power':'contact','wait',[7,6]);
  if(a==='fast')add('freeze','첫 공 스트라이크','K','wait','power',[2,3]);
  add('jam','몸쪽으로 빗맞히기','GB',['breaking','infield'].includes(a)?'contact':'push','power',[1,2]);
  if(['fast','hold'].includes(a))add('high','높은 공 헛스윙 유도','K','clutch','contact',[0,7]);else add('high','결정구로 삼진 유도','K','power','contact',[0,7]);
 }
 return [rows[0],...rows.slice(1).sort((x,y)=>Number(y.fit)-Number(x.fit))].filter(Boolean).slice(0,3);
}
function command82(g,own,rival,odds,key,roll){
 const cmd=calls(g,own).find(x=>x.id===key);
 if(!cmd)return;
 const tags=R.traits84(rival.id,1-g.attack),them=tags.includes(cmd.counter)?cmd.counter:tags.includes(cmd.win)?cmd.win:tags[0],guard=cmd.id==='run'&&(R.style(rival.help)===5||tags.includes('피치아웃')||tags.includes('퀵모션')),blocked=guard||odds.duel84?.result===-1||them===cmd.counter,hit=them===cmd.win;
 const dest=odds.buckets.find(x=>x.type===cmd.target&&x.weight>0);
 const old=R.sample(odds.buckets,roll),before=(dest?.weight||0)/100;
 let remaining=blocked||!dest?0:(hit?cmd.max:cmd.fit?14:11)*100;
 const priority={double:['GB','1B'],track:['2B','HR'],stop:['SF'],line:['GB','K'],run:['DP','GB'],chase:['HR','2B'],high:['HR','2B'],pull:['K','FO']}[cmd.id]||[];
 const rank=x=>priority.includes(x.type)?priority.indexOf(x.type):100;
 const donors=odds.buckets.filter(x=>success(x.type)===!!g.attack||hit&&cmd.id==='double'&&x.type==='GB').sort((a,b)=>rank(a)-rank(b)||b.weight-a.weight);
 const reserve=Math.max(0,odds.buckets.filter(x=>success(x.type)===!!g.attack).reduce((sum,x)=>sum+x.weight,0)-500);
 let available=reserve;
 for(const x of donors){
  if(!remaining)break;
  const ground=x.type==='GB'&&cmd.id==='double';
  const n=Math.min(remaining,ground?remaining:available,Math.max(0,x.weight-1));
  if(!ground)available-=n;
  if(!n)continue;
  x.goldCut=n;x.goldTo=dest.type;dest.goldGain=(dest.goldGain||0)+n;
  x.weight-=n;dest.weight+=n;remaining-=n;
 }
 const after=(dest?.weight||0)/100,points=+(after-before).toFixed(2);
 const state=blocked?'blocked':!points?'closed':hit?'hit':'open';
 const text=({blocked:'작전 실패',closed:'기회 없음',hit:'작전 적중',open:'작전 성공'})[state];
 const great=state==='hit'&&odds.duel84?.result===1&&!!odds.duel84.paired;
 const outcome=R.sample(odds.buckets,roll);
 odds.command={...cmd,state,great,text:great?"작전 대성공":text,against:guard?(tags.find(k=>['피치아웃','퀵모션'].includes(k))||'주자 경계'):blocked?cmd.counter:them,before,after,points,old,golden:old!==outcome,changed:old!==outcome};
 odds.notes.push(cmd.name+' · '+odds.command.text+' · 상대 '+(labels82[them]||them)+' · '+G.N[cmd.target]+' +'+points+'%p');
 odds.stages.at(-1).buckets=odds.buckets.map(x=>({...x}));
 odds.hit=odds.buckets.filter(x=>['1B','2B','HR'].includes(x.type)).reduce((n,x)=>n+x.weight,0)/100;
 const target=({wait:'BB',bunt:'SAC',sf:'SF'})[G.base((g.attack?rival:own).action)];
 odds.objective.chance=target?(odds.buckets.find(x=>x.type===target)?.weight||0)/100:odds.hit;
 if(cmd.id==='run'&&blocked)odds.rush=false;
 if(cmd.id==='run'&&blocked&&odds.duel?.hitRun){odds.duel.go=false;odds.duel.detail='추가 진루 차단'}
 if(cmd.id==='run'&&points&&outcome==='1B'){
  odds.rush=true;
  if(odds.duel?.hitRun){odds.duel.go=true;odds.duel.detail='단타에 추가 진루'}
 }
 if(great&&g.demo?.saturday&&!g.refund87&&!g.suddenDeath){
  g.refund87=odds.command.refund=true;
 }else if(state!=='closed')g.signalsUsed=(g.signalsUsed||0)+1;
}

function success(type){return ['1B','2B','HR','BB','SB','SF','SAC'].includes(type)}
// The first roulette always resolves a plate appearance. Running uses a separate saved draw.
// Non-pitch plays never consume a plate appearance.
function basePlan(g,selection={}){
 const pickoff=g.attack===1,key=pickoff?'pickoff':'steal',left=3-(g.baseUses?.[key]||0);
 const i=pickoff?g.bases.findLastIndex(Boolean):g.bases[1]&&!g.bases[2]?1:g.bases[0]&&!g.bases[1]?0:-1;
 let cards=[],bonus=0;
 for(const pool of ['main','assist']){
  const index=selection[pool],id=g.hands[0][pool][index];
  if(!id)continue;
  const main=pool==='main';
  if(main?G.base(pickoff?G.PAIRS[id]:id)!==(pickoff?'hold':'steal'):R.style(id)!==5)continue;
  const grade=main?R.career(id,g.attack,(g.demo?.career||g.cardBook)?.[id]).level:0;
  cards.push({pool,index,id,grade,name:R.info(id,g.attack,pool).name});
  bonus+=(main?12:9)+grade*2;
 }
 const chance=Math.min(95,(pickoff?23:i===1?62:68)+bonus+(pickoff?0:R.teamTraits.running(g).points+(g.demo?.system==='run'?5:0)));
 const attempt=3-left,guard=cards.length;
 const risk=pickoff?Math.max(2,[9,19,32,32][attempt]-guard*6):0;
 const fatigue=pickoff?Math.max(0,6+attempt*3-guard*5):0;
 const error=g.phase!=='play'||g.awaiting||g.practice||g.suddenDeath||g.timeout||g.signal?'지금은 작전 불가':!left?'이번 경기 3회 사용 완료':i<0?(pickoff?'상대 주자가 필요해요':'앞 루가 빈 1·2루 주자가 필요해요'):'';
 return {key,pickoff,left,i,chance,cards,risk,fatigue,error,label:pickoff?'견제':'도루'};
}
function basePlay(g,pick){
 const p=basePlan(g,pick);
 if(p.error)throw Error(p.error);
 const {key,i,pickoff,cards,chance}=p,roll=Math.floor(rnd(g)*10000),ok=roll<chance*100;
 (g.baseUses??={})[key]=4-p.left;
 const r=g.bases[i],inning=g.inning,attack=g.attack;
 const wildThrow=pickoff&&roll>=(100-p.risk)*100;
 const loss=pickoff&&!ok?Math.min(g.stamina[0],p.fatigue):0;
 g.stamina[0]-=loss;
 if(wildThrow){
  g.errors[0]++;g.bases[i]=null;
  if(i===2)g.score[1]++;else g.bases[i+1]=r;
 }
 if(ok===pickoff){g.bases[i]=null;g.outs++}
 else if(ok){g.bases[i]=null;g.bases[i+1]=r}
 for(const {pool,index,grade} of cards){
  g.discards[0][pool].push(g.hands[0][pool].splice(index,1)[0]);draw(g,0,pool);
  if(grade===3&&ok)g.stamina[0]=Math.min(100,g.stamina[0]+10);
 }
 const event={...p,turn:g.turn,roll,ok,attack,inning,outs:g.outs,wildThrow,loss,runs:Number(wildThrow&&i===2),transition:''};
 if(g.outs===3||event.runs)finishHalf(g,event);
 if(g.phase==='play')plan(g);
 (g.baseLog??=[]).unshift(event);
 return event;
}
function platePlay(g,e){
 if(!e.runs||g.practice||g.suddenDeath||['BB','HR'].includes(e.type)||g.outs>=3)return;
 const runner=e.moves.filter(m=>m.to===4&&!m.out).at(-1);
 const last=g.baseLog?.[0],fresh=last&&last.turn===g.turn&&last.attack===g.attack&&last.inning===g.inning;
 const held=fresh&&last.pickoff&&!last.ok&&!last.wildThrow&&runner?.from===last.i+1;
 const jump=fresh&&!last.pickoff&&last.ok&&runner?.from===last.i+2;
 if(!runner||rnd(g)>=(held?.7:.4))return;
 const squeeze=e.odds?.duel?.squeeze&&e.type==='SAC';
 const twoAway=e.before.outs===2&&runner.from<3;
 const chance=(runner.from===3?76:runner.from===2?64:52)+(twoAway?9:0)+(held?-15:jump?10:0),roll=Math.floor(rnd(g)*10000);
 const buckets=[{type:'HOME',weight:chance*100,color:'#148572'},{type:'TAG',weight:10000-chance*100,color:'#dc5464'}];
 const type=R.sample(buckets,roll),safe=type==='HOME';
 e.battingAfter.score[g.attack]--;e.battingRuns--;
 if(!safe){g.score[g.attack]--;g.outs++;runner.out=true;e.runs--}
 const notes=[squeeze?'스퀴즈 · 내야에서 홈으로 송구':twoAway?'2아웃 · 타구와 함께 출발 +9%p':runner.from+'루 주자 · 홈으로 송구',G.N[e.type]+' · 홈인 '+chance+'%'];
 if(held||jump)notes.unshift(held?'견제로 출발 지연 −15%p':'도루 탄력 +10%p');
 const event={type,before:e.battingAfter,after:G.snapshot(g),runs:+safe,attack:g.attack,def:e.def,inning:g.inning,moves:[runner],chance:safe?chance:100-chance,winner:safe?g.attack:e.def,why:notes.join(' · ')};
 e.steal={home:true,roll,type,buckets,chance,notes,event};
 e.why+=' · '+G.N[type];
}
function closeTurn(g,e){
 if(g.timeout){g.boostUsed=true;e.timeout=true;delete g.timeout;}
 finishHalf(g,e);
 if(g.phase==='play'){for(let p=0;p<2;p++)for(let pool of ['main','assist'])g.drawn[p][pool]=draw(g,p,pool)?1:0;plan(g);}
 e.over=g.phase==='over';g.last=e;g.history.unshift(clone({...e,beforeHands:undefined}));g.history=g.history.slice(0,100);return e;
}
function finishHalf(g,e){
 if(g.suddenDeath){g.winner=e.winner;g.phase='over';e.decider=true;e.matchWinner=g.winner;}
 else if(g.inning===maxInnings(g)&&g.attack===1&&g.score[1]>g.score[0])g.phase='over';
 else if(g.outs===3){
  if(g.inning===maxInnings(g)&&(g.attack===1||g.score[1]>g.score[0])){
   if(modern(g)&&g.score[0]===g.score[1]){g.suddenDeath=true;g.regulationScore=g.score.slice();g.attack=0;g.outs=0;g.bases=[null,null,null];g.stamina=[100,100];e.transition='승부결정전';e.recovery=100;}
   else g.phase='over';
  }else{if(g.attack===1)g.inning++;g.attack=1-g.attack;g.outs=0;g.bases=[null,null,null];g.stamina=g.stamina.map(n=>Math.min(100,n+35));e.transition=g.attack===0?'내 공격':'내 수비';e.recovery=35;}
 }
 if(g.phase==='over'&&!Number.isInteger(g.winner)&&g.score[0]!==g.score[1])g.winner=g.score[0]>g.score[1]?0:1;

}
function rest(g,players,intentional=null){g.streak83=0;delete g.momentum83;let picks=[0,1].map(p=>({id:g.hands[p].main[0],help:g.hands[p].assist[0],action:side(g,p)===0?g.hands[p].main[0]:G.PAIRS[g.hands[p].main[0]],cost:0,required:0,basicMain:false,basicAssist:false})),beforeHands=clone(g.hands),staminaBefore=g.stamina.slice(),walk=!players.includes(g.attack),type=walk?'BB':'K',why=players.map(p=>p===0?'내 팀':'상대').join(' · ')+' 체력 부족 · '+(walk?'볼넷 허용':'삼진 아웃')+' · 체력 완전 회복';
 if(intentional){why="고의사구 · 1루 허용";picks[1]=intentional;}
 let e=G.resolve(g,picks[g.attack].action,picks[1-g.attack].action,[],[],{type,why,notes:[why],rush:false,advance:false});
 players.forEach(p=>g.stamina[p]=100);
 Object.assign(e,{rest:true,intentional:!!intentional,restPlayers:players,picks,beforeHands,staminaBefore,staminaAfter:g.stamina.slice(),odds:{buckets:[{type,weight:10000,color:R.COLORS[type]}],read:{title:'체력 부족으로 휴식'},notes:[why],objective:{label:'휴식',chance:0}},roll:0,chance:100,extraOuts:0,exhausted:[],winner:walk?e.attack:e.def,reversed:false,transition:'',battingRuns:e.runs,battingAfter:G.snapshot(g),after:G.snapshot(g)});g.turn++;g.order[e.attack]++;return closeTurn(g,e);}
// Reserve the opposing hand once. Commit the player's main before drawing any outcome.
function signal(g,pick){
 if(g.signal||g.timeout||g.phase!=='play'||g.awaiting||g.practice||!modern(g)||(g.signalsUsed||0)>=2||needsRest(g,1))return false;
 const own=selection(g,pick),ai=selection(g,g.aiPick,1);
 if(own.error||ai.error||own.wildMain||own.wildAssist)return false;
 g.signal={main:pick.main,assist:pick.assist,foe:realize(g,ai,1)};
 g.signalsUsed=(g.signalsUsed||0)+1;
 return true;
}
function timeout(g){
 if(g.signal)return false;
 if(g.phase!=='play'||g.awaiting||g.practice||g.boostUsed||needsRest(g,1)||needsRest(g,0))return false;
 if(g.timeout)return true;
 const pick=selection(g,g.aiPick,1);
 if(pick.error)return false;
 g.timeout=realize(g,pick,1);return true;
}
function play(g,pick){if(g.phase!=='play')throw Error('경기가 끝났어요.');if(g.signal&&(pick?.main!==g.signal.main||pick.assist<0||pick.fallback||pick.rest||pick.boost||pick.walk))throw Error('사인을 보낸 뒤에는 보조 카드만 바꿀 수 있어요.');
 if(pick?.fallback)pick={main:BASIC_INDEX,assist:BASIC_INDEX};
 if(modern(g)&&needsRest(g,0,pick?.rest?pick:{})){if(!pick?.rest)throw Error('낼 수 있는 조합이 없어요. 1아웃 휴식을 선택하세요.');return rest(g,[0,...(needsRest(g,1)?[1]:[])]);}
 if(pick?.rest)throw Error('사용 가능한 카드가 있어요. 주력과 보조를 골라주세요.');
 if(pick?.walk&&g.timeout&&g.attack===1&&!g.suddenDeath){
  const rival=g.timeout;
  const e=rest(g,[],rival);
  return e;
 }
 let own=selection(g,pick);if(own.error)throw Error(own.error);if(modern(g)&&needsRest(g,1))return rest(g,[1]);let ai=selection(g,g.aiPick,1);if(ai.error){plan(g);ai=selection(g,g.aiPick,1)}if(ai.error)throw Error(ai.error);
 if(g.timeout&&pick.boost){
  if(own.required+10>g.stamina[0])throw Error('전력 승부에 체력 10이 더 필요해요.');
  own.cost+=10;
 }
 let picks=[realize(g,own,0),g.signal?.foe||g.timeout||realize(g,ai,1)],att=picks[g.attack],def=picks[1-g.attack],beforeHands=clone(g.hands),staminaBefore=g.stamina.slice(),boost=!!pick.boost&&!g.boostUsed&&!g.practice,odds=R.distribution(g,att,def,{trace:true,boost}),roll=Math.floor(rnd(g)*10000),type=R.sample(odds.buckets,roll),decider=!!g.suddenDeath;
 if(pick.command){
  command82(g,own,picks[1],odds,pick.command,roll);
  type=R.sample(odds.buckets,roll);
 }
 let signReview=null;
 if(g.signal){
  const old=selection(g,g.signal),changed=pick.assist!==g.signal.assist;
  const prior=changed?R.distribution(g,g.attack?att:old,g.attack?old:def):odds;
  const chance=o=>o.buckets.filter(b=>success(b.type)===(g.attack===0)).reduce((sum,b)=>sum+b.weight,0)/100;
  signReview={from:old.help,changed,prior:chance(prior),final:chance(odds)};
 }
 for(let p=0;p<2;p++){let chosen=p===0?pick:g.aiPick;for(let pool of ['main','assist']){if(chosen[pool]!==BASIC_INDEX)g.discards[p][pool].push(g.hands[p][pool].splice(chosen[pool],1)[0]);else if(modern(g))g.wildUsed[p][pool]++;}g.used[p].push(picks[p].action);g.stamina[p]=R.afterStamina(g.stamina[p],picks[p].cost);}
 let e=G.resolve(g,att.action,def.action,[],[],{type,why:odds.notes.join(' · '),notes:odds.notes,rush:odds.rush||!!(odds.duel?.go&&type==='1B'),advance:odds.advance||!!(odds.duel?.ground&&type==='GB')});e.battingAfter=G.snapshot(g);e.battingRuns=e.runs;
 e.odds=odds;
 platePlay(g,e);
 if(g.counterHint)e.counterHint=g.counterHint;
 e.perfect=!!odds.trap||!!(odds.signFit&&odds.link);
 if(g.signal){
  e.signal=signReview;
  delete g.signal;
 }
 // A read pays even on an unlucky out. A revealed hand or random main never qualifies.
 if(modern(g)&&!g.practice&&!g.timeout&&!decider&&!att.wildMain&&!def.wildMain){
  const bat=G.base(att.action),pitch=G.base(def.action);
  const hit=odds.read.title==='노린 코스 적중!';
  const read=!e.attack?(bat==='wait'&&pitch==='bait'?'유인구 간파':hit?'코스 적중':''):
   pitch==='bait'&&bat==='power'?'강타 유인':bat==='wait'&&pitch==='fast'?'직구 승부':'';
  if(odds.duel84?.result!==-1&&(read||odds.trap||(!odds.command&&odds.duel84?.result===1))&&!odds.command){
   e.perfect=!!(e.perfect||odds.link||odds.signFit||R.style(own.help)===R.tactic(own.id,e.attack,g).partner);
   e.readLabel=odds.duel84?.result===1?odds.duel84.foe+' 간파':odds.trap?'역작전 적중':read||'상성 승리';e.readHeal=Math.min(6,100-g.stamina[0]);g.stamina[0]+=e.readHeal;
   e.why+=' · '+e.readLabel+' · '+(e.readHeal?'체력 +'+e.readHeal:'체력 최대');
  }
 }
 if(!g.practice&&!own.wildMain&&!g.signal&&!g.timeout){
  const edgeWin=odds.duel84?.result===1;
  if(edgeWin)e.edgeWin=odds.duel84.foe;
  const call=odds.command;
  if(call?.state==='hit'){
   call.heal=Math.min(6,100-g.stamina[0]);g.stamina[0]+=call.heal;e.readLabel=call.name+' 적중';e.readHeal=call.heal;
   e.perfect=true;
  }else if(call)e.perfect=false;
 }
 if(modern(g)&&!g.practice){
  const carry=g.momentum83?.turn===g.turn?g.momentum83.remaining||0:0;
  delete g.momentum83;
  const exact=odds.command?.state==='hit',read=exact||!!e.edgeWin&&!odds.command;
  g.streak83=read?(g.streak83||0)+1:0;
  if(exact&&!decider){g.swaps83=(g.swaps83||0)+1;e.swapEarned=true}
  const bonus=(exact?(e.edgeWin?12:6):read?6:0)+(g.streak83>=2?4:0);
  // In the national tournament, a read or accurate call sustains team morale.
  const rally=read&&g.demo?.cup&&g.demo.season>=4;
  const remaining=rally?Math.min(4,1+Math.floor(g.demo.season/3)):Math.max(0,carry-1);
  if((bonus||remaining)&&!decider){
   const points=Math.max(bonus,remaining?12:0);
   g.momentum83={turn:g.turn+1,points,remaining};e.morale=points;
   if(rally)e.rally87=remaining;
  }
  if(odds.command?.golden){
   const a=e.attack,b=e.def,from=e.before.score[a]-e.before.score[b],to=g.score[a]-g.score[b];
   e.goldMoment=decider?'승부결정전':a===0&&from<0&&to>0?'역전타':a===0&&from<0&&to===0?'동점타':a===0&&from===0&&to>0?'리드 획득':a===1&&g.outs===3?'이닝 종료':a===1?'수비 성공':'작전 성공';
  }
 }
 if(e.signal)e.why+=' · 사인 '+(e.signal.changed?'변경':'유지');
 if(!g.practice&&!own.wildMain&&!own.wildAssist&&G.META[own.id]?.source&&R.style(own.help)===R.tactic(own.id,e.attack).partner){
  e.exHeal=Math.min(4,100-g.stamina[0]);g.stamina[0]+=e.exHeal;
  e.why+=' · EX 조합 회복 +'+e.exHeal;
 }
 const book=g.demo?.career||g.cardBook;
 if(!g.practice&&!own.wildMain&&!own.basicMain&&book?.[own.id]?.grades?.[e.attack]===3){
  const target=R.career(own.id,e.attack).target;
  if((target==='SB'&&e.type==='1B')||(target==='CS'&&e.type==='GB')||target===e.type||(!e.steal?.skipped&&target===e.steal?.type)){
   e.masterHeal=Math.min(10,100-g.stamina[0]);
   g.stamina[0]+=e.masterHeal;
   e.why+=' · 적중 회복 +'+e.masterHeal;
  }
 }
 if(boost){g.boostUsed=true;e.boost=true;}e.picks=clone(picks);e.odds=odds;e.roll=roll;e.chance=odds.buckets.find(x=>x.type===type).weight/100;e.staminaBefore=staminaBefore;e.staminaAfter=g.stamina.slice();e.exhausted=g.stamina.map((n,p)=>n===0?p:null).filter(p=>p!==null);e.extraOuts=['1B','2B','HR','BB'].includes(e.type)?0:Math.min(3-g.outs,modern(g)?Number(e.exhausted.includes(e.attack)):e.exhausted.length);g.outs+=e.extraOuts;e.after=G.snapshot(g);
 if(e.exhausted.length)e.why+=' · '+e.exhausted.map(p=>p===0?'내 체력 고갈':'상대 체력 고갈').join(' / ')+': 추가 '+e.extraOuts+'아웃 (3아웃 상한)';
 e.winner=e.steal&&!e.steal.skipped?e.steal.type==='HOME'?e.attack:e.def:success(type)?e.attack:e.def;e.reversed=false;e.beforeHands=beforeHands;g.turn++;g.order[e.attack]++;e.transition='';
 if(decider){let attackWin=odds.buckets.filter(x=>success(x.type)).reduce((n,x)=>n+x.weight,0)/100,ours=e.attack===0?attackWin:100-attackWin;e.odds.deciding={ours,theirs:100-ours};e.odds.objective={label:'우리 팀 승리',chance:ours};e.decider=true;e.why+=' · 승부결정전: 이번 카드 승부로 경기 승패 확정';g.score=g.regulationScore.slice();e.after.score=g.score.slice();e.battingAfter.score=g.score.slice();e.runs=0;e.battingRuns=0;}
 return closeTurn(g,e);
}

function signalGuide(g,i){
 const locked=g.signal;
 if(!locked)return null;
 const own=selection(g,{main:locked.main,assist:i});
 if(own.error)return null;
 // Visible primary only. Vary all eight unknown supports, never use the locked secondary.
 const id=locked.foe.id,face=1-g.attack,card=R.info(id,face);
 const chances=G.DECK.slice(0,8).map(help=>{
  const other={id,help,action:face?G.PAIRS[id]:id,cards:[id],extras:[help],cost:card.cost+R.info(help,face,'assist').cost};
  const odds=R.distribution(g,g.attack?other:own,g.attack?own:other);
  return odds.buckets.filter(b=>success(b.type)===(g.attack===0)).reduce((a,b)=>a+b.weight,0)/100;
 });
 return {low:Math.min(...chances),high:Math.max(...chances),fits:R.counterStyle(g.attack,card.action,R.style(own.help))};
}
function swap83(g,pool,index){
 if(g.phase!=='play'||g.awaiting||g.practice||g.signal||g.timeout||!g.swaps83||!['main','assist'].includes(pool)||!Number.isInteger(index)||index<0||!g.hands[0][pool][index])return false;
 const hand=g.hands[0][pool],discard=g.discards[0][pool],deck=g.decks[0][pool];
 const old=hand[index],different=id=>pool==='assist'?R.style(id)!==R.style(old):id!==old;
 const eligible=id=>different(id)&&(pool==='main'?!legalAction(g,g.attack?G.PAIRS[id]:id):!hand.some(x=>R.style(x)===R.style(id)));
 let i=deck.findLastIndex(eligible);
 if(i<0)i=deck.findLastIndex(different);
 if(i<0&&discard.some(different)){deck.unshift(...shuffle(g,discard));discard.length=0;i=deck.findLastIndex(eligible);if(i<0)i=deck.findLastIndex(different)}
 if(i<0)return false;
 hand[index]=deck.splice(i,1)[0];discard.push(old);g.swaps83--;return true;
}
const API={school89,report89,swap83,calls,edge,signalGuide,signal,adjustment,timeout,manager,BASIC_INDEX,WILD_LIMIT,modern,maxInnings,wildRemaining,upgrade,needsRest,createLegacy,isChosen,cardError,create,selection,play,side,plan,success,draw,legalAction,basePlan,basePlay,platePlay};if(typeof module!=='undefined')module.exports=API;else root.CardDuel=API;
})(typeof window!=='undefined'?window:globalThis);
