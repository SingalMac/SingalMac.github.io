'use strict';
const League=window.League;
const NK='matchday-neighborhood-v1',NRK='matchday-neighborhood-return-v1',N=window.Neighborhood;
let neighborhood=null,drawTimer,drawJob=0,drawBusy=false,paperAudio;
try{let stored=JSON.parse(localStorage.getItem(NK));if(stored?.v===1)neighborhood=stored}catch(e){}
const ne=id=>document.getElementById(id),safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function saveNeighborhood(){try{if(neighborhood)localStorage.setItem(NK,JSON.stringify(neighborhood));else localStorage.removeItem(NK)}catch(e){}}
function paperSound(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;paperAudio=window.SummerFX?window.SummerFX.context():new A();if(!paperAudio)return;paperAudio.resume().catch(()=>{});let o=paperAudio.createOscillator(),a=paperAudio.createGain(),t=paperAudio.currentTime;o.type='triangle';o.frequency.setValueAtTime(360,t);o.frequency.exponentialRampToValueAtTime(95,t+.09);a.gain.setValueAtTime(.035,t);a.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(a);a.connect(paperAudio.destination);o.start();o.stop(t+.11)}catch(e){}}
function neighborhoodActive(){return !!N&&!!neighborhood;}
function neighborhoodShow(){ne('neighborhood').showModal();renderNeighborhood();}
function startNeighborhood(){if(!N)return;if(neighborhood){ne('setup').close();if(neighborhood.phase==='playing')return;neighborhoodShow();return;}
 try{localStorage.setItem(NRK,JSON.stringify(g))}catch(e){}
 neighborhood={v:1,id:'first-'+seed(),club,phase:League?.pending()?'recruit':League?.data.games?'deck':'intro',step:0,theme:League?.data.active||'mix'};saveNeighborhood();ne('setup').close();neighborhoodShow();}
function leaveNeighborhood(){
 if(League)syncTeamName();

 ++drawJob;clearTimeout(drawTimer);drawBusy=false;let old;try{old=JSON.parse(localStorage.getItem(NRK));localStorage.removeItem(NRK)}catch(e){}neighborhood=null;saveNeighborhood();ne('neighborhood').close();ne('ending').close();++artToken;artReady=true;if(old?.v===8){g=D.upgrade(old);club=g.clubs[0];phase=g.awaiting?'result':'choose';selected={main:-1,assist:-1};activePool='main';save();render()}else newGame();club=selectedRegion();renderClubs();ne('setup').showModal();}
function nField(){let t=B.TEAMS[neighborhood.club];return '<div class="ne-field" aria-hidden="true"><div class="ne-floodlight left"></div><div class="ne-floodlight right"></div><div class="ne-fence"></div><div class="ne-turf">'+V.diamond([null,null,null])+'</div><img src="'+t.emblem+'" alt=""><span>'+safe(N.school(neighborhood.club,League?.data.team?.name))+' 야구부</span></div>';}
function nCards(cards,cls=''){return '<div class="ne-drawn '+cls+'">'+cards.map((c,i)=>'<button class="ne-drawn-card" data-ne-inspect="'+c.id+'" data-ne-pool="'+c.pool+'" data-ne-side="'+c.side+'" style="--deal:'+i+'" aria-label="'+safe(R.info(c.id,c.side,c.pool).name)+' 확대">'+'<span class="ne-card-flip"><span class="ne-card-front">'+V.card(c.id,c.side,c.pool,{hero:g.demo?.hero})+'</span><span class="ne-card-back" aria-hidden="true">'+V.back(c.pool)+'</span></span></button>').join('')+'</div>';}
function pointsLeft(h){return 6+h.earned-h.stats.reduce((a,b)=>a+b,0)}
function trainingRoom(h){
 const left=pointsLeft(h);
 return '<section class="training-room"><div class="rookie-id"><img src="'+B.TEAMS[neighborhood.club].emblem+'" alt="우리 팀"><div><b>TEAM　Lv.'+(1+Math.floor(h.earned/2))+'</b><label for="rookieName">학교 이름</label><input id="rookieName" maxlength="10" autocomplete="off" placeholder="예) 밤티고" value="'+safe(h.name==='우리 팀'?'':h.name)+'"><small>학교명 1~10자 · 고는 자동 표시</small></div></div>'+
 '<div class="rookie-record">'+(h.games||0)+'경기　'+(h.hits||0)+'안타　'+(h.hr||0)+'홈런　'+(h.k||0)+'탈삼진</div>'+
 '<div class="rookie-heading"><b>남은 훈련 포인트　'+left+'</b><button data-train="reset">다시 배분</button></div>'+
 R.training.map(([key,label],i)=>'<div class="rookie-row"><div><b>'+label+'</b> <small>+'+R.training87(h.stats,i)+'%p</small><meter min="0" max="8" value="'+h.stats[i]+'"></meter></div><button data-train="-1" data-idx="'+i+'" aria-label="'+label+' 빼기" '+(!h.stats[i]?'disabled':'')+'>−</button><strong>'+h.stats[i]+'</strong><button data-train="1" data-idx="'+i+'" aria-label="'+label+' 더하기" '+(!left||h.stats[i]>=8?'disabled':'')+'>+</button></div>').join('')+
 '<p>2경기마다 1P · 시작 6P + 훈련 16P<br>항목별 8P까지 · 1P당 최대 +0.4%p<br>기존 배분이 22P를 넘으면 비율을 유지해 22P 효과로 환산합니다.</p></section>';
}
function cupPanel(n,label){
 return '<img class="cup-still" loading="lazy" src="assets/story/cup-'+n+'.webp" alt="'+safe(label)+'">';
}
function lastSummer(e){
 if(!e.summer||e.chapter87)return '';
 const done=e.cup?e.final:e.level===4&&e.wins<3;
 if(!done&&e.level!==4)return '';
 const champ=e.cup&&e.round===2&&e.won;
 const chapter=champ?'흙 묻은 우승기':done?'불이 꺼진 더그아웃':'다시 만날 시간';
 const words=champ?'시상식이 끝나자 다온은 우승기를 준서에게 넘겼다. 내년엔 네가 들고 와. 준서는 고개를 끄덕이다가 깃대 뒤로 얼굴을 숨겼다.':done?'다들 떠난 뒤 준서가 벤치 끝에서 선배들의 이름표를 떼고 있었다. 다온이 제 것만 다시 붙였다. 다음 여름에도 한 자리쯤은 남겨 달라고.':'건우가 손목시계를 보여 줬다. 여섯 시 십 분. 초등학교 때는 이 시간이면 담장 너머로 공이 날아왔다. 오늘은 전국대회 대진표가 왔다.';
 const grad=champ?'우승 순간의 함성이 지나가고, 스피커에서 버스 맨 뒷자리의 코 고는 소리가 났다. 다온이었다. 졸업식장이 뒤집어졌다.':'은재가 틀어 준 녹음은 마지막 아웃에서 십 분 뒤에 시작됐다. “야, 버스 간다!” 열세 명의 웃음이 터졌다. 다온은 그제야 고개를 들었다.';
 return '<section class="echo-story">'+(!e.cup&&done?cupPanel(4,chapter):'')+'<b>'+chapter+'</b><p>'+words+'</p>'+(done?'<details><summary>졸업식 · 마지막 녹음 · 두 번의 신호</summary>'+cupPanel(5,'다시 골목에서 만난 친구들')+'<p>'+grad+'</p><p>식장을 나서자 공이 담장에 두 번 튀었다. 교복을 입은 건우가 글러브를 하나 더 들고 있었다.</p></details>':'')+'</section>';
}
function honours(d){
 const rows=League.standings(neighborhood.club,d.team.name);
 const current=rows.find(x=>x.current);
 const medals=rows.flatMap(x=>x.years.filter(y=>y.crown).map(y=>({season:y.season,school:x.name,score:y.crown})));
 const trophy='<svg viewBox="0 0 64 64" width="42" height="42" aria-hidden="true"><path fill="none" stroke="#eca846" stroke-width="5" d="M18 13H6q0 19 17 19M46 13h12q0 19-17 19"/><path fill="#ffcf62" d="M14 7h36q-1 28-15 31v10l11 4v5H18v-5l11-4V38Q15 35 14 7"/><path fill="#fff2c9" d="M32 12l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z"/></svg>';
 const title=current?current.rank+' · 명성 '+current.pts+(current.next?'　다음 등급까지 '+(current.next-current.pts):''):'첫 경기를 마치면 명성이 쌓여요';
 const cups=medals.sort((a,b)=>b.season-a.season).map(m=>'<div>'+trophy+'<b>'+safe(m.school)+'</b><span>'+m.season+'번째 여름 · '+safe(m.score)+'</span></div>').join('');
 return '<section class="hall"><small>명예의 전당　/　우리 학교</small><h2>'+safe(N.school(neighborhood.club,d.team.name))+'</h2><b>'+title+'</b>'+
 (cups?'<div class="cup-shelf">'+cups+'</div>':'')+
 rows.map((x,i)=>'<details '+(x.current?'open':'')+'><summary>'+(i+1)+'위　'+safe(B.TEAMS[x.club]?.region||'')+' '+safe(x.name)+'　'+x.w+'승 '+x.l+'패 · 우승 '+x.titles+'회</summary><small>'+x.rank+' · 명성 '+x.pts+'</small>'+x.years.map(y=>'<div class="year-line"><b>'+y.season+'번째 여름</b><span>'+y.w+'승 '+y.l+'패</span><strong>'+safe(y.end||'예선 진행 중')+'</strong></div>'+(y.tracked?'<small>상세 기록 '+y.tracked+'경기 · 홈런 '+y.hr+' · 탈삼진 '+y.k+' · 연계 '+y.links+'</small>':'')).join('')+'</details>').join('')+
 '<details><summary>명성 계산과 집계 범위</summary><p>승리 3점, 패배 1점. 시즌 최고 성적에 따라 8강부터 우승까지 4·8·12·16점, 우승 시 15점을 더 받아요. 같은 지역과 학교명으로 치른 리그 경기만 합산해요. 이전 시즌은 남아 있는 일지 기준이며 상세 기록은 이번 업데이트부터 집계해요.</p></details></section>';
}
function storyPage(e,full=false){
 if(e.summer&&e.season===1&&window.SummerComic){
  const stage=e.cup?'전국대회 '+N.rounds[e.round]:'선발전 '+(e.level+1)+'차전';
  return '<article class="diamond-page"><header><b>'+stage+' · '+(e.won?'승리':'패배')+'</b><span>'+safe(e.score)+(e.decider?' (승부결정전)':'')+'</span></header><small>'+safe(N.school(e.club,e.team))+' vs '+safe(N.opponent(e.rival))+'</small><div class="diamond-stat">'+safe(e.record)+'</div>'+(e.ending?'<strong>'+safe(e.ending)+'</strong>':'')+(full?'<button class="read-journal" data-replay94="'+e.level+'">제'+(e.level+1)+'화 · 경기 후 만화 읽기 ›</button>':'')+'</article>';
 }
 if(e.cup)return '<article class="diamond-page national-entry"><header><b>전국대회 '+N.rounds[e.round]+' · '+safe(e.ending)+'</b><span>'+safe(e.score)+'</span></header>'+
 '<small>'+e.season+'번째 여름 · '+safe(N.school(e.club,e.team))+' vs '+N.opponent(e.rival)+'</small>'+
 (full?cupPanel(e.round,e.title)+'<b>'+safe(e.title)+'</b><p>'+safe(e.scene)+'</p>':'')+
 (e.final?cupPanel(e.art,e.ending):'')+'<div class="diamond-stat">'+safe(e.record)+'</div><p>'+safe(e.end)+'</p>'+
 lastSummer(e)+'</article>';

 return '<article class="diamond-page"><header><b>'+safe(e.summer?N.school(e.club,e.team)+' vs '+N.opponent(e.rival):e.team)+' · '+(e.level+1)+'차전</b><span>'+safe(e.score)+' '+(e.won?'승':'패')+(e.decider?' (승부결정전)':'')+'</span></header>'+
 (full?'<small>'+(e.summer?'여름 예선 ':'이전 리그 ')+e.season+' · vs '+N.opponent(e.rival)+' · '+safe(e.title)+'</small><p>'+safe(e.brief)+'</p>':'')+
 (e.summer&&e.level===4?panel(5):full&&e.summer?panel(e.level):'')+(full&&e.scene?'<p>'+safe(e.scene)+'</p>':'')+
 '<div class="diamond-stat">'+safe(e.record)+'</div><p><b>'+e.wins+'승 '+(e.level+1-e.wins)+'패</b>　'+safe(e.end)+'</p>'+(e.summer&&e.ending?'<strong>'+safe(e.ending)+'</strong>':'')+lastSummer(e)+'</article>';
}
const summerCuts=[
 ['졸업식에 남길 소리','은재가 마이크를 내밀자 다온이 덕아웃을 가리켰다. 졸업식에 듣고 싶은 건 열세 명이 함께 웃는 이 소리였다.'],
 ['둘만 아는 휘파람','관중석의 건우가 휘파람을 두 번 불었다. 중학교 때 다온과 쓰던 견제 사인. 다온도 모르게 글러브를 두 번 쳤다.'],
 ['막내의 이름','준서가 타순표 맨 위에서 자기 이름을 찾았다. 오늘은 덕아웃에서 열두 명이 준서의 이름을 부른다.'],
 ['다시 내 쪽으로','어제 연습에서 땅볼을 놓친 준서가 내야를 바라봤다. 다온이 어깨에 손을 얹자 준서가 고개를 들었다. 다음 공도 자기 쪽으로 보내 달라고 했다.'],
 ['여섯 시 십 분','건우가 글러브를 두 번 두드렸다. 어릴 적 담장에 공을 두 번 튀기던 그 신호다. 다온이 배트 끝으로 홈을 두 번 쳤다.'],
 ['그해 여름의 시작','저녁 여섯 시 십 분이면 둘은 어김없이 이 골목에서 만났다.']
];
function panel(n,cut){
 return '<div class="summer-frame" role="img" aria-label="'+(cut?.title||summerCuts[n][0])+'" style="background-position:'+(n%2?99.5:.5)+'% '+[.25,50,99.75][Math.floor(n/2)]+'%"></div>';
}
function routeMap(cfg){
 const cities=Array.from({length:5},(_,i)=>{
  const opponent=(neighborhood.club+1+i+5*(Math.floor(League.data.episodes/5)%2))%10;
  const j=opponent===neighborhood.club?(neighborhood.club+5)%10:opponent;
  const name=N.opponent(j).split(' ').at(-1);
  const result=i<cfg.episode?(cfg.path[i]?'win':'loss'):i===cfg.episode?'current':'future';
  const symbol=({win:'승',loss:'패',current:'▶',future:i+1})[result];
  return '<li class="'+result+'" '+(result==='current'?'aria-current="step"':'')+'><b>'+symbol+'</b><span>'+name+'</span></li>';
 });
 return '<ol class="league-route" aria-label="선발전 일정">'+cities.join('')+'</ol>';
}
function objective(cfg){
 const team=window.CardDuel.school89(cfg.rival);
 const report='<small class="scout-report">공격 · '+team.bat+'　수비 · '+team.arm+
  (cfg.cup&&cfg.season>=4?'<br>상성 승리(무지시) 또는 작전 적중 후 '+Math.min(4,1+Math.floor(cfg.season/3))+'턴 동안 사기 +12%p':'')+
  (cfg.defend?' · 연속 우승 +150코인':'')+'</small>';
 const rival=R.school87(cfg.season,cfg.episode,cfg.rival);
 return '<small class="scout-report">'+rival.label+' Lv.'+rival.level+' · 상대 보정 최대 +'+rival.points+'%p · 9회 +4%p</small>'+report+'<div class="season-task"><span>여름 '+cfg.season+' · '+cfg.challenge+'</span><b>'+(cfg.achieved?'달성 ✓':'+50코인')+'</b></div>';
}
function cupScene(cfg){
 const a={...N.scenario(cfg.episode),...N.chapter87(cfg)},n=cfg.cup.round;
 const path=N.rounds.map((name,i)=>'<li class="'+(i<n?'win':i===n?'current':'future')+'"><b>'+(i<n?'승':i===n?'▶':i+1)+'</b><span>'+name+' · '+N.opponent(cfg.rivals[i]).split(' ').at(-1)+'</span></li>').join('');
 return '<section class="series school-series cup-series"><div class="summer-meta"><b>전국대회　'+N.rounds[n]+'</b><span>단판 승부 · '+League.data.coins+'코인</span></div><ol class="league-route" aria-label="전국대회 대진">'+path+'</ol>'+
 '<figure class="summer-print">'+cupPanel(n,a.title)+'<figcaption class="summer-caption"><b>'+a.title+'</b><span>'+safe(a.scene)+'</span></figcaption></figure>'+
 '<div class="school-match"><button data-ne-action="train">'+safe(N.school(neighborhood.club,cfg.hero.name))+' ✎</button><strong>'+a.ours+' : '+a.theirs+'</strong><b>'+N.opponent(cfg.rival)+'</b></div>'+
 '<div class="summer-status">'+'8~9회 · 무사 주자 없음'+'</div><small class="summer-goal">'+a.line+'</small>'+objective(cfg)+'</section>';
}
function nextScene(cfg){
 if(cfg.cup)return cupScene(cfg);

 const n=cfg.episode,a=N.scenario(n),wins=cfg.path.filter(Boolean).length;
 const cut=N.chapter87(cfg);
 const school=safe(N.school(neighborhood.club,cfg.hero.name));
 return '<section class="series school-series"><div class="summer-meta"><b>토요리그 선발전　'+(n+1)+' / 5</b><span>'+wins+'승 '+(n-wins)+'패　·　'+League.data.coins+'코인</span></div>'+
 routeMap(cfg)+'<figure class="summer-print">'+panel(n,cut)+'<figcaption class="summer-caption"><b>'+(cut?.title||summerCuts[n][0])+'</b><span>'+safe(cut?.scene||summerCuts[n][1])+'</span></figcaption></figure>'+
 '<div class="school-match"><button data-ne-action="train" aria-label="우리 학교명 변경 및 훈련">'+school+' ✎</button><strong>'+a.ours+' : '+a.theirs+'</strong><b>'+N.opponent(cfg.rival)+'</b></div>'+
 '<div class="summer-status">'+'8~9회 · 무사 주자 없음'+'</div>'+
 '<small class="summer-goal">'+(n?N.stakes(cfg.path):'5경기 중 3승이면 전국대회에 진출합니다.')+'</small>'+objective(cfg)+'</section>';
}
function journal(){
 const d=League.data;
 return '<div class="book-pages">'+League.goals(neighborhood.club)+honours(d)+'<h2>'+safe(N.school(neighborhood.club,d.team.name))+' · 야구부 녹음 일지</h2>'+(d.pennants.length?'<div class="honours">전국대회 우승　'+d.pennants.length+'회 · '+d.pennants.map(x=>x.season+'번째 여름').join(' · ')+'</div>':'')+(d.journal.map(e=>storyPage(e,true)).join('')||'<p>첫 경기가 끝나면 이곳에 결과가 남아요.</p>')+'</div>';
}
function renderNeighborhood(){if(!neighborhood)return;let s=neighborhood,body='',buttons='';ne('neStep').textContent=({journal:'명예의 전당 · 기록장',hero:'팀 훈련',intro:'고교야구 · 토요리그 선발전',deck:'다음 경기',draw:'첫 카드',opening:'내 첫 카드',matchup:'경기 준비',refill:'카드 뽑기',complete:'경기 종료',recruit:'전술 보상',album:'전술 카드',editor:'덱 편집',shop:'클럽하우스'})[s.phase]||'첫 원정';
 if(s.phase==='intro'){let scene=N.INTRO[0];body='<figure class="ne-opening-scene"><img src="'+scene.image+'" alt="고교 야구부 덕아웃" width="1280" height="720" decoding="async" loading="eager"></figure><div class="ne-opening-copy"><small>'+scene.place+'</small><h2>'+scene.title+'</h2><p>'+scene.caption+'</p></div>';buttons='<button class="primary" data-ne-action="advance">'+scene.button+'</button>';}
 if(s.phase==='deck'){body=nField();buttons='<button class="primary" data-ne-action="confirm">첫 카드 뽑기</button>';}
 if(s.phase==='draw'){body=nField()+'<h2>첫 카드를 뽑아보자.</h2><button class="ne-deck-stack" data-ne-action="draw" aria-label="덱에서 주력 5장 보조 3장 뽑기">'+V.back('main')+'<span>덱을 눌러 뽑기</span></button><p class="ne-caption">주력 5장 · 보조 3장</p>';}
 if(s.phase==='opening'){body='<h2>'+safe(mySchool())+' vs '+otherSchool()+'</h2>'+nCards(N.opening(g),'opening-fan');buttons='<button class="primary" data-ne-action="play">'+(Number.isInteger(g.demo.episode)?N.scenario(g.demo.episode).brief:'경기 시작')+'</button>';}
 if(s.phase==='matchup'){let ours=B.TEAMS[g.clubs[0]],rival=B.TEAMS[g.clubs[1]],trait=R.teamTraits.get(g.clubs[1]);body='<div class="ne-versus"><div><img src="'+ours.emblem+'" alt=""><b>'+safe(mySchool())+'</b></div><strong>VS</strong><div><img src="'+rival.emblem+'" alt=""><b>'+otherSchool()+'</b></div></div><h2>고교야구 · 토요리그 선발전</h2><p class="ne-caption">2이닝 예선 · 상대 특성: '+safe(trait.name)+'</p>';buttons='<button class="primary" data-ne-action="play">플레이볼!</button>';}
 if(s.phase==='refill'){let disc=N.discarded(g);body='<div class="ne-discard"><span>사용한 카드</span>'+disc.map(c=>'<div>'+V.card(c.id,c.side,c.pool,{hero:g.demo?.hero})+'</div>').join('')+'</div><h2>다음 카드를 뽑았다.</h2>'+nCards(N.refill(g),'refill-fan');buttons='<button class="primary" data-ne-action="receive">카드 받기</button>';}
 if(s.phase==='complete'){let result=N.wrapUp(g);body=nField()+'<h2>'+result.title+'</h2><div class="ne-final-score">'+g.score[0]+' <small>:</small> '+g.score[1]+'</div><p class="ne-caption">'+B.TEAMS[g.clubs[0]].region+' · '+otherSchool()+' / 2이닝</p>'+'<div class="ne-highlights">'+N.highlights(g).map(x=>'<div><strong>'+x.value+'</strong><span>'+x.label+'</span></div>').join('')+'</div>';buttons='<button class="primary" data-ne-action="retry">다른 덱으로 다시 한 판</button><button class="ne-secondary" data-ne-action="records">경기 기록</button><button class="ne-subtle" data-ne-action="leave">지역 선택으로</button>';}
 if(League){
  const cfg=League.info(s.club,s.theme);
  const btn=(act,label,primary=false)=>'<button class="'+(primary?'primary':'ne-secondary')+'" data-ne-action="'+act+'">'+label+'</button>';
  const hero=League.data.team;
  const trainBtn=()=>btn('train','팀 훈련 '+pointsLeft(hero)+'P');
  if(s.phase==='journal'){
   body=journal();buttons=btn('closeJournal',s.bookFrom==='complete'?'경기 결과로':'다음 경기로',true);
  }
  if(s.phase==='hero'){
   body=trainingRoom(s.draft);
   buttons=btn('trainBack','돌아가기')+btn('register','학교명·훈련 저장',true);
  }
  if(s.phase==='intro'||s.phase==='deck'){
   ne('neStep').textContent=cfg.cup?'전국대회 · '+N.rounds[cfg.cup.round]:'토요리그 선발전';
   body=nextScene(cfg)+'<button class="style75" data-ne-action="editor">덱 전술 · '+R.systems[cfg.system][0]+'　›</button>';
   if(League.goals(s.club))body+='<button class="style75" data-ne-action="journal">우승 이후 도전　›</button>';
   buttons=trainBtn()+btn('editor','덱 편집')+btn('album','뽑기 · 강화')+btn('journal','기록장')+btn('shop','프레임')+btn('confirm',N.scenario(cfg.episode).half+(N.scenario(cfg.episode).attack?' · 수비 시작':' · 공격 시작'),true);
  }
  if(s.phase==='editor'||s.phase==='shop'){
   body=League[s.phase](s);
   buttons=btn(s.phase==='editor'&&s.slot>=0?'editor':'backdeck',s.phase==='editor'&&s.slot>=0?'교체 취소':'경기 준비로',true);
  }
  if(League.data.legacyPacks&&s.phase==='editor'&&!(s.slot>=0)){
   body='<div class="roster-tabs">'+N.THEMES.map(x=>'<button data-ne-theme="'+x.id+'" aria-pressed="'+(x.id===s.theme)+'">'+x.name+'</button>').join('')+'</div>'+body;
  }
  if(s.phase==='album'){
   body=League.album(s);
   if(s.feature&&s.notice)body='<div class="receipt" role="status">'+safe(s.notice)+'</div>'+body;
   delete s.notice;
   buttons=(!s.feature&&s.returnMarket!=='complete'?btn('editor','덱 편집'):'')+btn('albumBack',s.feature?(s.origin==='complete'?'경기 결과로':s.origin==='editor'?'덱 편집으로':'카드 목록'):s.returnMarket==='complete'?'경기 결과로':'경기 준비로',true);
  }
  if(s.phase==='matchup'){
   const m=D.manager(g.clubs[1]);
   body=body.slice(0,body.indexOf('<h2>'))+'<h2>'+cfg.title+'</h2><p class="lc-tip">'+m[0]+' 감독 · '+m[1]+'</p>';
  }
  if(s.phase==='complete'){
   body=League.finish(g,s.candidate);
   const r=League.data.last;
   if(r.entry)body=body.replace('</div>','</div>'+storyPage(r.entry)+'<button class="read-journal" data-ne-action="journal">명예의 전당 · 녹음 일지 ›</button>');
   buttons=(r.chosen||!r.offers.length?btn('retry',League.data.cup?'전국대회 '+N.rounds[League.data.cup.round]+' 준비':r.entry?.ending?'다음 여름 시작':'다음 경기 준비',true):'')+btn('album','뽑기 · 강화')+trainBtn()+btn('records','경기 기록')+btn('leave','지역 선택으로');
  }
  if(s.phase==='recruit')body=League.recruit(s.candidate);
  if(['complete','recruit'].includes(s.phase)&&League.pending()){
   const offers=League.data.last.offers;
   if(!offers.includes(s.candidate))s.candidate=offers[0];
   buttons=btn('claim',R.info(s.candidate,0).name+' 획득',true)+btn('leave','나중에 선택');
  }
 }
 if(ne('neBody').className!=='ne-body ne-phase-'+s.phase){
  ne('neBody').scrollTop=0;
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)ne('neBody').animate?.([{opacity:.45,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:185,easing:'ease-out'});
 }ne('neBody').className='ne-body ne-phase-'+s.phase;ne('neBody').innerHTML=body;ne('neActions').innerHTML=buttons;
 if(window.SummerComic&&League){
  const pre=['intro','deck'].includes(s.phase),post=s.phase==='complete'&&League.data.last?.entry;
  if(pre||post)window.SummerComic.mount(s,League.info(s.club,s.theme),post||null);
 }
 // Keep the actual purchase control and its level guard together in the fixed footer.
 const upgrade=s.phase==='album'&&s.feature&&ne('neBody').querySelector?.('[data-enhance]');
 if(upgrade){
  const back=ne('neActions').querySelector('[data-ne-action="albumBack"]');
  back.className='ne-secondary';
  upgrade.classList.add('primary');
  ne('neActions').append(upgrade);
 }
}
function prepareNeighborhood(){if(!neighborhood)return;let s=neighborhood;s.id='match-'+seed()+'-'+Date.now();g=N.create(seed(),s.club,s.theme,s.id,League?.info(s.club,s.theme));phase='choose';selected={main:-1,assist:-1};activePool='main';handArtKey='';++artToken;artReady=true;g.setupPending=false;s.phase='draw';s.seen=[];s.beat=null;save();saveNeighborhood();render();warmNextCards();}
async function revealOpening(){if(drawBusy||neighborhood?.phase!=='draw')return;drawBusy=true;let token=++drawJob;paperSound();ne('neActions').innerHTML='<span class="ne-loading" role="status">카드 준비 중</span>';try{if(C)await C.warm(handPaths());}finally{if(token!==drawJob)return;drawBusy=false;neighborhood.phase='opening';saveNeighborhood();renderNeighborhood();try{navigator.vibrate?.(18)}catch(e){}}}
function beginNeighborhoodRefill(){
 if(prefs.compact&&g.demo&&neighborhood?.phase==='playing'&&g.phase==='play'){
  const draws=N.refill(g);
  if(draws.length){
   const names=draws.map(c=>R.info(c.id,c.side,c.pool).name);
   toast('새 카드　'+names.join(' · '));
  }
  return false;
 }
if(!g.demo||!neighborhood||neighborhood.phase!=='playing')return false;let cards=N.refill(g);if(!cards.length)return false;neighborhood.phase='refill';neighborhood.beat=null;saveNeighborhood();neighborhoodShow();paperSound();let token=++drawJob;let ready=C?C.warm(handPaths()):Promise.resolve();ne('neBody').classList.add('art-pending');ready.finally(()=>{if(token!==drawJob)return;renderNeighborhood();ne('neBody').classList.remove('art-pending');drawTimer=setTimeout(()=>{if(token===drawJob)receiveNeighborhoodCards()},Math.round(1600/prefs.speed));});return true;}
function receiveNeighborhoodCards(){if(neighborhood?.phase!=='refill')return;clearTimeout(drawTimer);++drawJob;neighborhood.beat=null;neighborhood.phase='playing';g.awaiting=false;phase='choose';selected={main:-1,assist:-1};activePool='main';saveNeighborhood();save();ne('neighborhood').close();render();}
function completeNeighborhood(){if(!g.demo||!neighborhood)return false;neighborhood.phase='complete';saveNeighborhood();neighborhoodShow();return true;}
function neighborhoodAction(action){if(!neighborhood)return;let s=neighborhood;if(action==='journal'&&League){s.bookFrom=s.phase;s.phase='journal';}
 else if(action==='closeJournal'){s.phase=s.bookFrom||'deck';delete s.bookFrom;}
 else if(action==='train'&&League){
  s.from=s.phase;s.phase='hero';s.draft=JSON.parse(JSON.stringify(League.data.team||{name:'',earned:0,stats:[0,0,0,0]}));
 }else if(action==='register'||action==='trainBack'){
  if(s.phase!=='hero')return;
  if(action==='register'&&!League.saveHero(ne('rookieName').value.trim()||League.data.team.name,s.draft.stats)){
   ne('rookieName').focus();ne('rookieName').setCustomValidity('한글, 영문, 숫자로 1~10자를 입력하세요.');ne('rookieName').reportValidity();return;
  }
  if(action==='register')syncTeamName();
  s.phase=s.from;delete s.draft;delete s.from;

 }else if(action==='album'||action==='albumBack'){
  if(action==='album'){s.filter='all';s.market='draw';s.returnMarket=s.phase;s.phase='album'}else s.phase=s.feature?s.origin:(s.returnMarket||'deck');
  s.feature=null;s.preview=null;s.notice=null;ne('neBody').scrollTop=0;
 }else if(action==='claim'&&League?.pending()){League.claim(s.candidate);if(s.phase==='recruit')s.phase='deck';s.candidate=null;}else if(action==='editor'||action==='shop'||action==='backdeck'){s.filter='all';s.slot=-1;s.phase=action==='backdeck'?'deck':action;}else if(action==='advance'&&s.phase==='intro'){s.theme='mix';prepareNeighborhood();return revealOpening();}else if(action==='skip')s.phase='deck';else if(action==='confirm'&&['intro','deck'].includes(s.phase)){prepareNeighborhood();return revealOpening();}else if(action==='draw'){revealOpening();return;}else if(action==='matchup')s.phase='matchup';else if(action==='play'){s.phase='playing';saveNeighborhood();ne('neighborhood').close();render();return;}else if(action==='receive'){receiveNeighborhoodCards();return;}else if(action==='records'){records();return;}else if(action==='leave'){leaveNeighborhood();return;}else if(action==='retry'){s.phase='deck';}saveNeighborhood();renderNeighborhood();}
ne('neighborhood').oninput=e=>{
 if(e.target.id==='rookieName'&&neighborhood?.draft){
  e.target.setCustomValidity('');neighborhood.draft.name=e.target.value;saveNeighborhood();
 }
};
ne('neighborhood').onclick=e=>{
 const replay94=e.target.closest('[data-replay94]');
 if(replay94)return window.SummerComic.archive(Number(replay94.dataset.replay94));
 const system=e.target.closest('[data-system]');
 if(system&&neighborhood?.phase==='editor'){
  League.setSystem(neighborhood.theme,system.dataset.system);renderNeighborhood();return;
 }
 const filter=e.target.closest('[data-filter]');
 if(filter&&['editor','album'].includes(neighborhood?.phase)){
  neighborhood.filter=filter.dataset.filter;saveNeighborhood();renderNeighborhood();ne('neBody').scrollTop=0;return;
 }
 const market=e.target.closest('[data-market],[data-enhance],[data-pack]');
 if(market&&neighborhood?.phase==='album'){
  const s=neighborhood,d=market.dataset;let reward='';
  if(d.market){s.market=d.market;s.feature=null}
  else if(d.pack&&!s.feature&&s.market==='draw'){
   if(!League.drawPack(s.theme))return;reward='pack';
  }else if(d.enhance===s.feature&&League.enhance(d.enhance,Number(d.level))){
   s.preview=null;
   reward='upgrade';s.notice=Number(d.level)===2?'+3 완료 · 적중 회복 해금':'강화 완료 · 동일 카드 1장 사용';
  }
  saveNeighborhood();renderNeighborhood();ne('neBody').scrollTop=0;if(reward)window.SummerFX?.reward(reward);return;
 }
 const control=e.target.closest('[data-train]');
 if(control&&neighborhood?.phase==='hero'){
  const h=neighborhood.draft,i=Number(control.dataset.idx),delta=control.dataset.train;
  h.name=ne('rookieName').value;
  if(delta==='reset')h.stats.fill(0);
  else if((delta==='1'&&pointsLeft(h)&&h.stats[i]<8)||(delta==='-1'&&h.stats[i]>0)){h.stats[i]+=Number(delta);h.face=Number(i>=2)}
  const top=ne('neBody').scrollTop;saveNeighborhood();renderNeighborhood();ne('neBody').scrollTop=top;return;
 }
 const art=e.target.closest('[data-trophy],[data-edition],[data-reverse]');
 if(League&&art&&neighborhood){
  const s=neighborhood,d=art.dataset;
  if(d.trophy){
   s.origin=s.phase;s.phase='album';s.feature=d.trophy;
   s.face=d.face===undefined?League.bestSide(s.feature):+d.face;s.preview=null;
  }else if(d.reverse){s.face=1-s.face;s.preview=null}
  else s.preview=+d.edition;
  saveNeighborhood();renderNeighborhood();ne('neBody').scrollTop=0;return;
 }
 const b=e.target.closest('[data-contract],[data-sign],[data-slot-edit],[data-in],[data-kit-buy]');
 if(League&&b&&neighborhood){
  const s=neighborhood,d=b.dataset;
  if(d.contract&&s.phase==='album'&&s.feature===d.contract)League.release(d.contract);
  if(d.sign&&['complete','recruit'].includes(s.phase)){s.candidate=d.sign;saveNeighborhood();let top=ne('neBody').scrollTop;renderNeighborhood();ne('neBody').scrollTop=top;return;}
  if(d.slotEdit!==undefined&&s.phase==='editor')s.slot=+d.slotEdit;
  if(d.in&&s.phase==='editor'){League.swap(s.theme,s.slot,d.in);s.slot=-1;}
  if(d.kitBuy!==undefined&&s.phase==='shop')League.equip(+d.kitBuy);
  ne('neBody').scrollTop=0;saveNeighborhood();renderNeighborhood();return;
 }
 let t=e.target.closest('[data-ne-theme]'),a=e.target.closest('[data-ne-action]'),c=e.target.closest('[data-ne-inspect]');if(t&&neighborhood?.phase==='editor'){neighborhood.theme=t.dataset.neTheme;League?.useDeck(neighborhood.theme);saveNeighborhood();renderNeighborhood();}else if(a)neighborhoodAction(a.dataset.neAction);else if(c)inspect(c.dataset.neInspect,+c.dataset.neSide,c.dataset.nePool);};
if(League?.pending()&&!neighborhood)ne('demoBtn').textContent='스토리 · 전술 보상';
ne('neExit').onclick=leaveNeighborhood;ne('demoBtn').onclick=startNeighborhood;
function syncTeamName(){
 const pendingCup=League.data.cup;
 if(!League.pending()){
  ne('demoBtn').textContent=pendingCup?'전국대회 '+N.rounds[pendingCup.round]+' 이어하기':'고교야구 여름 예선';
  const sign=ne('setup').querySelector?.('.season-title b');
  if(sign)sign.innerHTML=pendingCup?'전국대회<br>'+N.rounds[pendingCup.round]:'토요리그 선발전<br>5경기 · 3승';
 }
 const name=League.data.team.name;
 ne('teamName').value=name==='우리 팀'?'':name;
 ne('nameStatus').textContent=name==='우리 팀'?'1~10자':'저장됨';
}
if(League){
 syncTeamName();
 if(g&&!g.demo)ne('ourName').textContent=mySchool();
 const field=ne('teamName');
 function saveName(){
  const name=field.value.trim();
  if(!name){syncTeamName();return true}
  if(!League.saveHero(name,League.data.team.stats)){
   field.setCustomValidity('한글, 영문, 숫자로 1~10자를 입력하세요.');field.reportValidity();return false;
  }
  syncTeamName();return true;
 }
 field.oninput=()=>{field.setCustomValidity('');ne('nameStatus').textContent=field.value.length+'/10'};
 field.onchange=saveName;
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&saveName())field.blur()};
 for(const id of ['demoBtn','startBtn']){
  const go=ne(id).onclick;
  ne(id).onclick=e=>{if(saveName())return go(e)};
 }
}
ne('neighborhood').addEventListener('cancel',e=>{e.preventDefault();});
if(neighborhood){if(neighborhood.phase==='hero'&&neighborhood.draft?.name===League?.data.hero?.name){neighborhood.draft.name=League.data.team.name}if(neighborhood.market==='buy')neighborhood.market='draw';if(League&&!League.data.games&&neighborhood.phase==='deck'){neighborhood.phase='intro';neighborhood.theme='mix'}neighborhood.beat=null;neighborhood.step=0;if(['journal','hero','intro','deck','editor','shop','recruit','album'].includes(neighborhood.phase)){ne('setup').close();neighborhoodShow();}else if(g.demo?.id===neighborhood.id){if(neighborhood.phase==='playing'&&g.phase==='over'&&!g.awaiting){completeNeighborhood();}else if(neighborhood.phase==='refill'){neighborhood.phase='playing';beginNeighborhoodRefill();}else if(neighborhood.phase!=='playing'){ne('setup').close();neighborhoodShow();}}else{neighborhood=null;saveNeighborhood();}}
