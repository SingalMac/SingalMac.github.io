'use strict';
window.League=(()=>{
 const N=window.Neighborhood,key='matchday-league-1';
 const titles=['동네 친선전','구 대항전','지역 리그','전국 준결승','전국 결승'];
 const frames=[['기본',0],['선셋',2],['오로라',4],['골든 글러브',7],['첫 호흡',0,1],['키스톤 콤비',0,8],['원 팀',0,24]];
 let data={episodes:0,path:[],endings:[],links:0,journal:[],wins:0,games:0,stars:0,frames:[0],frame:0,stats:{},decks:{},released:[],owned:[],last:null};
 try{Object.assign(data,JSON.parse(localStorage.getItem(key))||{})}catch{}
 if(!data.tactics){
  data.team={name:'우리 팀',stats:data.hero?.stats||[0,0,0,0],earned:data.hero?.earned||0};
  if(data.last)delete data.last.entry;data.oldJournal=data.journal;data.journal=[];data.released=[];data.tactics=true;
 }
 if(!data.saturday){
  data.previousSeries=data.journal;data.episodes=0;data.path=[];data.endings=[];data.journal=[];
  if(data.last)delete data.last.entry;
  data.saturday=true;
 }
 data.coins??=0;
 if(!data.grades){
  data.grades={};
  for(const id of G.ALL){
   const st=data.stats[id]||{};
   data.grades[id]=[0,1].map(side=>R.career(id,side,st).level);
  }
 }
 function book(){
  const out={coinRules:true};
  for(const id of G.ALL)out[id]={grades:data.grades[id].slice()};
  return out;
 }
 const baseCards=new Set(G.DECK),special=G.SPECIAL;
 data.copies??={};
 if(!data.fullPack){
  const oldOwned=new Set(data.owned);
  for(const id of special){
   const src=G.source(id);
   data.grades[id]??=oldOwned.has(src)?data.grades[src].slice():[0,0];
   if(oldOwned.has(src)&&!data.owned.includes(id))data.owned.push(id);
  }
  for(const [theme,cards] of Object.entries(data.decks)){
   if(cards.length===60)continue;
   const first=cards.map(id=>oldOwned.has(id)&&special.includes('ex_'+id)?'ex_'+id:id);
   const used=new Set(first.map(G.source));
   data.decks[theme]=[...first,...G.DECK.filter(id=>!used.has(id))];
  }
  data.fullPack=true;
 }
 function owns(id){return baseCards.has(id)||data.owned.includes(id)||Object.values(data.decks).some(deck=>deck.includes(id))}
 function copies(id){return data.copies[id]||0}
 function level(id){return Math.min(...data.grades[id])}
 function enhance(id,expected){
  if(!owns(id)||!copies(id)||level(id)!==expected||expected>=3)return false;
  data.copies[id]--;
  data.grades[id]=data.grades[id].map(x=>Math.min(3,x+1));
  persist();return true;
 }
 function drawPack(theme,random=Math.random){
  if(data.coins<100)return false;
  const pick=pool=>pool[Math.floor(random()*pool.length)];
  const main=info(0,theme).main;
  const ids=[pick(main),...Array.from({length:2},()=>pick(random()<.25?special:[...baseCards]))];
  data.coins-=100;
  data.lastPack=ids.map(id=>{
   if(!owns(id)){data.owned.push(id);return {id,kind:'신규'}}
   if(copies(id)+level(id)>=3){data.coins+=20;return {id,kind:'+20코인'}}
   data.copies[id]=copies(id)+1;
   return {id,kind:'중복 +1'};
  });
  persist();return true;
 }
 function payFree(game){
  if(game.demo||game.practice||game.phase!=='over'||!game.coinId)return 0;
  const amount=game.winner===0?150:100;
  if(data.freePaid!==game.coinId){data.freePaid=game.coinId;data.coins+=amount;persist()}
  return amount;
 }
 function persist(){
  document.documentElement?.setAttribute('data-kit',data.frame);
  try{localStorage.setItem(key,JSON.stringify(data))}catch{toast('저장 공간을 확인해 주세요.')}
 }
 function heroName(id,side){return R.info(id,side).name}
 function saveHero(name,stats){
  name=String(name).normalize('NFC').trim();
  if(name!=='우리 팀'&&!/^[가-힣a-zA-Z0-9]{1,10}$/.test(name))return false;
  const earned=data.team?.earned||0;
  if(!Array.isArray(stats)||stats.length!==4||!stats.every(x=>Number.isInteger(x)&&x>=0&&x<=8)||stats.reduce((a,b)=>a+b,0)>6+earned)return false;
  data.team={...data.team,name,stats:stats.slice(),earned};persist();return true;
 }
 data.pennants??=[];
 data.objectives??={};
 if(!Object.hasOwn(data,'cup')){
  const old=data.journal[0];
  data.cup=old?.summer&&old.level===4&&old.wins>=3&&data.episodes%5===0?
   {season:old.season,round:0,wins:0,rival:old.rival}:null;
 }
 data.systems??={};
 data.legends??={};
 const feats=[
  ['철벽 수비','우승 후 무실점 승리',2,100],
  ['발로 만든 승리','우승 후 도루에 성공하고 승리',3,150],
  ['세 가지 야구','우승 후 서로 다른 덱 전술로 승리',3,200],
  ['왕조','전국대회 통산 우승',3,300]
 ];
 function legacy(club,name){
  const key=schoolKey(club,name),titles=Object.values(data.hall[key]?.years||{}).filter(y=>y.crown).length;
  const row=data.legends[key]||{clean:0,running:0,styles:[],claimed:[]};
  return {key,titles,row,values:[row.clean,row.running,row.styles.length,titles]};
 }
 function goals(club){
  const {titles,row,values}=legacy(club,data.team.name);
  if(!titles)return '';
  return '<section class="goals75"><b>우승 그다음 여름 · '+row.claimed.length+'/4</b>'+feats.map(([name,label,n,amount],i)=>
   '<div><span>'+name+' · '+Math.min(n,values[i])+'/'+n+'</span><strong>'+(row.claimed.includes(i)?'획득 완료':'+'+amount+' 코인')+'</strong><small>'+label+'</small><progress max="'+n+'" value="'+values[i]+'"></progress></div>').join('')+'</section>';
 }
 function rewardLegacy(e,game,prizes){
  const {key,row,titles}=legacy(e.club,e.team);
  if(!titles)return;
  data.legends[key]=row;
  if(e.won){
   if(!game.score[1])row.clean++;
   if(game.baseLog?.some(r=>!r.pickoff&&r.ok))row.running++;
   const system=game.demo.system||'mix';
   if(!row.styles.includes(system))row.styles.push(system);
  }
  const values=legacy(e.club,e.team).values;
  if(e.cup&&e.round===2&&e.won)values[3]++;
  feats.forEach(([name,,n,amount],i)=>{
   if(values[i]<n||row.claimed.includes(i))return;
   data.coins+=amount;row.claimed.push(i);prizes.push(name+' 달성 +'+amount+'코인');
  });
 }
 function setSystem(theme,id){
  if(!Object.hasOwn(R.systems,id))return;
  data.systems[theme]=id;persist();
 }
 const challenges=[
  ['한 경기 전술 연계 2회', (g,links)=>links>=2],
  ['한 경기 삼진 2개 잡기',g=>g.history.filter(x=>x.attack===1&&x.type==='K').length>=2],
  ['한 경기 장타 2개 치기',g=>g.history.filter(x=>!x.attack&&['2B','HR'].includes(x.type)).length>=2]
 ];
 function challenge(season){return challenges[(season-1)%challenges.length]}
 function bracket(club,cup){
  const rival=cup.rival===club?(club+5)%10:cup.rival;
  const offset=cup.season%2?6:1;
  const others=Array.from({length:10},(_,i)=>(club+offset+i)%10).filter(x=>x!==club&&x!==rival);
  return [others[0],others[1],rival];
 }
 function stage(){return data.episodes%5}
 function info(club,theme){
  const rival=(club+1+stage()+5*(Math.floor(data.episodes/5)%2))%10;
  const main=(data.decks[theme]||N.pools(data.legacyPacks?theme:'mix').main).slice();

  const cup=data.cup,season=cup?.season||1+Math.floor(data.episodes/5);
  const defend=data.pennants.some(p=>p.season===season-1);const prior=data.journal.find(e=>e.season===season-1&&e.club===club);
  const previous87=prior?{rival:prior.rival,won:prior.won,score:prior.score}:null;
  const extra={previous87,system:data.systems[theme]||'mix',season,defend,challenge:challenge(season)[0],achieved:!!data.objectives[season]};
  if(cup){
   const rivals=bracket(club,cup);
   return {...extra,cup:{...cup},rivals,episode:5+cup.round,path:[],hero:data.team,returning:true,rival:rivals[cup.round],career:book(),main,title:'전국대회 '+N.rounds[cup.round]};
  }
  return {...extra,episode:stage(),path:data.path,hero:data.team,returning:data.episodes>0,rival:rival===club?(club+5)%10:rival,career:book(),main,title:'제'+(stage()+1)+'차전'};
 }
 // Roll up the retained game log once, then update before the 100-game trim.
 function schoolKey(club,name){return JSON.stringify([club,N.school(club,name)])}
 function registerResult(e){
  if(!e?.summer||!Number.isInteger(e.club))return;
  const id=schoolKey(e.club,e.team),season=Number(e.season)||1;
  const team=data.hall[id]??={name:N.school(e.club,e.team),club:e.club,years:{}};
  const year=team.years[season]??={season,w:0,l:0,stage:0,hr:0,k:0,links:0};
  year[e.won?'w':'l']++;
  year.stage=Math.max(year.stage,e.cup?1+e.round+Number(e.won):e.level===4&&e.wins>=3?1:0);
  for(const k of ['hr','k','links'])year[k]+=e.box?.[k]||0;
  if(e.box)year.tracked=(year.tracked||0)+1;
  if(e.ending)year.end=e.ending;
  if(e.cup&&e.round===2&&e.won)year.crown=e.score;
 }
 if(!data.hall){
  data.hall={};
  for(const e of data.journal.slice().reverse())registerResult(e);
 }
 function standings(club,name){
  const id=schoolKey(club,name);
  const rows=Object.entries(data.hall).map(([key,t])=>{
   const years=Object.values(t.years).sort((a,b)=>b.season-a.season);
   const sum=k=>years.reduce((n,y)=>n+(y[k]||0),0);
   const titles=years.filter(y=>y.crown).length;
   const pts=sum('w')*3+sum('l')+sum('stage')*4+titles*15;
   const levels=[[0,'신생 야구부'],[8,'지역 기대주'],[20,'지역 강호'],[40,'전국 강호'],[75,'야구 명문']];
   const i=levels.filter(([p])=>pts>=p).length-1;
   return {...t,current:id===key,years,w:sum('w'),l:sum('l'),titles,pts,rank:levels[i][1],next:levels[i+1]?.[0]};
  });
  return rows.sort((a,b)=>b.titles-a.titles||b.pts-a.pts||b.w-a.w);
 }
 function settle(game){
  if(game.phase!=='over'||!game.demo)return;
  if(data.last?.id===game.demo.id)return data.last;
  const won=game.winner===0,level=game.demo.cup?5+game.demo.cup.round:stage(),stars=won?2:1;
  const unlocked=[],promotions=[];
  for(const e of game.history){
   if(e.rest)continue;
   const id=e.picks[0].id;
   if(!G.ALL.includes(id))continue;
   const stat=data.stats[id]??={used:0,hits:0,hr:0,k:0,steals:0};
   for(const k of ['used','hits','hr','k','steals'])stat[k]??=0;
   stat.used++;
   const add=k=>stat[k]=(stat[k]||0)+1;
   if(e.attack===0){
    if(['1B','2B','HR'].includes(e.type))stat.hits++;
    if(e.type==='HR')stat.hr++;
    if(e.steal?.type==='SB')stat.steals++;
    if(e.type==='BB')add('walks');
    if(e.type==='SAC')add('sacs');
    if(e.type==='SF')add('flies');
   }else{
    if(e.type==='K')stat.k++;
    if(['GB','DP'].includes(e.type))add('ground');
    if(e.type==='FO')add('flyOut');
    if(e.steal?.type==='CS')add('caught');
   }

  }
  for(const run of game.baseLog||[])for(const card of run.cards){
   if(card.pool!=='main')continue;
   const stat=data.stats[card.id]??={};
   stat.used=(stat.used||0)+1;
   const key=run.pickoff?'caught':'steals';
   if(run.ok)stat[key]=(stat[key]||0)+1;
  }
  const offers=[],coins=won?150:100;
  data.coins+=coins;
  let gain=0;
  if(data.team&&game.demo.hero){
   const h=data.team,played=game.history.filter(e=>!e.rest);
   const hits=played.filter(e=>!e.attack&&['1B','2B','HR'].includes(e.type)).length;
   const k=played.filter(e=>e.attack&&e.type==='K').length;
   gain=h.earned<16&&((h.games||0)+1)%2===0?1:0;
   h.earned+=gain;
   for(const [key,n] of Object.entries({games:1,plays:played.length,hits,k,hr:played.filter(e=>!e.attack&&e.type==='HR').length}))h[key]=(h[key]||0)+n;
  }
  const season=game.demo.cup?.season||1+Math.floor(data.episodes/5);
  const prizes=[];
  const entry=game.demo.saturday?N.story(game,level,season):null;
  if(game.demo.saturday){
   if(game.demo.cup){
    if(entry.final){
     if(won)data.pennants.push({season,team:entry.team,score:entry.score});
     data.cup=null;
    }else data.cup={...game.demo.cup,round:game.demo.cup.round+1,wins:entry.wins};
   }else{
    data.episodes++;data.path.push(won);
    if(level===4&&entry.wins>=3)data.cup={season,round:0,wins:0,rival:entry.rival};
   }
   if(level===4){if(!data.endings.includes(entry.ending))data.endings.push(entry.ending);data.path=[]}
   entry.box={hr:game.history.filter(e=>!e.rest&&!e.attack&&e.type==='HR'&&!e.decider).length,k:game.history.filter(e=>!e.rest&&e.attack===1&&e.type==='K'&&!e.decider).length,links:game.history.filter(e=>e.odds?.link).length};
   entry.system=game.demo.system||'mix';rewardLegacy(entry,game,prizes);
   registerResult(entry);
   data.journal.unshift(entry);
  }
  if(data.journal.length>100)data.journal.length=100;
  data.games++;data.stars+=stars;if(won)data.wins++;
  const links=game.history.filter(e=>e.odds?.link||e.odds?.stars?.some(x=>x.ours&&x.paired)||e.steal?.stars?.some(x=>x.ours&&x.paired)).length;
  data.links+=links;
  const bonus=entry&&!data.objectives[season]&&challenge(season)[1](game,links)?50:0;
  if(bonus){data.objectives[season]=challenge(season)[0];data.coins+=bonus;entry.challenge=challenge(season)[0]}
  if(game.demo.defend&&game.demo.cup?.round===2&&won){
   data.coins+=150;prizes.push('전국대회 연속 우승 +150코인');entry.repeat=true;
  }
  frames.forEach(([name,,goal],i)=>{
   if(goal&&data.links>=goal&&!data.frames.includes(i)){data.frames.push(i);prizes.push(name);if(!data.frame)data.frame=i}
  });
  data.last={id:game.demo.id,coins,bonus,links,prizes,won,stars,level,entry,gain,offers,unlocked,promotions,chosen:null};
  persist();return data.last;
 }
 function claim(id){
  let r=data.last;
  if(!r||r.chosen||!r.offers.includes(id))return;
  if(G.SPECIAL.includes('ex_'+id))id='ex_'+id;
  r.chosen=id;if(!data.owned.includes(id))data.owned.push(id);persist();
 }
 function swap(theme,index,id){
  let cards=info(0,theme).main.slice();

  if(!cards[index]||data.released.includes(id)||cards.includes(id)||!owns(id))return;
  cards[index]=id;
  if(cards.filter(x=>!['bunt','clutch','sf'].includes(G.base(x))).length<5){toast('주자 없이 쓸 수 있는 주력을 5장 이상 남겨 주세요.');return}
  data.decks[theme]=cards;persist();
 }
 function equip(i){
  if(!frames[i]||frames[i][2]&&!data.frames.includes(i))return;
  if(!data.frames.includes(i)){
   if(data.stars<frames[i][1])return;
   data.stars-=frames[i][1];data.frames.push(i);
  }
  data.frame=i;persist();
 }
 function rank(id,side=0){return '★'.repeat(data.grades[id]?.[side]||0)}
 const grades=['기본','★','★★','★★★'];
 const profile=(id,side)=>R.career(id,side,{...data.stats[id],grades:data.grades[id]});
 function bestSide(id){return Number(profile(id,1).level>profile(id,0).level)}
 function mini(id,attr,side=0,result=''){
  const st=data.stats[id];
  const lvl=attr==='disabled'?0:profile(id,side).level;
  return '<button class="lc-card" data-grade="'+lvl+'" data-rarity="'+(baseCards.has(id)?'base':'special')+'" '+attr+'><img loading="lazy" src="'+U.artwork(id,side).image+'" alt=""><b>'+heroName(id,side)+'</b><small>'+R.info(id,1-side).name+'</small><em>'+(result?result+' '+rank(id,side):(baseCards.has(id)?'일반':'특수')+' '+grades[lvl]+(copies(id)?' · ×'+copies(id):''))+'</em></button>';
 }
 function progress(r){
  if(!data.team)return '';
  const target=frames.find(f=>f[2]>data.links),bonus=r?.prizes?.length?'획득 · '+r.prizes.join(' / '):'전술 연계'+(r?' +'+(r.links||0):'');
  return '<div class="relay-track"><b>'+bonus+'</b><span>'+(target?target[0]+'　'+data.links+' / '+target[2]:'전용 프레임 완성 · '+data.links+'회')+'</span><progress max="'+(target?.[2]||24)+'" value="'+data.links+'"></progress></div>';
 }
 function board(s){
  const c=info(s.club,s.theme),t=B.TEAMS[c.rival];
  return '<div class="lc-board"><img src="'+t.emblem+'" alt=""><div><small>기록 '+(1+Math.floor(data.episodes/5))+' · '+(stage()+1)+' / 5　◆ '+data.stars+'</small><b>'+c.title+' · '+N.opponent(c.rival)+'</b><span>'+D.manager(c.rival)[0]+' 감독</span></div></div>'+progress();
 }
 function pending(){return data.last?.offers.length&&!data.last.chosen}
 function recruit(selected){
  const r=data.last;
  if(!pending())return '';
  let id=r.offers.includes(selected)?selected:r.offers[0];
  return '<h2>덱에 더할 전술 한 장</h2><div class="lc-grid">'+r.offers.map(x=>mini(x,'data-sign="'+x+'" aria-pressed="'+(id===x)+'"')).join('')+'</div><div class="lc-scout">'+[0,1].map(side=>{
   const c=R.info(id,side),cue=X.cue(id,side);
   return '<p><b>'+(side?'수비':'공격')+' · '+c.name+'　'+R.staminaSign(c.cost)+'</b><br>'+R.tactic(id,side).text+' · '+R.tactic(id,side).pair+' 조합 +3%p</p>';
  }).join('')+'</div>';
 }
 function finish(game,selected){
  const r=settle(game);
  let body='<div class="lc-summary" data-victory="'+(game.winner===0)+'"><small>'+(r.entry?.cup?'전국대회 '+N.rounds[r.entry.round]:'제'+(r.level+1)+'차전')+'　·　프레임 포인트 +'+r.stars+(r.coins?'　+'+r.coins+'코인':'')+'</small><h2>'+(r.entry?.ending?r.entry.ending:N.wrapUp(game).title)+'</h2><strong>'+game.score.join(' : ')+'</strong><p>'+N.highlights(game).map(h=>h.label+' '+h.value).join('　')+'</p></div>';
  body+=tacticalReview(game);

  if(r.bonus)body+='<div class="receipt">시즌 목표 달성 · '+r.entry.challenge+' · +50코인</div>';
  if(game.demo.hero&&data.team)body+='<div class="rookie-reward">'+N.school(game.clubs[0],data.team.name)+' · '+(r.gain?'훈련 포인트 +'+r.gain:data.team.earned>=16?'훈련 완료':'다음 경기 훈련 +1P')+'</div>';
  body+=progress(r);
  if(r.promotions?.length)body+='<div class="milestones">'+r.promotions.map(x=>{
   let c=profile(x.id,x.side);
   return '<button data-trophy="'+x.id+'" data-face="'+x.side+'" data-grade="'+c.level+'">'+grades[c.level]+' 승급 · '+heroName(x.id,x.side)+'　'+c.name+'</button>';
  }).join('')+'</div>';
  if(pending())body+=recruit(selected);
  else body+='<p class="lc-tip">보유 '+data.coins+'코인 · 카드 뽑기에서 새 전술을 얻으세요.</p>';
  return body;
 }
 function matchup86(id,side){
  const m=R.profile(id,side),ex=R.special86(id,side);
  return '<small>'+(side?'수비':'공격')+'　▲ '+m.strong+'　▼ '+m.weak+'</small>'+
   (ex?'<small>EX · '+ex.when+' → '+ex.name+' 최대 +'+ex.points+'%p</small>':'');
 }
 function showcase(id,side,preview){
  const c=profile(id,side),m=R.info(id,side),shown=preview??c.level;
  const lv=level(id),count=copies(id),have=owns(id);
  const boost=(face,lv)=>R.career(id,face).label+(lv?' +'+lv*2+'%p':' 기본');
  const label=!have?'뽑기로 획득':lv===3?'최고 강화':count?'동일 카드 1장으로 강화':'동일 카드 1장 필요';
  const number=String(G.ALL.indexOf(id)+1).padStart(2,'0');
  const tab=(n,label)=>'<button data-edition="'+n+'" aria-pressed="'+(shown===n)+'">'+label+'</button>';
  return '<section class="showcase"><div class="grade-tabs">'+grades.map((name,i)=>tab(i,name)).join('')+'</div>'+
   '<div class="trophy" data-rarity="'+(baseCards.has(id)?'base':'special')+'" data-grade="'+shown+'"><header><span>MD '+number+' / '+(side?'P':'B')+'</span><strong>'+['BASE','★','★★','★★★'][shown]+'</strong></header>'+
   '<div class="portrait"><img src="'+U.artwork(id,side).image+'" alt="'+m.name+'"></div><div class="plate"><strong>'+m.name+'</strong><span>'+boost(side,shown)+'</span></div></div>'+
   '<button class="turn-face" data-reverse="1">'+(side?'공격':'수비')+'면 보기</button>'+
   '<div class="grade-meter"><b>'+(baseCards.has(id)?'일반':'특수')+' · '+(have?grades[c.level]:'미보유')+'　중복 '+count+'장</b>'+
   '<span>'+(shown!==c.level?'미리보기 · ':'')+'공격 '+boost(0,preview??profile(id,0).level)+' / 수비 '+boost(1,preview??profile(id,1).level)+'</span>'+
   '<small>예선 · '+R.tactic(id,side).condition+' 추가 +'+shown+'%p</small>'+
   matchup86(id,side)+
   (!baseCards.has(id)?'<small>상성 열세 시 EX 차단 · '+R.tactic(id,side).pair+' 조합 시 체력 4 회복</small>':'')+
   '<b class="master-skill">'+(c.level===3?'발동 가능':'+3 해금')+' · 적중 회복</b><small>'+c.label+' 성공 시 체력 10 회복 (최대 100)</small>'+
   (lv<3&&have?'<small>강화 후　'+[0,1].map(f=>boost(f,Math.min(3,profile(id,f).level+1))).join(' / ')+'</small>':'')+
   '<button class="coin-buy" data-enhance="'+id+'" data-level="'+lv+'" '+(!have||lv===3||!count?'disabled':'')+'>'+label+'</button></div></section>';
 }
 function eligible(id){
  return data.owned.includes(id)&&!N.THEMES.some(t=>N.pools(t.id).main.includes(id)||data.decks[t.id]?.includes(id));
 }
 function release(id){
  if(!eligible(id))return;
  data.released=data.released.includes(id)?data.released.filter(x=>x!==id):[...data.released,id];
  persist();
 }
 function filters(s,list){
  const groups=[['all','전체'],['ex','EX'],['up','강화 가능'],['stars','강화됨']];
  const match=(id,k)=>k==='ex'?!baseCards.has(id):k==='up'?copies(id)>0:k==='stars'?data.grades[id].some(Boolean):true;
  const active=groups.some(([k])=>k===s.filter&&list.some(x=>match(x,k)))?s.filter:'all';
  const html='<div class="deck-filters">'+groups.map(([k,label])=>{
   const count=list.filter(id=>match(id,k)).length;
   return '<button data-filter="'+k+'" aria-pressed="'+(active===k)+'" '+(count?'':'disabled')+'>'+label+' '+count+'</button>';
  }).join('')+'</div>';
  return {html,items:list.filter(id=>match(id,active))};
 }
 function album(s){
  if(s.feature){
   const id=s.feature;
   return showcase(id,s.face,s.preview);
  }
  const cards=G.ALL.filter(owns);
  cards.sort((a,b)=>copies(b)-copies(a)||level(b)-level(a)||Number(baseCards.has(a))-Number(baseCards.has(b)));
  const wallet='<div class="wallet"><small>MY COLLECTION　'+cards.length+' / 102장</small><b>'+data.coins+'코인</b></div>';
  const tabs='<div class="market-tabs">'+[['owned','보유 · 강화'],['draw','카드 뽑기']].map(([v,t])=>'<button data-market="'+v+'" aria-pressed="'+((s.market||'owned')===v)+'">'+t+'</button>').join('')+'</div>';
  if(s.market==='draw'){
   const result=data.lastPack?'<div class="pack-result" role="status"><b>최근 뽑기</b><div class="lc-grid">'+data.lastPack.map(x=>mini(x.id,'data-trophy="'+x.id+'"',0,(baseCards.has(x.id)?'일반 ':'특수 ')+x.kind)).join('')+'</div></div>':'';
   return wallet+tabs+result+'<section class="pack-panel"><div class="pack-art" aria-hidden="true"><i></i><i>MD</i><i></i></div><h2>전술 카드 3장</h2><p>내 덱 중복 1장 확정<br>나머지 2장은 각각 일반 75% · 특수 25%</p><button class="coin-buy" data-pack="1" '+(data.coins<100?'disabled':'')+'>3장 뽑기 · 100코인</button><small>'+(data.coins<100?'경기를 끝내면 100~150코인을 받아요.':'일반 60종 · 특수 42종 / 종류별 균등 확률')+'<br>+3까지 필요한 수량을 넘으면 장당 20코인으로 교환됩니다.</small></section>';
  }
  const view=filters(s,cards);
  return wallet+tabs+'<p class="lc-tip">기본팩 주력 60장 · 보조 60장<br>같은 주력 1장으로 +1 강화 · +3에 적중 회복 해금</p>'+view.html+'<div class="lc-grid">'+view.items.map(id=>mini(id,'data-trophy="'+id+'"',bestSide(id))).join('')+'</div>';
 }
 function editor(s){
  let main=info(s.club,s.theme).main, bench=[...new Set([...data.owned.slice().reverse(),...baseCards])].filter(id=>!main.includes(id)&&!data.released.includes(id));
  const index=s.slot,id=main[index],stat=data.stats[id];
  let body='<div class="lc-tools"><b>'+N.theme(s.theme).name+' · 주력 60장</b><span>보유 '+G.ALL.filter(owns).length+'/102</span></div>';

  if(id){
   body+='<div class="lc-focus">'+mini(id,'data-slot-edit="-1"')+'<div><b>'+heroName(id,1)+'</b><p>'+matchup86(id,0)+'<br>'+matchup86(id,1)+'</p><p>'+profile(id,0).label+' +'+profile(id,0).points+'%p'+'</p><p>안타 '+(stat?.hits||0)+' · 홈런 '+(stat?.hr||0)+'<br>도루 '+(stat?.steals||0)+' · 탈삼진 '+(stat?.k||0)+'</p></div></div><button class="turn-face" data-trophy="'+id+'">카드 강화 · 등급 보기</button><h2>대신 넣을 카드</h2>';
   body+=bench.length?'<div class="lc-grid">'+bench.map(x=>mini(x,'data-in="'+x+'"')).join('')+'</div>':'<p class="lc-tip">카드 뽑기에서 특수 카드를 획득하면 교체할 수 있어요.</p>';
  }else{
   const current=info(s.club,s.theme).system;
   body+='<section class="systems75"><b>덱 전술</b><div>'+Object.entries(R.systems).map(([id,[label]])=>'<button data-system="'+id+'" aria-pressed="'+(id===current)+'">'+label+'</button>').join('')+'</div><p>'+R.systems[current][1]+'</p><small>선발전과 전국대회에 적용 · 보유 카드와 강화 유지</small></section>';
   const view=filters(s,main);
   body+='<p class="lc-tip">기본팩 주력 60장 · 보조 60장<br>뺄 주력을 누르고 대신 넣을 카드를 고르세요. 특수 EX는 추천 보조와 조합하면 체력 4를 회복해요.</p>'+view.html+'<div class="lc-grid">'+view.items.map(x=>mini(x,'data-slot-edit="'+main.indexOf(x)+'"',bestSide(x))).join('')+'</div>';
  }
  return body;
 }
 function shop(s){
  return '<h2>카드 프레임　◆ '+data.stars+'</h2><p class="lc-tip">승리 +2 · 패배 +1　/　성능은 그대로예요.</p><div class="lc-frames">'+frames.map(([name,cost,goal],i)=>{
   let owns=data.frames.includes(i);
   return '<div data-kit="'+i+'">'+mini(info(s.club,s.theme).main[0],'disabled')+'<b>'+name+'</b><button data-kit-buy="'+i+'" '+(data.frame===i||!owns&&(goal||data.stars<cost)?'disabled':'')+'>'+(data.frame===i?'장착 중':owns?'장착':goal?'연계 '+goal+'회':'◆ '+cost+' 교환')+'</button></div>';
  }).join('')+'</div>';
 }
 persist();
 function useDeck(theme){if(!data.legacyPacks&&theme!=='mix')return;data.active=theme;persist()}
 return {goals,setSystem,standings,book,drawPack,enhance,copies,owns,payFree,progress,saveHero,heroName,release,useDeck,album,profile,bestSide,pending,recruit,info,board,finish,editor,shop,claim,equip,swap,rank,data};
})();
