(function(root){
'use strict';
const G=typeof module!=='undefined'?require('./card-battle.js'):root.CardBattle,D=typeof module!=='undefined'?require('./duel.js'):root.CardDuel,R=typeof module!=='undefined'?require('./odds.js'):root.DuelOdds;
const THEMES=[
 {id:'mix',name:'우리 팀',main:[['contact',4],['power',4],['push',3],['wait',2],['steal',2],['bunt',1],['clutch',1],['sf',1]],assist:[[0,2],[1,2],[2,1],[3,1],[4,2],[5,2],[6,1],[7,1]]},
 {id:'contact',name:'출루 야구',line:'한 명씩 나가서, 한 점씩.',focus:'컨택 · 선구',main:[['contact',8],['push',6],['wait',4]],assist:[[1,4],[7,3],[3,2],[4,2],[0,1]],preview:['contact','wait']},
 {id:'power',name:'장타 야구',line:'모아 놓고, 한 방에.',focus:'장타 · 체력 관리',main:[['power',8],['contact',6],['push',4]],assist:[[0,4],[2,3],[4,3],[1,2]],preview:['power','contact']},
 {id:'running',name:'발야구',line:'빈틈 보이면, 한 루 더.',focus:'주루 · 작전',main:[['steal',6],['contact',6],['push',4],['bunt',2]],assist:[[5,4],[1,3],[4,3],[3,2]],preview:['steal','bunt']}
];
const chapters=[
 ['졸업할 때 틀어 줘','경기 전, 방송부 은재가 덕아웃에 녹음기를 들고 왔다. “3학년들, 졸업식 때 무슨 노래 틀어 줄까?” “우리 애들 소리나 따 놔!” 그렇게 말한 포수 다온이 헬멧을 뒤집어썼다. 덕아웃이 떠나간다.','외야가 앞으로 왔다. 짧게 쳐서 한 점? 머리 위로 한 방?'],
 ['너 아직도 그거 하냐','관중석에서 휘파람이 두 번 울렸다. 마지막 경기 상대인 건우다. 중학교 때 건우가 던지고 다온이 받던 시절, 둘만 알던 견제 사인. 다온이 웃으며 글러브를 두 번 쳤다.','상대가 먼저 뛰면 견제로 발을 묶어 보자.'],
 ['편집하지 마','어제 녹음을 듣다가 다들 뒤집어졌다. 평소 말 한마디 없는 1학년 준서가 선배들 이름을 죄다 반말로 부르고 있었다. “이거 지울까요?” “냅둬. 저렇게 불러야 잘 뛰지.” 오늘은 준서가 선두 타자다.','첫 공에 뛸까? 뒤 타자에게 맡길까?'],
 ['공 한 번 더 줘요','어제 연습에서 준서가 땅볼을 놓쳤다. 마운드에 모인 선배들 사이로 작은 목소리가 들린다. “다음 것도 저한테 오게 해 주세요.” 다온이 마스크로 입을 가린다. “야, 나 지금 좀 멋있다고 생각했다.”','땅볼 하나면 병살이다. 삼진부터 잡고 갈 수도 있다.'],
 ['여섯 시 십 분','초등학교 때부터 저녁 여섯 시 십 분이면 건우가 다온이네 담장에 공을 두 번 튀겼다. 나오라는 뜻이었다. 지금 마운드의 건우가 글러브를 두 번 친다. 타석의 다온이 홈을 두 번 두드린다.','첫 공부터 옛 친구의 직구를 노릴까?']
];
const finals=[
 ['창문에 그린 두 줄','버스 창밖에서 건우가 손가락 두 개를 폈다. 다온이 따라 웃었다. 둘 다 두 번만 더 이기면, 결승에서 만난다.','1루에 주자가 나가면 병살을 노린다. 밀어치기로 피하자.'],
 ['글러브 안쪽의 이름','준서의 글러브 안쪽엔 매직으로 쓴 다온의 이름이 남아 있다. 입부 첫날 빌린 걸 아직도 안 돌려줬다. 오늘도 그 글러브를 끼고 그라운드로 달려 나갔다.','직구 뒤에 유인구를 섞는다. 볼을 골라 연계를 끊자.'],
 ['휘파람이 멎는 순간','마스크를 벗은 다온이 홈을 두 번 쳤다. 건우는 미트를 한 번만 두드렸다. 남은 한 번은 경기 끝나고, 늘 만나던 그 담장에서.','건우도 주력과 보조를 연계한다. 직전 타석의 코스를 기억하자.']
];
const rounds=['8강','준결승','결승'];
const INTRO=[{place:'고교야구 여름 예선',title:chapters[0][0],image:'assets/story/first-game-v21.webp',caption:'포수 다온과 다른 학교 투수가 된 건우. 둘이 다시 만나기로 한 건 토요리그 마지막 날이다. 5경기에서 3승을 거두면 전국대회에 간다.',button:'경기 시작'}];
function scenario(level){
 const [title,scene,line]=level>=5?finals[level-5]:chapters[level];
 return {title,scene,line,inning:8,attack:0,ours:0,theirs:0,outs:0,bases:'',half:'8회 초',brief:'8회 초 · 0 : 0 · 무사 주자 없음'};

}
function stakes(path){
 const wins=path.filter(Boolean).length,left=5-path.length;
 if(wins>=3)return wins===path.length?'전국대회 진출 확정 · 전승까지 '+left+'승':'전국대회 진출 확정 · 마지막은 건우네 학교다.';
 if(wins+left<3)return '본선은 멀어졌다. 3학년과 함께 뛸 수 있는 경기는 이제 '+left+'경기.';
 if(wins+left===3)return left===1?'이기면 전국대회, 지면 오늘이 3학년의 마지막 경기다.':'남은 '+left+'경기를 전부 이겨야 전국대회에 간다.';
 return '전국대회까지 '+(3-wins)+'승 · 남은 경기 '+left;
}
function afterGame(level,won,wins,plays){
 const first=plays.slice().reverse().find(e=>!e.attack);
 const tactic=G.META[first?.picks?.[0]?.id]?.family;
 switch(level){
 case 0:return won?'은재가 헤드폰을 벗고 웃었다. “얘들아, 소리가 다 찢어졌어.” 녹음기 옆에 열세 명이 몰려 있었다.':'은재가 정지 버튼을 누르려는데 막내가 외쳤다. “내일 몇 시에 모여요?” 제일 먼저 대답한 건 주장이었다.';
 case 1:return (won?'“우리 팀 어때? 너희 이길 것 같지?” 다온이 먼저 건우를 놀렸다.':'“너 지고 나면 꼭 우유 먹더라.” 건우가 다온에게 흰 우유를 건넸다.')+' “마지막 날 네가 던져?” “어. 넌 번트 대지 마라.”';
 case 2:return (tactic==='steal'?'준서의 타석에서, 녹음기엔 열두 가지 발음으로 준서 이름이 찍혔다.':'준서가 타석에 들어서자 선배들이 한꺼번에 소리쳤다. “야, 김준서!”')+(won?' 돌아오는 버스에서 준서는 그 부분만 여섯 번 돌려 들었다.':' 버스 맨 뒷자리에서 준서가 조용히 물었다. “저 그거 보내 주시면 안 돼요?”');
 case 3:return (won?'다온이 준서의 글러브에 오늘 날짜를 적어 줬다.':'다온은 준서가 펑고를 백 개만 더 받겠다고 해서 직접 백 개를 쳐 줬다.')+' 교문 앞에 은재가 아직 있었다. “너 버스 끊겼잖아.” “그러니까 데려다 달라고.”';
 case 4:{
 const duel=tactic==='bunt'?'“번트 대지 말랬지.” “우리 애가 2루까지 갈 수 있다면 난 또 댈 건데.”':won?'건우가 손을 내밀었다. “아직도 내 공 다 보여?” 다온이 고개를 저었다. “요즘은 찍어.”':'다온이 먼저 손을 내밀었다. “너 공 진짜 빨라졌더라.” 건우가 그제야 웃었다.';
 const tape=wins===5?'전승 기념 인터뷰를 마치고 버스에 올라탔다. 창밖에서 건우가 전국대회 대진표를 펼쳐 보였다.':wins>=3?'전국대회로 가는 버스. 은재가 이어폰 한쪽을 다온에게 건넸다. “어제 집까지 걷는 소리야.” “근데 왜 삼십 분이야? 십 분 거린데.” “너도 알잖아.”':'저녁 여섯 시 십 분. 다온이네 담장에 공이 두 번 튀었다. 나가 보니 건우 뒤에 우리 애들이 다 와 있었다. 은재가 녹음기를 켰다. “오늘은 나도 낀다.”';
 return duel+' '+tape;
 }
 }
}
// The first summer keeps the original story. Later classes inherit last year's result.
function chapter87(cfg){
 const {season:s,episode:n,defend,previous87:prev}=cfg;
 if(!(s>1))return null;
 const arcs=[
 ['주장 완장의 안쪽','졸업한 다온의 완장 안쪽에 작은 글씨가 있다. 먼저 미안하다고 하기.','새 주장이 첫 실책을 한 후배 옆에 앉았다.','완장 안쪽에 올해 주장의 글씨가 한 줄 더 늘었다.'],
 ['비 오는 날의 약속','비에 젖은 대진표를 펴니 작년 마지막 스코어가 번져 있다.','비가 그치자 제일 먼저 마운드에 오른 건 작년 패전 투수였다.','비닐로 싼 대진표가 새로 온 1학년 사물함에 붙었다.'],
 ['담장 너머의 친구','중학교 때 한 배터리였던 두 친구가 올해는 다른 교복을 입었다.','상대 불펜에서 익숙한 공 튀기는 소리가 세 번 들렸다.','둘이 나란히 찍은 사진 뒤에 서로의 등번호를 적었다.'],
 ['마지막 통학 버스','졸업반 셋이 버스 맨 뒷자리에 앉았다. 올여름엔 한 정거장 더 가자.','막내가 버스 기사님께 결승 구장까지 걸리는 시간을 물었다.','돌아오는 버스에서 3학년이 뒷자리를 후배들에게 내줬다.'],
 ['빈 액자 하나','야구부 창고에서 오래된 단체 사진 옆에 빈 액자를 찾았다.','벤치 끝에서 공을 닦던 막내도 사진 한가운데로 불렀다.','액자 속 사진엔 선수보다 흙투성이 유니폼이 한 벌 더 있다. 감독 옷이다.'],
 ['새 등번호','1학년 포수가 물려받은 마스크에 아직 선배 이름이 남아 있다.','처음으로 포수가 고개를 저었다. 선배 투수가 웃으며 공을 고쳐 쥐었다.','포수는 마스크 안쪽에 자기 이름을 작게 썼다. 선배 이름 바로 밑에.'],
 ['새벽의 운동장','올해 첫 등교 날, 구장 조명 스위치 옆에 작년 주장의 열쇠가 걸렸다.','오늘은 감독보다 먼저 외야 불이 켜졌다.','학교에 돌아온 날 막내가 자물쇠를 잠그고 열쇠를 주머니에 넣었다.'],
 ['등 뒤의 이름','새 유니폼이 늦어져 선배 이름을 흰 테이프로 가렸다.','흙이 묻은 테이프 아래 옛 등번호가 보였다.','첫 유니폼이 도착했다. 낡은 등판은 각자 가방 안쪽에 달았다.'],
 ['비어 있던 관중석','평일 경기라 아무도 못 올 거라던 아버지가 첫차 시간을 물었다.','3루 쪽 맨 끝자리에 낯익은 작업복이 보였다.','부자가 버스를 기다리며 처음으로 그날의 작전 이야기를 했다.'],
 ['두 번째 포지션','어깨를 다친 에이스가 처음으로 1루 미트를 길들이기 시작했다.','내야 송구가 빗나갈 때마다 가장 먼저 뻗어 나오는 건 새 미트였다.','올해의 마지막 공은 에이스의 1루 미트에 담겨 학교로 돌아왔다.'],
 ['하나뿐인 응원가','악기 없이 응원을 준비하던 친구들이 빈 물통을 모았다.','익숙한 세 박자가 들리자 굳어 있던 벤치에서 웃음이 터졌다.','찢어진 물통에는 응원단도 선수들도 빠짐없이 사인했다.'],
 ['졸업생의 시구','졸업한 다온이 시구를 하러 왔다. 공은 포수 앞에서 두 번 튀었다.','시구 공에 적힌 짧은 글씨를 발견했다. 긴장해도 괜찮다.','다온은 공을 돌려받고 뒷면을 읽었다. 다음엔 꼭 원바운드로.']
 ];
 const a=arcs[(s-1)%arcs.length],rematch=prev&&!prev.won&&prev.rival===cfg.rival;
 const scenes=[a[1],'훈련이 끝난 뒤에도 배팅 케이지 한 칸에 불이 켜져 있다.',a[2],
  cfg.path?.filter(Boolean).length>=2?'버스 창에 손가락으로 전국대회 구장까지 가는 길을 그렸다.':'주장이 지워진 타순표에 첫 타자 이름부터 다시 적었다.',
  '마지막 예선 날. 은재가 보내온 녹음에서 작년 응원 소리가 새어 나왔다.',
  '전국대회 첫날, 원정 응원석에 졸업한 선배들이 앉아 있다.',
  '결승전 입장권 두 장이 더그아웃에 도착했다. 부모님 이름이 적혀 있다.',
  '낡은 글러브 안쪽에 오늘 날짜를 적었다. 이제 마지막 두 이닝이다.'];
 const scene=rematch?'지난여름 '+prev.score+'로 끝났던 상대가 맞은편에 섰다.':defend&&n===0?'작년에 받은 우승기를 돌려주고 왔다. 빈 깃대만 버스에 실었다.':scenes[n];
 return {title:(rematch?'다시 만난 그 학교':defend?'우승기를 지켜라':a[0])+' · '+(n+1),scene,closing:a[3]};
}
function summer87(entry,cfg){
 const part=chapter87(cfg);
 if(!part)return entry;
 const done=entry.cup?entry.final:entry.level===4&&entry.wins<3;
 const final=entry.cup&&entry.round===2&&entry.won;
 const next=entry.cup?'다음 구장으로 가는 버스에 짐을 실었다.':entry.level===4?'전국대회 대진표에 우리 학교 이름이 찍혔다.':entry.won?'한 점씩 새겨 넣은 승리구를 창가에 올렸다.':'오늘의 마지막 타석을 수첩 맨 앞에 적었다.';
 return {...entry,title:part.title,scene:part.scene,end:done?(final?(cfg.defend?'우승기가 다시 우리 버스에 올랐다. ':'우승기를 들고 운동장을 한 바퀴 돌았다. '):'관중석이 빌 때까지 아무도 유니폼을 벗지 않았다. ')+part.closing:next,chapter87:true};
}
function story(game,level,season){
 return summer87(originalStory(game,level,season),{...game.demo,season,episode:level,rival:game.clubs[1]});
}
function originalStory(game,level,season){
 const won=game.winner===0,team=game.demo.hero?.name||'우리 팀',path=[...game.demo.path,won],wins=path.filter(Boolean).length;
 const start=scenario(level),plays=game.history.filter(e=>!e.rest);
 const key=plays.find(e=>e.decider||e.runs)||plays[0];
 const record=key?key.inning+'회'+(key.attack?'말':'초')+' · '+R.info(key.picks[0].id,key.attack).name+' × '+R.info(key.picks[0].help,key.attack,'assist').name+' → '+G.N[key.type]:start.brief;
 if(game.demo.cup){
  const n=game.demo.cup.round,champion=won&&n===2;
  const ending=champion?'전국대회 우승':won?rounds[n+1]+' 진출':n===2?'전국대회 준우승':rounds[n]+' 탈락';
  const end=won?[
   '라커룸에 돌아오니 건우가 보낸 사진이 와 있었다. 손가락 하나를 편 채였다. 다온도 한 손으로 답장을 찍었다.',
   '준서가 글러브를 활짝 펴 보였다. 내 이름 옆에 쓴 매직이 녀석의 손바닥에 거꾸로 찍혀 있었다. “선배, 이거 내일까지 안 씻을래요.”',
   '시상식이 끝난 뒤 은재가 녹음기를 돌렸다. 가장 먼저 담긴 건 응원가도 함성도 아니었다. 건우가 다온의 등을 툭, 한 번 치는 소리였다. “아까 남겨 둔 거.”'
  ][n]:[
   '철망 사이로 건우가 우유를 건넸다. 빨대를 꽂기도 전에 다온이 처음으로 먼저 말했다. 내년엔 둘이 같은 팀에서 뛰자.',
   '준서는 글러브를 벗지 않았다. “이거 돌려주면 진짜 끝난 것 같아서요.” 내가 녀석의 손목 끈을 한 칸 더 조여 줬다. “네 이름도 써 있잖아.”',
   '철망 사이로 우유를 건넨 건우가 말했다. 너 마지막에 또 웃더라. 다온이 대답했다. 한 번 더 너랑 붙고 싶었거든. 건우가 내 어깨를 툭 쳤다. 남은 한 번이었다.'
  ][n];
  return {summer:true,cup:true,round:n,season,level,title:start.title,team,brief:start.brief,scene:start.scene,ending,record,won,score:game.score.join(' : '),decider:!!game.suddenDeath,club:game.clubs[0],rival:game.clubs[1],end,wins:game.demo.cup.wins+Number(won),final:!won||champion,art:champion?3:won?n:4};
 }
 const ending=level!==4?'':wins===5?'전승으로 진출':wins>=3?'전국대회 진출':'예선 탈락';
 const home=plays.find(e=>e.steal?.home),run=game.baseLog?.at(-1);
 const echo=home?(home.steal.type==='HOME'?'은재가 소리를 키웠다. 발이 홈을 긁고, 한 박자 뒤에 미트가 울렸다. ':'녹음에는 심판의 아웃 선언 뒤로 벤치에서 터진 탄성이 남았다. '):run?(run.pickoff?'관중석에서 휘파람이 두 번 울렸다. '+(run.ok?'주자가 베이스로 돌아오기 전에 미트가 먼저 닿았다. ':'주자가 흙을 털고 일어났다. '):run.ok?'스파이크가 흙을 파는 소리. 은재가 그 구간에 ‘도루 성공’이라고 적었다. ':'도루를 실패한 뒤 제일 먼저 들린 건 “또 뛰어도 돼!” 하는 준서의 목소리였다. '):'';
 const end=echo+afterGame(level,won,wins,plays);
 return {summer:true,scene:start.scene,season,level,title:start.title,team,brief:start.brief,ending,record,won,score:game.score.join(' : '),decider:!!game.suddenDeath,club:game.clubs[0],rival:game.clubs[1],end,wins};
}
function highlights(g){let own=g.history.filter(e=>e.attack===0);return [{label:'득점',value:g.score[0]},{label:'장타',value:own.filter(e=>['2B','3B','HR'].includes(e.type)).length},{label:'도루 성공',value:(g.baseLog||[]).filter(x=>!x.pickoff&&x.ok).length+own.filter(e=>e.steal&&!e.steal.skipped&&e.steal.type==='SB').length}];}
function theme(id){return THEMES.find(x=>x.id===id)||THEMES[0]}
function pools(id){
 const t=theme(id),front=t.main.flatMap(([family,n])=>G.DECK.filter(card=>G.META[card].family===family).slice(0,n));
 return {main:[...new Set([...front,...G.DECK])],assist:G.DECK.slice()};
}
// Each school prepares a shuffled opening group before the first pitch. Keep every
// card exactly once. Its order never depends on the other team's deck or choices.
function prepareSchool89(g){
 const {bat,arm}=D.report89(g),hand=g.hands[1].main,deck=g.decks[1].main;
 const fav=[],others=[];
 for(const id of [...hand,...deck]){
  const fit=R.traits84(id,0).includes(bat)||R.traits84(id,1).includes(arm);
  (fit&&fav.length<13?fav:others).push(id);
 }
 const group=shuffle(g,[...fav,...others.splice(0,22-fav.length)]);
 g.hands[1].main=group.splice(0,hand.length);
 g.decks[1].main=[...others,...group];
}
function shuffle(g,ids){let a=ids.slice();for(let i=a.length-1;i>0;i--){g.rng=(Math.imul(1664525,g.rng)+1013904223)>>>0;let j=Math.floor(g.rng/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function create(seed,club,id,sessionId,config={}){let g=D.create(seed,club,config.rival??(club===3?7:3)),cards=pools(id);if(config.main)cards.main=config.main.slice();g.demo={v:1,id:sessionId,theme:theme(id).id,roster:cards,career:JSON.parse(JSON.stringify(config.career||{}))};for(let pool of ['main','assist']){g.hands[0][pool]=[];g.discards[0][pool]=[];g.decks[0][pool]=shuffle(g,cards[pool]);for(let i=0;i<(pool==='main'?5:3);i++)D.draw(g,0,pool);}
 let seen=new Set();for(let i=0;i<3;i++){let id=g.hands[0].assist[i];if(seen.has(R.style(id))){let j=g.decks[0].assist.findIndex(x=>!seen.has(R.style(x)));if(j>=0)[g.hands[0].assist[i],g.decks[0].assist[j]]=[g.decks[0].assist[j],id];}seen.add(R.style(g.hands[0].assist[i]));}
 if(g.hands[0].main.every(id=>D.legalAction(g,id))){let j=g.decks[0].main.findIndex(id=>!D.legalAction(g,id));if(j>=0)[g.hands[0].main[0],g.decks[0].main[j]]=[g.decks[0].main[j],g.hands[0].main[0]];}
 if(id==='mix'){
  const hand=g.hands[0].main,deck=g.decks[0].main;
  const swap=(i,j)=>{if(i>=0&&j>=0)[hand[i],deck[j]]=[deck[j],hand[i]]};
  for(let i=0;i<hand.length;i++)if(D.legalAction(g,hand[i]))swap(i,deck.findIndex(x=>!D.legalAction(g,x)));
  const families=config.returning?[]:['contact','power','wait','push'];
  for(const family of families){
   const held=hand.map(x=>G.META[x].family);
   if(!held.includes(family))swap(held.findIndex((f,i)=>held.indexOf(f)!==i||!families.includes(f)),deck.findIndex(x=>G.META[x].family===family));
  }
 }
 if(config.hero)g.demo.hero=JSON.parse(JSON.stringify(config.hero));
 if(Number.isInteger(config.episode)){
  if(config.cup)g.demo.cup={...config.cup};g.demo.saturday=true;g.demo.previous87=config.previous87;g.demo.season=config.season||1;g.demo.defend=!!config.defend;g.demo.episode=config.episode;g.demo.path=(config.path||[]).slice();
  prepareSchool89(g);
  const a=scenario(g.demo.episode);
  g.attack=a.attack;
  const family=['contact','contact','steal','wait','power','push','contact','clutch'][config.episode];
  const hand=g.hands[0].main,deck=g.decks[0].main;
  const match=x=>G.META[x].family===family;
  const j=deck.findIndex(match);
  if(!hand.some(match)&&j>=0)[hand[4],deck[j]]=[deck[j],hand[4]];
  g.inning=a.inning;g.score=[a.ours,a.theirs];g.outs=a.outs;
  g.bases=[1,2,3].map(n=>a.bases.includes(String(n))?{id:'start'+n,name:'주자',order:n}:null);
 }
 g.demo.system=Object.hasOwn(R.systems,config.system)?config.system:'mix';
 // Move an existing specialty card into the opening five. Keep the scenario card in slot 5.
 const fav=R.systems[g.demo.system][2];
 if(fav.length){
  const hand=g.hands[0].main,deck=g.decks[0].main;
  const matches=x=>fav.includes(G.base(g.demo.system==='arm'?G.PAIRS[x]:x))&&!D.legalAction(g,x);
  const j=deck.findIndex(matches);
  if(j>=0&&!hand.some(matches))[hand[0],deck[j]]=[deck[j],hand[0]];
 }
 D.plan(g);return g;}
function opening(g){return ['main','assist'].flatMap(pool=>g.hands[0][pool].map(id=>({pool,id,side:D.side(g,0)})));}
function refill(g){if(g.phase==='over')return[];return ['main','assist'].filter(pool=>g.drawn[0][pool]>0).map(pool=>({pool,id:g.hands[0][pool].at(-1),side:D.side(g,0)}));}
function discarded(g){return ['main','assist'].flatMap(pool=>{let pick=g.last.picks[0],id=pool==='main'?pick.id:pick.help;return !g.drawn[0][pool]||R.isBasic(id)?[]:[{pool,id,side:g.last.attack===0?0:1}];});}
function wrapUp(g){let score=Number.isInteger(g.winner)?(g.winner===0?1:-1):g.score[0]-g.score[1];return{title:(g.suddenDeath?'승부결정전 · ':'')+(score>0?'우리 팀 승리':score<0?'우리 팀 패배':'무승부'),line:theme(g.demo?.theme).name+' · 경기 종료'};}
const schools=['솔여울고','노을강고','새온고','해솔고','화양고','한별고','해원고','다온고','가람고','무등빛고'];
function school(i,name){
 if(!name||name==='우리 팀')return schools[i]||'우리 학교';
 const short=String(name).replace(/고등학교$/,'고');
 return short.endsWith('고')?short:short+'고';
}
function opponent(i){return (['서울','서울','서울','인천','수원','대구','부산','창원','대전','광주'][i]||'')+' '+school(i)}
const API={chapter87,rounds,school,opponent,scenario,stakes,story,THEMES,INTRO,highlights,theme,pools,create,opening,refill,discarded,wrapUp};if(typeof module!=='undefined')module.exports=API;else root.Neighborhood=API;
})(typeof window!=='undefined'?window:globalThis);
