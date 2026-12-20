'use strict';
const G=window.Baseball?window.CardBattle:null,B=window.Baseball,D=window.CardDuel,U=window.CardUI,V=window.DuelView,R=window.DuelOdds,L=window.LiveBattle,X=window.PlayExperience,C=window.ImageCache,F=window.BattleFeedback,$=id=>document.getElementById(id),KEY='matchday-card-duel-v8';
const PREF_KEY='matchday-presentation-v1',PRACTICE_KEY='matchday-practice-return-v1';
let prefs={speed:1,compact:true},turnCompact=false;
try{let saved=JSON.parse(localStorage.getItem(PREF_KEY));if(saved)prefs={speed:saved.speed===2?2:1,compact:saved.compact!==false}}catch(e){}
let liveStart=0,liveStep=null,liveTween=null,liveShown='',artReady=true,artToken=0,handArtKey="",handArtJob=0,handReady=true,inspectArtJob=0,renderedHandHTML="";
function storePrefs(){try{localStorage.setItem(PREF_KEY,JSON.stringify(prefs))}catch(e){}}
function practiceError(pool,index){return X?X.lessonError(g,pool,index):''}
function pickoffReady79(){
 if(!g||g.attack!==1||pending()||g.practice)return false;
 const p=D.basePlan(g,selected);
 return !p.error&&p.cards.length>0;
}
function renderBaseBtn(){
 const b=$('baseBtn');
 b.hidden=!!(pending()||g.practice||g.suddenDeath||g.phase!=='play');
 if(b.hidden)return;
 const p=D.basePlan(g,selected);
 b.textContent=p.label+' '+p.left+'/3';b.disabled=!!p.error;
 b.title=p.error||p.label+' 성공 '+p.chance+'%';
 b.onclick=()=>{
  const plain=D.basePlan(g,{});
  const box=$('baseCall'),target=p.pickoff?p.i+1+'루 견제':p.i+2+'루 도루';
  box.innerHTML='<small>베이스 작전　·　'+p.left+'회 남음</small><h2>'+target+'</h2><strong>성공 '+p.chance+'%</strong><p>'+(p.cards.length?p.cards.map(c=>c.name).join(' + ')+' 적용<br>기본 '+plain.chance+'% → '+p.chance+'% · 사용한 카드만 교체':p.pickoff?'카드를 쓰지 않습니다.':'카드와 체력 소모 없이 시도합니다.')+'</p><p>'+(p.pickoff?'귀루 '+(100-p.chance-p.risk)+'% · 악송구 '+p.risk+'%<br>'+(p.fatigue?'실패 시 체력 −'+p.fatigue:'체력 소모 없음')+' · 악송구 시 '+(p.i===2?'1실점':'선두 주자 한 루 진루'):'실패하면 주자가 아웃됩니다.')+'<br>타순은 그대로입니다.</p><button id="baseBack">취소</button><button id="baseGo">룰렛 돌리기</button>';
  const benefit=p.pickoff?((p.i===0&&g.outs<2?'땅볼 병살 확률 상승 · ':'')+'홈 승부 시 상대 홈인 −15%p'):'컨택·밀어치기·적시타의 땅볼 40% → 단타 · 홈인 +10%p';
  box.innerHTML+='<p class="runTip80">'+(p.pickoff?'귀루해도':'성공하면')+' 다음 타석 · '+benefit+'</p>';
  const offer={};
  for(const pool of ['main','assist']){
   let high=0;
   g.hands[0][pool].forEach((id,i)=>{
    const card=D.basePlan(g,{[pool]:i}).cards[0];
    if(card&&(1+card.grade>high||1+card.grade===high&&i===selected[pool])){offer[pool]=i;high=1+card.grade}
   });
  }
  const best=D.basePlan(g,offer);
  if(best.chance>p.chance){
   box.innerHTML+='<button id="runBest80">'+best.cards.map(c=>c.name).join(' + ')+' 사용<br>'+p.label+' '+p.chance+'% → '+best.chance+'%'+(p.pickoff?' · 악송구 '+best.risk+'% · 실패 체력 −'+best.fatigue:'')+'</button>';
  }
  if(p.cards.length)box.innerHTML+='<button id="basePlain">카드 아끼기 · '+plain.chance+'%로 '+p.label+(p.pickoff?'<br>악송구 '+plain.risk+'% · 실패 시 체력 −'+plain.fatigue:'')+'</button>';
  if(p.pickoff&&p.cards.length){
   box.innerHTML+='<p>견제하면 타자와 승부하지 않아요.</p>';
   if(!D.selection(g,selected).error)box.innerHTML+='<button id="pitch79">견제 없이 타자에게 투구 · 안타 가능</button>';
   $('baseGo').textContent='주자 견제 · '+p.chance+'%';
   if(!D.selection(g,selected).error)$('pitch79').onclick=()=>{box.close();submit()};
  }
  if(best.chance>p.chance)$('runBest80').onclick=()=>runBase(offer,best);
  box.showModal();$('baseBack').onclick=()=>box.close();
  if(p.cards.length)$('basePlain').onclick=()=>runBase({},plain);
  $('baseGo').onclick=()=>runBase(selected,p);
  function runBase(choice,p){
   if(box.querySelector('.runDisk'))return;
   const e=D.basePlay(g,choice);
   for(const c of e.cards){if(selected[c.pool]===c.index)selected[c.pool]=-1;else if(selected[c.pool]>c.index)selected[c.pool]--}
   if(e.transition||e.outs===3||D.isChosen(selected.main)&&D.cardError(g,'main',selected.main,selected))selected={main:-1,assist:-1};
   save();armPark();
   const a=e.chance*3.6,stop=360-p.risk*3.6;
   box.innerHTML='<small>'+target+'　·　성공 '+p.chance+'%'+(p.pickoff?' · 🟡 악송구 '+p.risk+'%':'')+'</small><div class="runDisk" style="background:conic-gradient(#087a71 '+a+'deg,#aa3c55 0 '+stop+'deg,#f2b44a 0)"><b style="--a:'+a/2+'deg">성공</b><b style="--a:'+((stop+a)/2)+'deg">'+(p.pickoff?'귀루':'실패')+'</b></div><h2 id="runResult">승부 중…</h2><p id="runDesc"></p><button id="runDone" disabled>판정 중</button>';
   const disk=box.querySelector('.runDisk'),done=$('runDone');
   box.oncancel=ev=>ev.preventDefault();
   const start=performance.now(),duration=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?1:(prefs.speed===2?2150:4950);
   function spin(t){
    const u=Math.min(1,(t-start)/duration);
    const tick=Math.floor(X.wheelAngle(u,e.roll)/10);
    if(u>.72&&!disk._pulse){disk._pulse=true;tensionBeat(parkAudio,g.last,'wheel',u)}
    if(disk._tick!==tick||u===1){disk._tick=tick;wheelClick(u===1)}
    disk.style.transform='rotate('+X.wheelAngle(u,e.roll)+'deg)';
    if(u<1)return requestAnimationFrame(spin);
    window.Ballpark81?.call(parkAudio,e.pickoff?(e.wildThrow?'ERROR':e.ok?'PICK':'RETURN'):e.ok?'SB':'CS',e.ok,!!e.runs);
    $('runResult').textContent=e.wildThrow?'악송구!':e.label+(e.ok?' 성공!':' 실패');
    $('runDesc').textContent=(e.runs?'1실점':e.wildThrow?e.i+2+'루 진루':e.ok===e.pickoff?'태그 아웃':e.ok?e.i+2+'루 안착':'주자 귀루')+(e.loss?' · 체력 −'+e.loss:'')+' · '+e.outs+' OUT'+(!e.wildThrow&&e.ok!==e.pickoff?' · 다음 타석 '+benefit:'');
    done.disabled=false;done.textContent=g.phase==='over'?'경기 결과':e.transition||'타석으로';
    done.onclick=()=>{box.oncancel=null;box.close();activePool='main';if(g.phase==='over')ending();else{render();if(e.transition)toast('3아웃 · '+e.transition+' · 체력 +'+e.recovery)}};
   }
   requestAnimationFrame(spin);
  };
 };
}

function renderControls(){renderBaseBtn();
 const button=$('signalBtn');
 button.hidden=!!(pending()||g.practice||g.timeout||g.signal||g.phase!=='play'||selected.main<0||selected.assist<0||((g.signalsUsed||0)>=2&&!(g.attack&&!g.boostUsed&&!g.suddenDeath)));
 button.disabled=!handReady||!!D.selection(g,selected).error||D.needsRest(g,1);
 button.textContent='작전 지시 '+(2-(g.signalsUsed||0))+'/2';
 if((g.signalsUsed||0)>=2)button.textContent='고의사구';
 if(pickoffReady79()){
  const p=D.basePlan(g,selected);
  $('scouting').textContent='견제 성공률 '+D.basePlan(g,{}).chance+'% → '+p.chance+'%';
  $('drawNotice').textContent='남은 견제 '+p.left+'회';
  $('playBtn').disabled=!handReady;
  $('playBtn').textContent=(p.i+1)+'루 견제 · '+p.chance+'%';
  $('choice').innerHTML='<b>주자만 견제 · 타석 유지</b><p>귀루 '+(100-p.chance-p.risk)+'% · 악송구 '+p.risk+'% · 견제만으로 안타 없음</p>';
  if((g.signalsUsed||0)<2)button.textContent='투구 작전';
 }
 button.title='두 카드를 조합해 작전을 선택합니다';
 const ticket=$('boostBtn');
 ticket.hidden=!!(pending()||g.phase!=='play'||!g.swaps83||g.practice||g.signal||g.timeout);
 ticket.textContent='교체권 '+(g.swaps83||0);ticket.title='이번 경기 카드 한 장을 새로 뽑아요';
 ticket.disabled=!handReady;
 let active=pending()&&phase!=='result',lesson=X?.lesson(g);$('recordBtn').disabled=active;$('tempoBtn').textContent='연출 · '+(prefs.compact?'간결':'전체');$('tempoBtn').disabled=active;$('speedBtn').textContent=prefs.speed+'×';$('speedBtn').disabled=active;$('speedBtn').setAttribute('aria-label','연출 배속 '+prefs.speed+'배 · 눌러 변경');$('tempoBtn').setAttribute('aria-pressed',String(prefs.compact));$('tempoBtn').title='간결: 설명 구간을 줄여요. 2×는 카드 공개와 룰렛을 단축해요. 승부처는 조금 더 길게 보여요.';$('skipBtn').hidden=!active;$('skipBtn').disabled=!artReady;$('exitPracticeBtn').hidden=!g.practice&&!g.demo;$('exitPracticeBtn').textContent=g.demo?'스토리 나가기':'연습 나가기';$('lessonBanner').hidden=!lesson;
 if(!lesson&&g.suddenDeath&&!pending()){$('lessonBanner').hidden=false;$('lessonBanner').innerHTML='<b>9회 동점 · 마지막 카드 승부</b><span>출루·안타는 공격팀 승리, 아웃은 수비팀 승리</span>';}if(lesson)$('lessonBanner').innerHTML='<b>'+lesson.title+'</b><span>'+(pending()?(phase==='result'?practiceFeedback(): '연습 결과도 실제 확률로 정해져요. 성공과 실패 모두 다음 상황으로 이어져요.'):lesson.text)+'</span>';
 tools90();
 $('gameRoot').classList.toggle('in-practice',!!g.practice);$('gameRoot').style.setProperty('--wheel-duration',(X?X.wheelSeconds(g.last,turnCompact):5.4)+'s');
}
function practiceFeedback(){let e=g.last,step=g.practice.step;return step===0?'코스 적중으로 안타 확률을 높였어요. 실제 결과와 좋은 선택은 구분해 보세요.':step===1?'보조의 성향과 체력 비용을 확인했어요. 확률 변화는 기록에서도 볼 수 있어요.':'체력 20에서 '+e.staminaAfter[0]+'으로 회복했어요. 랜덤카드는 보유 카드를 소모하지 않으며 종류별 3회예요.';}
// Only presentation state lives here. Navigating never calls play or sample.
let held90=false,shown90='',timeline90;
function film90(){
 const e=g.last;
 if(timeline90?.e===e&&timeline90.compact===turnCompact)return timeline90;
 const frames=[],parts=X.chapters90(e);
 for(const w of X.revealWindows(e,turnCompact)){
  const list=w.phase==='matchup'&&parts.length?parts:[w.phase];
  list.forEach((name,i)=>frames.push({name,phase:w.phase,start:w.start+(w.end-w.start)*i/list.length,end:w.start+(w.end-w.start)*(i+1)/list.length}));
 }
 return timeline90={e,compact:turnCompact,frames};
}
function frameIndex90(){
 return film90().frames.findLastIndex(x=>elapsed>=x.start-1e-8);
}
function watching90(){return ['locked','main','attack-assist','assist','teams','matchup'].includes(phase)&&!!g?.last&&!g.last.rest}
function tools90(){
 const active=watching90();
 if(!active)held90=false;
 $('tempoBtn').hidden=$('speedBtn').hidden=active;
 for(const key of ['prev90','hold90','next90','wheel90']){
  $(key).hidden=!active;$(key).disabled=!artReady;
 }
 $('turnControls').classList.toggle('playing90',active);
 $('matchupReveal').classList.toggle('held90',held90);
 if(!active)return;
 $('skipBtn').hidden=true;
 $('exitPracticeBtn').hidden=true;
 const i=frameIndex90(),frames=film90().frames;
 $('hold90').textContent=held90?'▶ 계속':'Ⅱ 멈춤';
 $('hold90').setAttribute('aria-pressed',String(held90));
 $('prev90').disabled=!artReady||i<=0;
 $('next90').disabled=!artReady||i===frames.length-1;
 $('wheel90').textContent=i===frames.length-1?'룰렛 시작 ›':'스킵 → 룰렛';
 $('wheel90').title='카드 연출만 건너뛰고 룰렛을 돌립니다';
}
function toWheel90(){
 if(!watching90()||!artReady)return;
 elapsed=X.wheelWindow(g.last,turnCompact)[0];
 held90=false;phase='rolling';previous=0;render();scheduleBattle();
}
function step90(dir){
 if(!watching90()||!artReady)return;
 const w=film90().frames[frameIndex90()+dir];if(!w)return;
 phase=w.phase;elapsed=w.start;previous=0;held90=false;shown90='';render();scheduleBattle();
}
$('prev90').onclick=()=>step90(-1);
$('next90').onclick=()=>step90(1);
$('wheel90').onclick=toWheel90;
$('hold90').onclick=()=>{
 if(!watching90()||!artReady)return;
 held90=!held90;previous=0;tools90();if(!held90)scheduleBattle();
};
function map90(b){return Object.fromEntries(b.map(x=>[x.type,x.weight]))}
function total90(m,face){return Object.entries(m).reduce((s,[k,v])=>s+(D.success(k)!==!!face?v:0),0)/100}
function label90(k){return k==='1B'?'단타':G.N[k]||k}
function diff90(n){return (n>0?'+':'')+Number(n.toFixed(2))+'%p'}
function shifts90(a,b){
 return [...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>({k,n:((b[k]||0)-(a[k]||0))/100})).filter(x=>x.n).sort((x,y)=>Math.abs(y.n)-Math.abs(x.n));
}
function art90(e,i,help=false){
 const p=e.picks[i],f=e.attack^i,id=help?p.help:p.id;
 const m=R.info(id,f,help?'assist':'main'),art=help?U.supportArtwork(m.style,f):U.artwork(id,f);
 return '<div class="piece90" data-id="'+id+'"><img src="'+art.image+'" alt=""><small>'+(i?'상대':'나')+' · '+(help?'보조':'주력')+'</small><b>'+m.name+'</b></div>';
}
function scene90(board,e,i){
 const frames=film90().frames,w=frames[i],key=w.name,o=e.odds,t=o.stages.at(-1).replay90,d=o.duel84,c=o.command;
 const final=map90(o.buckets),teams=map90(o.stages.at(-2).buckets);
 const face=e.attack,me=e.picks[0],rival=e.picks[1],p=R.profile(me.id,face);
 const changes={situation:[teams,t.situation],combo:[t.situation,t.combo],pressure:[t.combo,t.pressure],edge:[t.pressure,t.edge],bench:[t.edge,t.bench],call:[t.bench,final]};
 const [a,b]=changes[key],from=total90(a,face),to=total90(b,face),delta=+(to-from).toFixed(2);
 const diff=shifts90(a,b),stars=o.stars||[];
 let head='',why='',mid='VS',help=false,tag='',accent='';
 const effects=(rows)=>rows.map(r=>(r.ours===false?'상대 ':'')+(r.text||'').replace(/^상대 /,'')).slice(0,3).join(' · ');
 const counts=o.stages.at(-1).counts90;
 const added=(end,start)=>stars.slice(stars.length-counts[end],stars.length-(counts[start]||0));
 const pressure=added('pressure','combo'),sideStars=added('bench','edge');
 if(key==='situation'){
  tag='경기 상황';head=o.duel?.name||'주자와 체력 반영';why=o.duel?.detail||baseText(e.before.bases)+' · '+e.before.outs+'아웃';
 }else if(key==='combo'){
  tag='카드 조합과 성장';help=true;mid='＋';
  const pair=stars.some(x=>x.paired&&x.ours);
  head=o.link?'앞 타석과 연계!':pair?'보조 조합 발동':o.plan?.trait||'카드 특성과 훈련';
  why=effects([...added('combo'),o.growth].filter(Boolean));
 }else if(key==='pressure'){
  tag='상대 학교와 체력';head=pressure.find(x=>x.ours===false)?.trait||'9회 체력 승부';why=effects(pressure);
 }else if(key==='edge'){
  const target=d?.foe||R.profile(rival.id,1-face)?.kind;
  tag='주력 상성';head=d?.result>0?'상성 승리':d?.result<0?'상성 열세':'상성 대등';
  if(d?.result){
   const match=stars.find(x=>x.trait===target+' 간파'||x.trait===target+'에 차단');
   const points=match?.points||0;
   why=(d.result>0?'▲ '+target+' 간파':'▼ '+target+'에 막힘')+' '+diff90(points*d.result)+(d.paired&&d.result>0?' · 조합 적용':'');
   const spot=+(delta-points*d.result-(d.exPoints||0)).toFixed(2);
   if(spot>0)why+=' · '+d.spot+' '+diff90(spot);
   if(d.exPoints)why+=' · EX '+d.exName+' '+diff90(d.exPoints);
   if(d.result<0&&c)why+=' · 지시 차단';
   accent=d.result>0?'strikeWin90':'strikeLoss90';mid='⚡';
  }else{
   why=(target?'상대 '+target+' · ':'')+(p?'내 강점 '+p.strong+' / 약점 '+p.weak:'상성 보정 없음');
   if(d?.spot)why+=' · '+d.spot+' '+diff90(delta);
  }
 }else if(key==='bench'){
  tag='추가 전술 효과';head=sideStars[0]?.trait||'팀 전술';why=effects(sideStars);
 }else if(key==='call'){
  tag='감독 지시 · '+c.name;head=c.text;
  mid=c.points?'＋':'×';accent=c.great?'strikeWin90':'';
  why=c.state==='blocked'?c.against+'에 막혀 작전 보너스 없음':c.state==='closed'?'이번 룰렛에 '+label90(c.target)+' 구간이 없어 지시 반환':'상대 '+c.against+' · '+label90(c.target)+' '+c.before.toFixed(2)+'% → '+c.after.toFixed(2)+'%';
  if(c.refund)why+=' · 지시 1회 반환';
 }
 const largest=diff.filter(x=>x.n>0)[0],loss=diff.filter(x=>x.n<0)[0];
 const flow=loss&&largest?'<span>'+label90(loss.k)+' '+diff90(loss.n)+'</span><i>››</i><b>'+label90(largest.k)+' '+diff90(largest.n)+'</b>':'확률 변화 없음';
 const context='<div class="pair90">'+art90(e,0)+'<i>'+mid+'</i>'+art90(e,help?0:1,help)+'</div>';
 const metric=e.decider?'승부 승률':face?'아웃 합계':'출루·희생 합계';
 board.className='matchup-overlay story90 '+accent+(delta<0?' loss90':'');
 board.dataset.swing='no';board.dataset.perfect='no';board.dataset.link='off';
 board.innerHTML='<div class="rail90" data-part="'+key+'"><div class="tag90"><span>'+String(i+1).padStart(2,'0')+' / '+frames.length+'</span>'+tag+'</div>'+context+
 '<div class="cap90"><strong>'+head+'</strong><div>'+why+'</div></div>'+
 '<div class="calc90"><div class="flow90">'+flow+'</div>'+
 '<div class="num90"><span>'+metric+'</span><b>'+from.toFixed(2)+'% → '+to.toFixed(2)+'%</b><em>'+(delta?diff90(delta):'유지')+'</em></div>'+
 '<div class="bar90" style="--src:'+from+'%;--end:'+to+'%"><i></i><b></b></div></div></div>';
 shown90=key;liveTween=null;
 if(parkAudio&&liveTurn===e){
  window.Ballpark81?.play(parkAudio,delta>0?'barrel':'mitt',delta?.48:.21,.22);
  if(accent==='strikeWin90')window.Ballpark81?.play(parkAudio,'roar',.62,.39,1.06);
 }
 tools90();
}
function skipReveal(){held90=false;if(!artReady||!pending()||phase==='result')return;elapsed=X?X.resultTime(g.last,turnCompact):16;phase='result';render();}

let queuedFrame=false;
function scheduleBattle(){if(!held90&&!queuedFrame&&pending()&&phase!=='result'){queuedFrame=true;requestAnimationFrame(frame)}}
let g,selected={main:-1,assist:-1},activePool='main',club=6,phase='choose',elapsed=0,previous=0,toastTimer,inspectId=null,inspectSide=0,inspectSlot=-1,inspectPool='main',ruleSide=0,rulePool='main',ruleGroup='all',ruleQuery='';
try{g=JSON.parse(localStorage.getItem(KEY));if(!g||g.v!==8||!g.hands)g=null}catch(e){}
const seed=()=>Math.floor(Math.random()*4294967295),teams=()=>g.clubs.map(i=>B.TEAMS[i]);
function save(){try{localStorage.setItem(KEY,JSON.stringify(g))}catch(e){}}
function toast(t){$('toast').textContent=t;$('toast').className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').className='',2400)}
function pending(){return phase!=='choose'}
function side(p){return (pending()?g.last.attack:g.attack)===p?0:1}
function baseText(b){return b.map((r,i)=>r?(i+1)+'루':'').filter(Boolean).join('·')||'주자 없음'}
function pickData(p){if(pending())return g.last.picks[p];const idFor=pool=>selected[pool]===D.BASIC_INDEX?R.BASIC_ID:selected[pool]>=0?g.hands[0][pool][selected[pool]]:null;return{id:idFor('main'),help:idFor('assist')}}
function stageHTML(p){let pick=p===0?pickData(0):pending()?g.last.picks[1]:null,mainOpen=phase!=='locked'&&(p===0||phase!=='choose'),assistOpen=phase==='choose'?p===0:phase==='attack-assist'?side(p)===0:['assist','teams','matchup','wheel-ready','rolling','wheel-stop','result','batting-result','steal-ready','steal-rolling','steal-stop'].includes(phase),result=phase==='result',lose=result&&g.last.winner!==p;return ['main','assist'].map(pool=>{let id=pick?.[pool==='main'?'id':'help'],open=pool==='main'?mainOpen:assistOpen,html=!open?V.back(pool):pick?.fallback&&pool==='main'?V.empty(pool).replace('주력 카드','기본 승부').replace('아래 보유 카드에서 선택','조건 미충족 기본 작전'):id?V.card(id,side(p),pool,{stage:true,hero:g.demo?.hero,rival:p===1,dim:lose,wild:pool==='main'?pick?.wildMain:pick?.wildAssist}):V.empty(pool);return `<div class="battle-slot ${pool}-slot ${open&&pending()?'face-up':''} ${lose?'lost':''} ${result&&!lose?'won':''}">${html}${result?'<span class="slot-verdict">'+(lose?'제압됨':'작전 성공')+'</span>':''}</div>`}).join('')}
function situation89(game){
 const [a,b,c]=game.bases;
 const bases=[a&&1,b&&2,c&&3].filter(Boolean);
 const context=stakes76(game)||(a&&game.outs<2?'병살 가능':c&&game.outs<2?'태그업 가능':b||c?'득점권':'');
 return game.outs+'사 '+(bases.length===3?'만루':bases.length?bases.join('·')+'루':'주자 없음')+(context?' · '+context:'');
}
function lastPlays89(report){
 return report.recent.length?'최근 '+report.label+'　'+report.recent.join(' → '):'첫 대결 · 아직 기록 없음';
}
function log89(game,face){
 const plays=game.history.filter(e=>!e.rest&&e.attack===face&&e.picks?.[1]?.id&&R.profile(e.picks[1].id,1-face)).slice(0,3).reverse();
 if(!plays.length)return '';
 return '<ol class="log89">'+plays.map(e=>{
  const id=e.picks[1].id;
  return '<li><b>'+e.inning+'회 · '+R.info(id,1-face).name+'</b><span>'+R.traits84(id,1-face).join(' · ')+'</span></li>';
 }).join('')+'</ol>';
}
function review89(game){
 const rows=[0,1].map(face=>{
  const h=D.report89(game,face);
  if(!h.total)return '';
  const top=Object.entries(h.count).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,n])=>k+' '+n+'회');
  return '<div><b>상대 '+h.label+' · '+h.total+'회</b><span>'+top.join('　')+'</span><small>'+lastPlays89(h)+'</small></div>';
 }).join('');
 return rows?'<details class="review89"><summary>상대 전술 기록 · '+D.report89(game).identity+'형</summary>'+rows+'</details>':'';
}
function stakes76(game){
 if(game.suddenDeath||game.practice||game.timeout)return '';
 const loaded=game.bases.every(Boolean),gap=game.score[0]-game.score[1];
 if(loaded)return game.attack?(game.outs===2?'만루 위기 · 아웃 하나면 탈출':'만루 위기 · 볼넷도 실점'):(game.outs===2?'2사 만루 · 안타 한 방':'만루 찬스 · 볼넷도 득점');
 if(game.attack&&game.inning===9&&gap>=0&&gap<=game.bases.filter(Boolean).length)return gap?'끝내기 위기 · 장타 경계':'끝내기 위기 · 1점도 안 돼요';
 if(!game.attack&&gap<0&&-gap<=game.bases.filter(Boolean).length)return '역전 기회 · '+(1-gap)+'점이면 역전';
 return '';
}

function scoutingLine(){
 const h=D.report89(g);
 return h.recent.length?'최근　'+h.recent.join(' › '):'상대 '+h.label+' · 첫 대결';
}
function bench78(id,face,help){
 if(!id||R.isBasic(id)||R.isBasic(help))return null;
 return R.fieldCall(g,face?G.PAIRS[id]:id,face,help?R.style(help):-1);
}
function comboTag(id,face){
 if(face&&R.style(id)===5&&!D.basePlan(g,{}).error)return '';
 const call=bench78(pickData(0).id,face,id);
 if(call&&!bench78(pickData(0).id,face))return '<span class="situ ready talent">'+call.name+'</span>';
 const main=pickData(0).id,t=g.demo&&main&&R.tactic(main,face,g);
 return t&&R.style(id)===t.partner?'<span class="situ ready talent">'+(R.sequence(g,main)?(g.demo.saturday?'연계 최대 +15%p':'2단 연계 +7%p'):'★ 조합 +3%p')+'</span>':'';
}
function conditionTag(id,face){
 const ex=R.special86(id,face,g);
 if(ex?.active)return '<span class="situ ready talent">EX '+ex.name+' ↑</span>';
 if(face&&G.base(G.PAIRS[id])==='hold'&&!D.basePlan(g,{}).error)return '<span class="situ ready talent">견제 강화</span>';
 const call=bench78(id,face);
 if(call&&['스퀴즈','전진 수비','주자 묶기'].includes(call.name))return '<span class="situ ready talent">'+call.name+'</span>';
 if(g.demo){
  const plan=R.planFor(g,id);
  if(R.sequence(g,id))return '<span class="situ ready talent">앞 타석과 연계</span>';
  if(plan)return '<span class="situ ready talent">'+plan[0]+' ↑</span>';

  const t=R.tactic(id,face,g);
  return t.active?'<span class="situ ready talent">'+t.label+' +'+t.points+'%p</span>':'';
 }
 const m=R.info(id,face),effect=G.SET.E[G.C[m.action]?.effect];
 if(!effect||['steal','hold'].includes(m.base)||['always','baitOrAce','vsInfield','vsFast','vsCurve','vsBait','vsAce','powerBatter','contactBatter','pushBatter','patientBatter','bunting'].includes(effect.when))return '';
 const ready=G.condition(g,effect.when,'contact','fast')&&!(effect.to==='SF'&&G.legalAction(g,'sf'));
 return ready?'<span class="situ ready">✓ 조건 충족</span>':'<span class="situ">조건 미충족</span>';
}
let handScroll={};
// Only public cards, the current hand and the preceding at-bat feed this preview.
function explain79(id,face){
 const m=R.info(id,face),base=m.base;
 const p=R.profile(id,face);
 if(!p)return m.text;
 const kinds=R.traits84(id,face).join('·');
 const bonus=face?'아웃':'출루·희생';
 const spot=R.read84({...g,attack:face},{id},{id})?.spot;
 return kinds+' · '+p.strong+'에 강하고 '+p.weak+'에 약해요. '+p.strong+' 간파 시 '+bonus+' 최대 +21%p, 지정 보조와 함께라면 최대 +30%p. 약점에는 최대 −12%p, 작전도 막혀요.'+(spot&&g.attack===face?' 지금은 '+spot+' 기회예요.':'');

}
function guide79(){
 if(pending()||g.practice)return;
 const face=g.attack,chosen=pickData(0),prev=g.history[0];
 const valid=g.hands[0].main.filter((id,i)=>!D.cardError(g,'main',i,{}));
 const next=valid.filter(id=>R.sequence(g,id));
 const id=chosen.id,has=id&&!R.isBasic(id);
 const heading=has?'선택한 카드 · '+R.info(id,face).name:id?'랜덤 카드':'주력 카드를 선택하세요';
 const row=(title,line,note)=>'<section><small>'+title+'</small><b>'+line+'</b><p>'+note+'</p></section>';
 const h=D.report89(g);
 let html=row('상대 학교 · '+h.identity+'형','공격 '+h.bat+' / 수비 '+h.arm,'평소 성향입니다. 이번 카드는 공개 전까지 알 수 없어요.')+
  row('현재 상황 · 상대 체력 '+h.stamina+'/100',situation89(g),g.counterHint?'같은 유형을 연속 사용했어요. 상대가 대응할 수 있어요.':'기록은 왼쪽부터 시간순입니다.')+
  row('상대가 실제로 낸 카드',lastPlays89(h),lastPlays89(D.report89(g,1-face)))+
  log89(g,face)+
  row('상성 · 상대와 맞붙는 두 주력',heading,has?explain79(id,face):id?'공개할 때 카드가 정해져요.':'주력의 ▲는 강점, ▼는 약점이에요.');
  if(pickoffReady79()){
   const p=D.basePlan(g,selected);
   html+=row('견제 · 타자와 별개',p.cards.map(c=>c.name).join(' + '),'주자 아웃 '+p.chance+'% · 귀루 '+(100-p.chance-p.risk)+'% · 악송구 '+p.risk+'%. 견제만 하면 타자와 승부하지 않아요.');
   }else if(has){
  const t=R.tactic(id,face,g),paired=chosen.help&&R.style(chosen.help)===t.partner;
  const available=g.hands[0].assist.some((a,i)=>R.style(a)===t.partner&&!D.cardError(g,'assist',i,{main:g.hands[0].main.indexOf(id)}));
  html+=row('조합 · 이번 타석의 주력과 보조',R.info(id,face).name+' + '+t.pair,(g.demo?(paired?'조합 선택됨':available?'지금 선택 가능':'지금은 선택 불가')+' · 리그에서 '+({SB:'단타',CS:'땅볼'}[t.target]||t.label)+' 최대 +3%p. ':'자유 경기에서는 보조 자체 효과만 적용돼요. ')+'다른 보조도 각자의 효과가 있어요.');
 }
 const last=g.demo&&prev&&!prev.rest&&prev.inning===g.inning&&prev.attack===face&&prev.picks?.[0]&&!prev.picks[0].wildMain?R.info(prev.picks[0].id,face).name:'';
 const list=next.map(x=>R.info(x,face).name).join(' / ');
 html+=row('연계 · 같은 공수에서 이어지는 두 타석',last?last+' → '+(list||'지금 연결할 주력 없음'):face?'직구 → 변화구':'출루 후 강타',!g.demo?'앞 타석 연계는 리그에서 발동해요.':(next.length?'앞 타석에 이어 표시된 주력 중 하나를 선택하세요. ':'공수가 바뀌면 새로 시작해요. ')+(g.demo.saturday?'연계 최대 +8%p, 지정 보조까지 맞으면 최대 +15%p.':'연계 최대 +4%p, 지정 보조까지 맞으면 최대 +7%p.'));
 $('guideBody79').innerHTML=html+'<p>확률이 올라가도 결과는 룰렛에서 정해져요.</p>';
 $('guide79').showModal();
}
$('why79').onclick=guide79;

function renderHand(){
 const hand=$('hand');
 if(handScroll.game!==g||handScroll.turn!==g.turn){
  handScroll={game:g,turn:g.turn,main:0,assist:0};
  hand.scrollLeft=0;
 }else if(handScroll.pool)handScroll[handScroll.pool]=hand.scrollLeft;
 handScroll.pool=activePool;
 let shown=pending()?g.last.beforeHands[0]:g.hands[0],face=side(0);$('mainCount').textContent=shown.main.length+' · 랜덤 '+D.wildRemaining(g,0,'main');$('assistCount').textContent=shown.assist.length+' · 랜덤 '+D.wildRemaining(g,0,'assist');
 for(let pool of ['main','assist']){let on=activePool===pool;$(pool+'Tab').className=on?'active':'';$(pool+'Tab').setAttribute('aria-selected',String(on));$(pool+'Check').textContent=D.isChosen(selected[pool])?'✓':''}
 $('handHint').hidden=true;$('handHint').textContent='';$('hand').classList.toggle('main-pool',activePool==='main');
 hand.classList.toggle('compare-hand',!!g.demo?.saturday);
 const entries=shown[activePool].map((id,index)=>({id,index}));
 entries.push({id:R.BASIC_ID,index:D.BASIC_INDEX});
 let handHTML=entries.map(({id,index},n)=>{let chosen=selected[activePool]===index,name=R.info(id,face,activePool).name,blocked=pending()?'':(D.cardError(g,activePool,index,selected)||practiceError(activePool,index)),reason=blocked.includes('3회')?'사용 완료':blocked.startsWith('연습')?'연습 안내':blocked.includes('체력')?'체력 부족':blocked?'주자 조건':'';return `<div style="--arc:${n-(entries.length-1)/2};--drop:${(n-(entries.length-1)/2)**2}" class="duel-hand-slot ${chosen?'is-selected':''} ${R.isBasic(id)?'basic-hand-slot':''}"><button class="duel-hand-pick" data-pool="${activePool}" data-slot="${index}" ${blocked||pending()?'disabled':''} aria-pressed="${chosen}" aria-label="${name} ${blocked|| (chosen?'선택됨':'선택')}">${V.card(id,face,activePool,{hero:g.demo?.hero,selected:chosen,remaining:D.wildRemaining(g,0,activePool)})}${g.demo?.saturday?'<span class="mini-cost">'+(R.isBasic(id)?'+20':R.staminaSign(R.info(id,face,activePool).cost))+'</span><span class="mini-zone">'+(R.isBasic(id)?'체력 회복':activePool==='main'?'▲ '+R.profile(id,face).strong:!face&&R.style(id)===5?'내야안타 ↑ · 도루 ↑':R.info(id,face,'assist').text.split(' · ')[0])+'</span>':''}${!blocked&&!pending()&&!R.isBasic(id)?(activePool==='main'?conditionTag(id,face):comboTag(id,face)):''}${blocked?'<span class="hand-condition">'+reason+'</span>':''}</button><button class="duel-zoom" data-inspect-slot="${index}" data-pool="${activePool}" aria-label="${name} 도움말">?</button></div>`}).join('');if(renderedHandHTML!==handHTML){renderedHandHTML=handHTML;hand.innerHTML=handHTML;hand.scrollLeft=handScroll[activePool]||0;}
 if(!pending()){
  const id=pickData(0).id,t=g.demo&&id&&R.tactic(id,face,g);
  $('scouting').textContent=!g.timeout&&t&&activePool==='assist'&&!D.isChosen(selected.assist)?'조합 '+t.pair+(R.sequence(g,id)?(g.demo.saturday?' · 연계 최대 +15%p':' · 2단 연계 +7%p'):' · '+t.label+' +3%p'):scoutingLine();
 }
 const pick=pickData(0);for(let pool of ['main','assist']){let id=pick[pool==='main'?'id':'help'];let slot=$('selected-'+pool);
 slot.textContent=id?(R.info(id,face,pool).name)+'  ×':(pool==='main'?'주력':'보조')+' 선택';
 slot.className=id?'filled':'';
 const own=pick.id&&!R.isBasic(pick.id)&&R.info(pick.id,face);
 const pair=own&&R.tactic(pick.id,face);
 const edge=own&&R.profile(pick.id,face);
 const hint=!id||pending()?'':R.isBasic(id)?'무작위 · 체력 +20':pool==='main'?('강 '+edge.strong+'  /  약 '+edge.weak):pair?(pair.partner===R.style(id)?'✓ 보조 조합':'조합 · '+pair.pair):'주력과 조합';
 slot.dataset.hint=(!pending()&&!id&&pool==='main'&&!g.suddenDeath&&g.momentum83&&g.momentum83.turn===g.turn)?'팀 사기 +'+g.momentum83.points+'%p':hint;

 if(pool==='main'&&edge&&!pending()&&!g.practice){
  slot.innerHTML='<span class="split84"><b>▲ '+edge.strong+'</b><b>▼ '+edge.weak+'</b></span>'+own.name+' ×';
 }
 if(slot.style?.setProperty){
  const art=!id||R.isBasic(id)?null:pool==='main'?U.artwork(id,face):U.supportArtwork(R.style(id),face);
  slot.style.setProperty('--face',art?'url("'+art.image+'")':'linear-gradient(135deg,#ffe49c,#b6741f)');
  slot.dataset.focus=String(activePool===pool);
 }
 slot.setAttribute('aria-label',id?R.info(id,face,pool).name+' '+hint+' 선택 취소':slot.textContent);
 }
 if(pending())return;
 $('choice').onclick=null;
 const cost=(pick.id?R.info(pick.id,face).cost:0)+(pick.help?R.info(pick.help,face,'assist').cost:0);
 const left=R.afterStamina(g.stamina[0],cost);
 $('drawNotice').textContent=pick.id||pick.help?'체력 '+g.stamina[0]+' → '+left:'';
 $('drawNotice').className=left<30?'warning':'';
 if(D.needsRest(g,0,selected)){$('choice').hidden=false;$('choice').innerHTML='<b>낼 수 있는 조합이 없어요.</b><p>체력 100 완전 회복 · 보유 카드 유지</p>';$('playBtn').disabled=!handReady;$('playBtn').textContent=(g.attack===0?'삼진 1아웃':'볼넷 허용')+' · 체력 완전 회복';return;}let choice=D.selection(g,selected);$('choice').hidden=!!g.practice&&!!choice.error;$('fallbackBtn').hidden=true;$('playBtn').disabled=!!choice.error||!handReady;$('playBtn').textContent=!choice.error?'선택 완료 · 카드 배틀':!D.isChosen(selected.main)?'주력 선택':!D.isChosen(selected.assist)?'보조 선택':choice.error.includes('체력')?'체력이 부족해요':'카드 조건 확인';
 $('choice').innerHTML=choice.error?`<b>${choice.error}</b><p>탭 또는 위로 밀어 선택 · 길게 눌러 확대</p>`:`<b>${F?F.selection(choice.id,choice.help,face):R.supportContext(R.info(choice.id,face).action,face,R.style(choice.help))}</b><p>${left===0&&g.attack===0?'체력 소진 · 아웃이면 추가 아웃 위험':left<30?'체력 30 미만 · 경기력 하락':choice.wildMain&&choice.wildAssist?'랜덤 2장 · 체력 +40 · 보유 카드 유지':R.staminaLabel(choice.cost)}</p>`;
 const main=pickData(0).id;
 if(g.demo?.saturday&&main&&!R.isBasic(main)&&!g.timeout){
  const plan=R.planFor(g,main),chain=R.sequence(g,main),t=R.tactic(main,face,g);
  const hint=plan?plan[0]+' · '+G.N[plan[1]]+' 최대 +'+plan[2]+'%p':chain?chain+' · 연계 최대 +8%p':'';
  if(hint&&choice.error)$('choice').innerHTML='<b>'+hint+'</b><p>보조 선택 · '+t.pair+' 조합 가능</p>';
  if(!choice.error&&(plan||chain)){
   const pair=!choice.wildAssist&&R.style(choice.help)===t.partner;
   $('choice').innerHTML='<b>'+(plan?plan[0]+' · '+G.N[plan[1]]+' 최대 +'+plan[2]+'%p':chain)+'</b><p>'+(chain?'연계 최대 +'+(pair?15:8)+'%p · ':'')+(left<30?'체력 주의 · ':'')+R.staminaLabel(choice.cost)+'</p>';
  }
 }
 if(main&&!R.isBasic(main)&&!g.practice&&!g.timeout){
  const call=bench78(main,face,pick.help);
  if(call&&(!choice.error||!pick.help)){
   $('choice').innerHTML='<b>'+call.name+(pick.help?' · '+R.staminaLabel(choice.cost):' · 보조 선택')+'</b><p>'+call.hint+'</p>';
  }else if(!pick.help){
   const match=g.hands[0].assist.find((id,i)=>!D.cardError(g,'assist',i,selected)&&bench78(main,face,id));
   if(match){const next=bench78(main,face,match);$('choice').innerHTML='<b>'+R.info(match,face,'assist').name+' → '+next.name+'</b><p>'+next.hint+'</p>'}
  }
 }
 if(main&&!R.isBasic(main)&&!g.practice&&!g.timeout){
  const chain=R.sequence(g,main),m=R.info(main,face),t=R.tactic(main,face,g);
  const pair=pick.help&&R.style(pick.help)===t.partner;
  const ready=g.demo&&t&&g.hands[0].assist.some((x,i)=>R.style(x)===t.partner&&!D.cardError(g,'assist',i,selected));
  if(chain&&(!choice.error||!pick.help)){
   const last=R.info(g.history[0].picks[0].id,face).name;
   $('scouting').textContent='연계 · '+last+' → '+m.name;
   if(!bench78(main,face,pick.help))$('choice').innerHTML='<b>'+chain+' · 최대 +'+(g.demo.saturday?(pair?15:8):(pair?7:4))+'%p</b><p>'+(pair?'보조 조합 완성 · '+t.pair:ready?t.pair+' 조합 시 최대 +'+(g.demo.saturday?15:7)+'%p':'앞 타석 주력과 연결됨')+'</p>';
  }else if(!pick.help&&activePool==='assist'){
   $('scouting').textContent=ready?'조합 가능 · '+t.pair:'보조 효과를 비교하세요';
   if(!bench78(main,face,null)&&!g.hands[0].assist.some(x=>bench78(main,face,x))&&!R.planFor(g,main)){
    $('choice').innerHTML='<b>상성 · '+m.name+'</b><p>'+explain79(main,face).split('.')[0]+'</p>';
   }
  }else if(!choice.error&&g.demo&&pair)$('scouting').textContent='조합 · '+t.pair+' 최대 +3%p';
 }
 if(face&&!g.practice&&!g.signal){
  const p=D.basePlan(g,selected);
  if(p.cards.length&&p.error){
   $('scouting').textContent=g.timeout?'작전 타임 · 투구만 가능':!p.left?'견제 3회 사용 완료':'지금은 투구만 가능';
   if(!choice.error){$('playBtn').textContent='타자와 승부 · 투구';$('choice').innerHTML='<b>견제 없이 투구합니다</b><p>타자가 칠 수 있어요 · 안타 가능</p>'}
  }
 }
 if(!g.practice&&!g.timeout&&!pickoffReady79()&&!g.signal&&!pending()){
  const h=D.report89(g);
  $('scouting').textContent=scoutingLine();
  $('scouting').title=lastPlays89(h)+' · '+h.identity+'형 · 상대 체력 '+h.stamina+'/100';
  if(!pick.id&&!pick.help&&!D.needsRest(g,0,selected)){
   $('drawNotice').textContent='상대 체력 '+h.stamina;
   $('choice').innerHTML='<b>'+situation89(g)+'</b><p>상대 '+h.identity+'형 · '+h.signature+' 선호'+(g.counterHint?'　↻ 내 전술 반복':'')+'</p>';
  }
 }
}
function mySchool(){const name=g.demo?.hero?.name||window.League?.data.team?.name;return window.Neighborhood?.school(g.clubs[0],name)||name||teams()[0].region}
function otherSchool(){return window.Neighborhood?.opponent(g.clubs[1])||teams()[1].region}
function setEmblem(id,src){
 const img=$(id);
 if(img.dataset.emblem===src)return;
 img.dataset.emblem=src;
 delete img.dataset.retried;
 img.style.visibility='';
 img.src=src;
}
// Only retry live game art, once per element. Avoid resetting images during a reveal.
document.addEventListener?.('error',event=>{
 const img=event.target;
 if(img?.tagName!=='IMG'||!img.matches('.card-sprite,#ourEmblem,#theirEmblem'))return;
 if(img.dataset.retried){img.style.visibility='hidden';return}
 img.dataset.retried='1';
 const src=img.src;
 setTimeout(()=>{if(img.isConnected&&img.src===src&&!img.naturalWidth)img.src=src},300);
},true);
document.addEventListener?.('load',event=>{
 const img=event.target;
 if(img?.tagName==='IMG'&&img.dataset.retried)img.style.visibility='';
},true);
function render(){if(!g)return;if(phase!=='result')$('battleBoard').querySelectorAll?.('.stadium-moment,.bleachers')?.forEach(el=>el.remove());let e=pending()?g.last:null,snap=e?(phase==='result'?e.after:phase==='batting-result'||phase.startsWith('steal-')?e.battingAfter||e.after:e.before):G.snapshot(g),inning=e?e.inning:g.inning,attack=e?e.attack:g.attack,[ours,theirs]=teams();let st=e?(phase==='result'||phase==='batting-result'||phase.startsWith('steal-')?e.staminaAfter:e.staminaBefore):g.stamina;for(let p=0;p<2;p++){$(p?'theirStamina':'ourStamina').textContent=st[p]+'/100';$(p?'theirMeter':'ourMeter').style.width=st[p]+'%'}$('ourName').textContent=mySchool();$('captainName').textContent=ours.region+' · 원정';$('theirName').textContent=otherSchool();setEmblem('ourEmblem',ours.emblem);setEmblem('theirEmblem',theirs.emblem);$('ourEmblem').alt=ours.region+' · '+ours.mascot;$('theirEmblem').alt=theirs.region+' · '+theirs.mascot;$('score').textContent=snap.score[1]+' : '+snap.score[0];$('inning').textContent=(pending()?e?.decider:g.suddenDeath)?'승부결정전 · 마지막 카드':g.practice?'연습 '+(g.practice.step+1)+' / 3':inning+'회 '+(attack===0?'초 · 내 공격':'말 · 내 수비');$('fieldState').textContent=snap.outs+' OUT';$('fieldState').className=snap.outs>=2?'danger':'';$('baseDiamond').innerHTML=V.diamond(snap.bases,{compact:true});$('modeLabel').textContent=attack===0?'내 공격':'내 수비';$('enemyCount').textContent='주력 5 · 보조 3';let recent=g.history.filter((_,i)=>!pending()||i>0).slice(0,2).map(e=>R.info(e.picks[1].id,e.attack===1?0:1).name);$('enemyRecent').textContent=pending()&&phase!=='locked'?'카드 공개':recent.length?'최근 '+recent.reverse().join(' · '):'상대 패 비공개';$('enemyStage').innerHTML=stageHTML(1);$('playerStage').innerHTML=stageHTML(0);$('gameRoot').dataset.light=inning>=9?'dusk':inning>=8?'late':'day';$('gameRoot').dataset.screen=phase==='choose'?'choose':'battle';$('gameRoot').className='duel-game '+(attack===0?'on-attack':'on-defense');$('battleBoard').className='battle-board phase-'+phase+(phase==='result'?(g.last.winner===0?' you-win':' rival-win')+(g.last.reversed?' reversal':''):'');if(!pending()||!renderedHandHTML)renderHand();syncHandArt();if(phase==='choose'){$('clashTitle').textContent='상대의 노림수를 읽어라';$('clashText').textContent='코스 × 타격 × 체력 → 확률 승부';$('playerPlan').textContent=(D.isChosen(selected.main)?'주력 ✓':'주력 선택')+' · '+(D.isChosen(selected.assist)?'보조 ✓':'보조 선택');}else{let e=g.last;$('playerPlan').textContent='주력 + 보조 제출 완료';if(phase==='locked'){$('clashTitle').textContent='카드 세트!';$('clashText').textContent='곧 양쪽 주력을 공개합니다'}if(phase==='main'){$('clashTitle').textContent='코스 공개!';$('clashText').textContent=e.odds.read.title}if(phase==='assist'){$('clashTitle').textContent='보조로 확률 보정';$('clashText').textContent=R.info(e.picks[0].help,side(0),'assist').name+' × '+R.info(e.picks[1].help,side(1),'assist').name}if(phase==='rolling'){$('clashTitle').textContent='운명의 한 타석';$('clashText').textContent='카드 조합에 따른 확률로 추첨 중'}if(phase==='result'){let goal=e.odds.objective||L.focus(e.odds.buckets,G.base(e.picks[e.attack].action));$('clashTitle').textContent=G.N[e.type]+(e.runs?' · '+e.runs+'득점':'');$('clashText').textContent='이번 결과 '+e.chance.toFixed(2)+'%'+(e.extraOuts?' · 체력 고갈 +'+e.extraOuts+'아웃':'');$('choice').innerHTML=`<b>${e.winner===0?'승부 성공!':'승부 실패'} · ${goal.label} ${goal.chance.toFixed(2)}%${e.recovery?' · 공수 교대: 체력 +35':''}</b><p>${e.why} · 확률에 따른 추첨이며 좋은 선택도 실패할 수 있어요.</p>`}}renderReveal();renderRoulette();$('playBtn').hidden=pending();$('battleFooter').hidden=phase!=='result';$('nextBtn').hidden=phase!=='result';$('turnFeedback').innerHTML=phase==='result'&&F?F.html(g.last):'';if(pending())$('fallbackBtn').hidden=true;let drawnCount=(g.drawn?.[0]?.main||0)+(g.drawn?.[0]?.assist||0);
$('nextBtn').textContent=g.practice?(g.practice.step===2?'연습 마치기':'다음 연습 상황'):g.phase==='over'?'경기 결과':g.last?.transition?(g.suddenDeath?'승부결정전 준비':'공수 교대 · '+g.last.transition):drawnCount?(g.demo&&!prefs.compact?'카드 뽑기 · '+drawnCount+'장':'다음 타석 · '+drawnCount+'장 보충'):'다음 타석 · 카드 유지';
$('hand').classList.toggle('disabled-hand',pending());renderControls();$('battleStatus').textContent=phase==='result'?'판정 완료 · 다음 승부를 준비하세요':phase==='batting-result'?'타격 판정 완료 · '+(e.steal?.home?'홈 송구!':'도루 승부')+'':phase.startsWith('steal-')?(e.steal?.home?'홈 승부 · 태그 판정':'2차 판정 · 도루 룰렛'):!artReady?'양 팀 카드 그림 준비 중':'카드 공개 · 확률 승부 진행 중'}
// Keep the true sector centers for the pointers. Space only the name badges,
// cutting the circle at its widest gap so adjacent 0/360° labels also separate.
function wheelLabels77(buckets){
 let cursor=0;
 const spots=buckets.filter(b=>b.weight>0).map(b=>{
  const angle=(cursor+b.weight/2)*.036;cursor+=b.weight;
  return {...b,angle};
 });
 const n=spots.length;if(!n)return '';
 const gaps=spots.map((s,i)=>(spots[(i+1)%n].angle+(i===n-1?360:0))-s.angle);
 const cut=(gaps.indexOf(Math.max(...gaps))+1)%n;
 const ordered=spots.slice(cut).concat(spots.slice(0,cut));
 const gap=Math.min(34,360/n);
 ordered.forEach((s,i)=>{s.pos=s.angle+(i+cut>=n?360:0)});
 for(let k=0;k<24;k++)for(let i=0;i<n;i++){
  const a=ordered[i],b=ordered[(i+1)%n],overlap=gap-(b.pos+(i===n-1?360:0)-a.pos);
  if(overlap>0){a.pos-=overlap/2;b.pos+=overlap/2}
 }
 const xy=(a,r)=>[100+r*Math.sin(a*Math.PI/180),100-r*Math.cos(a*Math.PI/180)];
 let leaders='',names='';
 for(const {type,angle,pos,color,gold} of ordered){
  const [x,y]=xy(pos,68),[u,v]=xy(angle,95);
  const name=({GB:'땅볼',FO:'뜬공',SF:'희비',SAC:'번트',HOME:'세이프',TAG:'아웃',SB:'성공',CS:'실패'})[type]||G.N[type];
  const w=name.length>2?34:28;
  leaders+='<path d="M'+u+' '+v+' L'+x+' '+y+'" stroke="#09182d" stroke-width="2.8"/><path d="M'+u+' '+v+' L'+x+' '+y+'" stroke="white" stroke-width="1.2"/><circle cx="'+u+'" cy="'+v+'" r="2.1" fill="white" stroke="#10243a"/>';
  names+='<g transform="translate('+x+' '+y+')"><g class="dialName77" data-kind="'+type+'"><rect x="'+(-w/2)+'" y="-8" width="'+w+'" height="16" rx="5" fill="'+(gold?'#ffe171':'#0b2038')+'" stroke="'+(gold?'#6e3805':'#ffffffaa')+'" stroke-width=".85"/><text y="3.7" fill="'+(gold?'#402300':'white')+'" text-anchor="middle" font-size="'+(w===34?10:11.5)+'" font-weight="900">'+name+'</text></g></g>';
 }
 return '<svg class="dial77" viewBox="0 0 200 200" aria-hidden="true">'+leaders+names+'</svg>';
}
function renderRoulette(){let stealing=phase.startsWith('steal-'),local=stealing?({'steal-ready':'wheel-ready','steal-rolling':'rolling','steal-stop':'wheel-stop'}[phase]):phase,open=['wheel-ready','rolling','wheel-stop'].includes(local);$('roulette').hidden=!open;if(!open)return;$('roulette').dataset.sector='';$('roulette').dataset.brake='0';$('roulette').style.setProperty('--zone','#ffd77e');$('roulette').className='roulette-overlay roulette-'+local+(stealing?' steal-roulette':'');let e=g.last,odds=stealing?e.steal:e.odds,roll=stealing?e.steal.roll:e.roll,cursor=0,sectors=R.sectors(odds.buckets),stops=sectors.map(x=>{let from=cursor/100;cursor+=x.weight;return x.color+' '+from+'% '+cursor/100+'%'}).join(',');$('roulette').innerHTML=`<div class="roulette-heading"><span class="inning-chip">${e.inning}회 ${e.attack?'말':'초'} · ${e.before.outs} OUT</span>${(!stealing&&odds.command?.points)?'★ 황금 구간 · '+G.N[odds.command.target]+' +'+odds.command.points+'%p':e.decider?'승부결정전 · 마지막 카드':stealing&&e.steal.home?(e.attack?'② 홈을 지켜라':'② 홈으로 쇄도'):stealing?(e.attack===0?'② 내 도루 판정':'② 상대 도루 판정'):e.perfect?(e.odds.trap?'역작전 적중':'완벽한 작전'):'① '+(e.attack===0?'내 타격':'상대 타격')+' 판정'}</div>${e.odds.deciding?'<div class="decider-odds"><b>우리 팀 승리 '+e.odds.deciding.ours.toFixed(2)+'%</b><span>상대 승리 '+e.odds.deciding.theirs.toFixed(2)+'%</span></div>':''}${stealing?'<div class="steal-context">타격 결과: '+G.N[e.type]+' · '+(e.steal.home?'홈인 '+odds.chance+'%':e.steal.guaranteed?'안타 작전 성공 · 한 루 더!':'성공 '+e.steal.chance.toFixed(0)+'%')+'</div>':''}<div class="roulette-machine"><div class="roulette-pointer">▼</div><div class="roulette-wheel" style="background:conic-gradient(${stops});--spin:${1080-roll/10000*360}deg">${wheelLabels77(sectors)}</div><div class="roulette-hub">${stealing?'➜':'⚾'}<b>${local==='wheel-ready'?'곧 회전':local==='wheel-stop'?'판정 완료':'승부 중'}</b></div></div><div class="roulette-legend">${odds.buckets.map(x=>'<span data-type="'+x.type+'"><i style="background:'+x.color+'"></i>'+G.N[x.type]+' '+(x.weight/100).toFixed(2)+'%</span>').join('')}</div><small>${stealing?odds.notes.join(' · '):'체력: 나 '+R.staminaLabel(e.picks[0].cost)+' / 상대 '+R.staminaLabel(e.picks[1].cost)}</small>`;
 if(!stealing&&local==='wheel-stop'&&odds.command?.golden)gold83(e);
}
let played83;
function gold83(e){
 const c=e.odds.command,home=e.steal?.home&&!e.steal.skipped;
 const clinch=e.over&&g.winner===0;
 const title=home?'홈 승부로!':clinch?'승리 확정!':e.goldMoment==='리드 획득'?(e.before.score[0]?'다시 앞서간다!':'선취점!'):e.goldMoment;
 const art=e.type==='HR'?'assets/story/walkoff.webp':V.resultPresentation(e).image;
 const score=!home&&!e.decider&&e.runs?'　'+e.before.score.slice().reverse().join(' : ')+' → '+e.after.score.slice().reverse().join(' : '):'';
 const big=c.great||(!home&&clinch)||(!home&&e.runs>0)||e.type==='DP';
 $('roulette').innerHTML+='<div class="gold83 '+(big?'big83':'')+(c.great?' great87':'')+'" role="status" style="--art:url('+art+')"><div><small>'+(c.great?"★ 작전 대성공 · ":"★ ")+c.name+' · '+title+'</small><strong><s>'+G.N[c.old]+'</s> → '+G.N[e.type]+'!</strong><b>작전이 바꾼 한 수'+score+'</b></div>'+Array.from({length:22},(_,i)=>'<i style="--a:'+i*137+'deg;--d:'+(i%6)*.04+'s"></i>').join('')+'</div>';
 if(liveTurn===e&&played83!==e){
  played83=e;
  if(parkAudio){window.Ballpark81?.play(parkAudio,e.attack?'mitt':'barrel',.7,.18);window.Ballpark81?.play(parkAudio,'roar',big?.85:.6,.32)}
  navigator.vibrate?.(big?[50,45,85]:38);
 }
}
function resultEvent(){let e=g.last;if(phase==='batting-result')return{...e,contested:e.steal?.home,moves:e.moves.filter(m=>!e.steal?.home||m.to!==4||m.from!==e.steal.event.moves[0].from),over:false,after:e.battingAfter||e.after,runs:e.battingRuns??e.runs,extraOuts:0,winner:D.success(e.type)?e.attack:e.def};if(e.steal&&!e.steal.skipped)return{...e.steal.event,odds:e.steal,picks:e.picks,over:e.over,after:e.after,extraOuts:e.extraOuts};return e;}

function liveFocus(e,buckets){if(!e.decider)return L.focus(buckets,G.base(e.picks[e.attack].action));let a=buckets.filter(x=>D.success(x.type)).reduce((n,x)=>n+x.weight,0)/100;return{label:'우리 팀 승리',chance:e.attack===0?a:100-a};}
// Face and back share one 3D plane on the visible matchup board.
function showdownCard(front,pool,opening){
 if(!opening)return front;
 const rays=Array.from({length:12},(_,i)=>'<i style="--angle:'+i*30+'deg"></i>').join('');
 return '<div class="pitch-turn"><div class="pitch-reverse" aria-hidden="true">'+V.back(pool)+'</div><div class="pitch-face">'+front+'</div></div><div class="pitch-hit" aria-hidden="true">'+rays+'</div>';
}
function dealSound(duration,main){
 if(!parkAudio||liveTurn!==g.last||parkAudio.state!=='running')return;
 try{
  const c=parkAudio,at=c.currentTime;
  const noise=c.createBuffer(1,Math.ceil(c.sampleRate*.22),c.sampleRate),a=noise.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
  src.buffer=noise;filter.type='bandpass';filter.frequency.setValueAtTime(680,at);filter.frequency.exponentialRampToValueAtTime(5400,at+duration*.5);
  const start=at+duration*.33;
  gain.gain.setValueAtTime(.001,start);gain.gain.linearRampToValueAtTime(.12,start+.085);gain.gain.exponentialRampToValueAtTime(.001,start+.21);
  src.connect(filter);filter.connect(gain);gain.connect(c.destination);src.start(start);
  for(const offset of main?[0,.265]:[0]){
   const t=at+duration*(.68+offset),osc=c.createOscillator(),vol=c.createGain();
   osc.frequency.setValueAtTime(main?230:340,t);osc.frequency.exponentialRampToValueAtTime(64,t+.09);
   vol.gain.setValueAtTime(.001,t);vol.gain.linearRampToValueAtTime(.14,t+.004);vol.gain.exponentialRampToValueAtTime(.001,t+.13);
   osc.connect(vol);vol.connect(c.destination);osc.start(t);osc.stop(t+.14);
  }
 }catch{}
}

function liftCard(pool,index){
 const card=$('hand').querySelector?.('[data-pool="'+pool+'"][data-slot="'+index+'"] .duel-card');
 if(!card?.animate||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const from=card.getBoundingClientRect(),to=$('selected-'+pool).getBoundingClientRect();
 if(!from.width||!to.width)return;
 const clone=card.cloneNode(true);
 clone.classList.add('hand-flight');clone.setAttribute('aria-hidden','true');
 Object.assign(clone.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});
 document.body.appendChild(clone);
 const dx=to.x+to.width/2-from.x-from.width/2,dy=to.y+to.height/2-from.y-from.height/2;
 const flight=clone.animate([{transform:'scale(1)'},{transform:'translateY(-14px) rotate(-5deg) scale(1.06)',offset:.28},{transform:'translate('+dx+'px,'+dy+'px) rotate(7deg) scale(.15)',opacity:.12}],{duration:315,easing:'cubic-bezier(.25,.7,.28,1)'});
 flight.onfinish=flight.oncancel=()=>clone.remove();
}
function pressureSound(label){
 if(!label||!parkAudio||parkAudio.state!=='running'||liveTurn!==g.last)return;
 try{
  const c=parkAudio,t=c.currentTime,urgent=label!=='득점권';
  const crowd=c.createBufferSource(),buf=c.createBuffer(1,c.sampleRate,c.sampleRate),samples=buf.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*2;
  const band=c.createBiquadFilter(),volume=c.createGain();
  band.type='bandpass';band.frequency.value=840;volume.gain.setValueAtTime(.001,t);volume.gain.linearRampToValueAtTime(.09,t+.12);volume.gain.exponentialRampToValueAtTime(.001,t+(urgent?.32:.95));
  crowd.buffer=buf;crowd.connect(band);band.connect(volume);volume.connect(c.destination);crowd.start(t);
  if(urgent)for(const offset of [0,.165]){
   const o=c.createOscillator(),v=c.createGain(),at=t+offset;
   o.frequency.setValueAtTime(147,at);o.frequency.exponentialRampToValueAtTime(53,at+.125);
   v.gain.setValueAtTime(.001,at);v.gain.linearRampToValueAtTime(.21,at+.013);v.gain.exponentialRampToValueAtTime(.001,at+.158);
   o.connect(v);v.connect(c.destination);o.start(at);o.stop(at+.17);
  }
 }catch{}
}
function dealBoard(board,e){
 liveStep=null;liveTween=null;board.hidden=false;
 const label=e.before?.bases?.every(Boolean)?(e.attack?'만루 위기':'만루 찬스'):X.stakes(e);
 board.dataset.loaded=e.before?.bases?.every(Boolean)?(e.attack?'danger':'chance'):'no';board.dataset.link='off';board.dataset.swing='no';board.dataset.knock='none';board.className='matchup-overlay live-overlay dealt';
 board.innerHTML='<small class="live-heading"><b>'+e.inning+'회 '+(e.attack?'말':'초')+'</b><span>'+e.before.outs+' OUT</span></small>'+
 [1,0].map(p=>'<div class="live-team" data-player="'+p+'"><small>'+(p?'상대':'나')+' · '+(p===e.attack?'공격':'수비')+'</small><div class="live-cards"><div class="live-primary">'+V.back('main')+'</div><div class="live-helper">'+V.back('assist')+'</div></div></div>').join('')+
 '<div class="live-chances"><strong class="faceoff">'+(label||'승부 시작')+'</strong></div>';
 if(!artReady)return;
 pressureSound(label);
 if(!board.querySelectorAll||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 for(const el of board.querySelectorAll('.live-primary,.live-helper')){
  const own=el.closest('.live-team').dataset.player==='0',help=el.classList.contains('live-helper'),rect=el.getBoundingClientRect();
  const start=own&&trayOrigins?.[help?1:0],dx=start?start.x+start.width/2-rect.x-rect.width/2:0;
  const dy=start?start.y+start.height/2-rect.y-rect.height/2:-rect.bottom;
  el.animate?.([{transform:'translate('+dx+'px,'+dy+'px) rotate('+(help?12:-12)+'deg) scale(.34)',opacity:0},{opacity:1,offset:.32},{transform:'translateY('+(own?-4:4)+'px) scale(1.05)',offset:.82},{transform:'none'}],{duration:turnCompact&&prefs.speed===2?190:260,delay:help?30:0,fill:'both',easing:'cubic-bezier(.18,.72,.26,1)'});
 }
}
let trayOrigins=null;

function edgeScene88(e,d,c){
 const card=(i)=>{
  const pick=e.picks[i],side=i?1-e.attack:e.attack;
  const name=R.info(pick.id,side).name,art=U.artwork(pick.id,side);
  const level=i||pick.wildMain?0:window.League?.profile(pick.id,side)?.level||0;
  return '<div class="face88 '+(i?'rival88':'ace88')+'" data-card-id="'+pick.id+'"><img src="'+art.image+'" alt=""><header>'+(i?'상대':'나')+' · '+(side?'수비':'공격')+(level?' '+'★'.repeat(level):'')+'</header><footer><b>'+name+'</b><span>'+(i?'유형 ':'▲ ')+d.foe+'</span></footer></div>';
 };
 const boost=(e.odds.stars||[]).filter(x=>x.ours&&[d.foe+' 간파',d.spot,'EX '+d.spot].includes(x.trait));
 const base=boost.find(x=>x.trait===d.foe+' 간파')?.points||0;
 const extra=+(d.delta-base-(d.exPoints||0)).toFixed(2);
 const split=[base?'상성 +'+base+'%p':'상성 +0%p',extra>0?(d.spot||'상황')+' +'+extra+'%p':'',d.exPoints?'EX +'+d.exPoints+'%p':''].filter(Boolean).join(' · ');
 const total=e.odds.buckets.filter(x=>D.success(x.type)===!e.attack).reduce((s,x)=>s+x.weight,0)/100;
 const label=e.attack?'아웃 합계':'출루·희생 합계';
 const rewards=[c?.refund?'지시 반환':'',e.swapEarned?'교체권 +1':'',e.morale?(e.rally87?e.rally87+'턴 ':'')+'사기 +'+e.morale+'%p':'',c?.heal||e.readHeal?'체력 +'+(c?.heal||e.readHeal):''].filter(Boolean);
 return '<div class="show88"><div class="arena88">'+card(0)+card(1)+
 '<div class="strike88" aria-hidden="true"><i></i>'+Array.from({length:14},(_,i)=>'<u style="--dir:'+i*25.71+'deg"></u>').join('')+'</div></div>'+
 '<div class="summary88"><div class="stamp88">'+(c?.great?'작전 대성공':'상성 승리')+'</div>'+
 '<div class="add88">'+(c?.great?'상성 승리 · ':'')+split+'</div>'+
 (c?'<div class="sign88">'+c.name+' · '+(c.great?'':c.text+' ')+(c.points?G.N[c.target]+' +'+c.points+'%p':'')+'</div>':'')+
 '<div class="total88"><span>'+label+'</span><b>'+d.before.toFixed(2)+'% → '+total.toFixed(2)+'%</b></div>'+
 '<div class="next88">'+rewards.join(' · ')+(rewards.length?'　':'')+'다음은 룰렛 판정</div></div></div>';
}
function verdict82(board,e){
 const cmd=e.odds.command,win=cmd?cmd.state==='hit':!!e.edgeWin;
 const duel=e.odds.duel84,blocked=cmd?!cmd.points:duel?.result===-1;
 const title=cmd?cmd.text:blocked?'상성 열세':win?'상성 승리':duel.spot;
 const opponent=R.info(e.picks[1].id,1-e.attack).name;
 const name=cmd?.name||R.info(e.picks[0].id,e.attack).name;
 const stat=b=>b.filter(x=>D.success(x.type)===!e.attack).reduce((s,x)=>s+x.weight,0)/100;
 const before=cmd?cmd.before:duel?.before??stat(e.odds.stages[0].buckets),after=cmd?cmd.after:duel?.after??stat(e.odds.buckets);
 const label=cmd?G.N[cmd.target]:e.attack?'아웃 합계':'출루·희생 합계';
 const reason=cmd?(blocked?(cmd.state==='blocked'?cmd.against+'에 작전 차단':'추가 확률 없음 · 지시 횟수 반환'):win?'상대 '+cmd.against+' 간파'+(win&&e.edgeWin?' · 상성 승리':''):cmd.against+' 상대 · 차단 회피'):duel?duel.kind+' × '+duel.foe+(duel.spot&&duel.result>0?' · '+duel.spot:''):e.edgeWin+' 상대로 유리한 선택';
 const bonus=cmd?.heal||e.readHeal||0;
 board.className='matchup-overlay verdict82 '+(blocked?'blocked82':win?'win82':'open82');
 if(cmd?.great)board.className+=' great87';
 if(duel?.result===1){
  board.className+=' edge88';
  board.innerHTML=edgeScene88(e,duel,cmd);
 }else board.innerHTML='<div class="call82"><small>내 '+name+'　×　상대 '+opponent+'</small><strong>'+title+'</strong><b>'+reason+'</b><div class="odds82"><span>'+label+'</span><b>'+before.toFixed(1)+'%　→　'+after.toFixed(1)+'%</b></div><em>'+(cmd?(blocked?'추가 확률 없음':'+'+cmd.points+'%p'):duel?(duel.delta>0?'+':'')+duel.delta+'%p':'모든 보정 반영')+(duel?.exPoints?' · EX '+duel.exName+' +'+duel.exPoints+'%p'+(cmd?'':' 포함'):'')+(bonus?'　체력 +'+bonus:'')+'</em><small>' + ((!e.decider&&(e.swapEarned||e.morale))?[(cmd?.refund?'지시 1회 반환':''),(e.swapEarned?'교체권 +1':''),(e.morale?(e.rally87?e.rally87+'턴 사기 +':'다음 타석 사기 +')+e.morale+'%p':'')].filter(Boolean).join(' · ')+'<br>다음은 룰렛 판정':'다음은 룰렛 판정')+'</small></div>';
 liveTween=null;
 if(liveTurn===e&&parkAudio){
  window.Ballpark81?.play(parkAudio,blocked?'mitt':'barrel',.55,0,blocked?.79:1.06);
  if(duel?.result===1){
   window.Ballpark81?.play(parkAudio,e.attack?'mitt':'barrel',.62,.33);
   window.Ballpark81?.play(parkAudio,'roar',cmd?.great?.78:.52,.43,1.08);
  }else if(win)window.Ballpark81?.play(parkAudio,'roar',.24,.09,1.34);
 }
}

function renderReveal(){
 const arena=$('matchupReveal'),labelNow=pending()?X.stakes(g.last):'';
 $('battleBoard').dataset.pressure=labelNow&&labelNow!=='득점권'?'high':labelNow?'risp':'normal';
 if(phase==='locked'){$('resultReveal').hidden=true;dealBoard(arena,g.last);return}
 if(g.last?.rest&&phase==='result'){liveStep=null;$('matchupReveal').hidden=true;$('resultReveal').hidden=false;$('resultReveal').innerHTML='<div class="rest-result"><strong>'+(g.last.type==='BB'?'볼넷':'삼진')+'</strong><b>'+(g.last.intentional?'고의사구':'체력 부족으로 휴식')+'</b><p>'+g.last.why+'</p><span>'+(g.last.runs?g.last.runs+'점 · 밀어내기':'보유 카드 유지')+'</span></div>';return;}let step=L.stepFor(phase,g.last?.odds?.stages),show=step!==null;$('matchupReveal').hidden=!show;$('resultReveal').hidden=!['result','batting-result'].includes(phase);if(['result','batting-result'].includes(phase)){let e=g.last;parkCue(resultEvent());window.SummerFX?.stands(parkAudio,e,phase,liveTurn);$('resultReveal').innerHTML=V.resultScene(resultEvent())+(phase==='batting-result'?'<div class="turn-recap">① '+G.N[e.type]+' · 다음은 ② '+(e.steal.home?'홈 승부':'도루')+' 룰렛</div>':e.steal?'<div class="turn-recap">① '+G.N[e.type]+' → ② '+(e.steal.skipped?e.steal.reason:G.N[e.steal.type])+'</div>':'');}if(['result','batting-result'].includes(phase))gateImageNode($('resultReveal'),[V.resultPresentation(resultEvent()).image]);if(!show){liveStep=null;liveTween=null;return}let e=g.last,stages=e.odds.stages;if(!stages||stages.length<5)return;let finalStep=stages.length-1;liveStep=step;liveStart=elapsed;liveShown='';$('matchupReveal').style.setProperty('--event-rows',String(Math.ceil(L.types(stages).length/3)));let att=e.picks[e.attack],def=e.picks[e.def],action=G.base(att.action),start=liveFocus(e,stages[step-1].buckets),end=liveFocus(e,stages[step].buckets),delta=end.chance-start.chance,movement=(delta>=0?'+':'')+delta.toFixed(2)+'%p',good=delta!==0&&(e.attack===0?delta>0:delta<0),label=stages[step].label,helperOpen=side=>side===0?step>=2:step>=3,cardHTML=(pick,side)=>pick.fallback?V.empty('main').replace('주력 카드',side===0?'기본 타격':'기본 직구'):V.card(pick.id,side,'main',{hero:g.demo?.hero,wild:pick.wildMain,rival:side!==e.attack});
 const board=$('matchupReveal'),windowPhase=X.revealWindows(e,turnCompact).find(w=>w.phase===phase);
 if(phase==='matchup'&&e.odds.stages.at(-1).replay90?.edge&&windowPhase&&elapsed>=windowPhase.start){
  scene90(board,e,frameIndex90());return;
 }
 if(phase==='matchup'&&(e.odds.command||e.edgeWin||e.odds.duel84?.result===-1||e.odds.duel84?.spot)){verdict82(board,e);return}
 if(step<=3&&windowPhase){
  const duration=X.revealSeconds(windowPhase,e,turnCompact,prefs.speed)*(step===1?.69:.75);
  board.style.setProperty('--open-time',duration+'s');
  board.style.setProperty('--stagger',step===1?duration*.33+'s':'0s');
  if(step===1)tensionBeat(parkAudio,e,'card',0);
  dealSound(duration,step===1);
 }

 const matchTitle=F?.match79?.(e);
 const title=step===1?e.odds.read?.title||'주력 승부':step===2?R.info(att.help,0,'assist').name:step===3?R.info(def.help,1,'assist').name:phase==='teams'?'지역 특성':e.odds.link?.trait||e.odds.duel?.name||'최종 판정';
 const linked=phase==='matchup'&&(e.odds.link||e.odds.stars?.find(x=>x.ours&&x.paired));
 const base=liveFocus(e,stages[0].buckets).chance;
 const swing=!e.decider&&step>1&&(start.chance-base)*(end.chance-base)<0&&Math.abs(delta)>=1;
 board.dataset.swing=swing?'yes':'no';
 board.dataset.knock=step===1&&Math.abs(delta)>=.1?(good?'1':'0'):'none';


 board.dataset.trend=delta===0?'even':good?'up':'down';
 const perfect=phase==='matchup'&&e.perfect;
 board.dataset.perfect=perfect?'yes':'no';
 board.dataset.link=linked?'on':'off';
 board.style.setProperty('--beat',step<=3&&windowPhase?X.revealSeconds(windowPhase,e,turnCompact,prefs.speed)*(step===1?.704:.61)+'s':'0s');
 board.style.setProperty('--veil',step===1?'0.68':'0.53');
 window.SummerFX?.impact(parkAudio,step,linked||perfect,swing,good,board);
 board.className='matchup-overlay live-overlay live-step-'+step;$('matchupReveal').innerHTML=`<small class="live-heading"><b>${perfect?(e.odds.trap?'역작전 적중!':'완벽한 작전!'):step===1?'주력 · 코스 승부':step===2?(e.attack?'상대 공격 보조':'내 공격 보조'):step===3?(e.attack?'내 수비 보조':'상대 수비 보조'):phase==='teams'?'팀 특성 발동':e.odds.stars?.length?(e.odds.stars.find(t=>t.ours)||e.odds.stars[0]).text:'최종 확률 확정'}</b><span>${X.stakes(e)||e.inning+'회 '+(e.attack?'말':'초')+' · '+e.before.outs+' OUT'}</span></small><div class="live-combatants">${[{pick:att,side:0,player:e.attack},{pick:def,side:1,player:e.def}].map(({pick,side,player})=>`<div class="live-team" data-player="${player}"><small>${player===0?'나':'상대'} · ${side===0?'공격':'수비'}</small><div class="live-cards"><div class="live-primary ${step===1?'pitch-open':''}">${showdownCard(cardHTML(pick,side),'main',step===1)}</div><div class="live-helper ${(step===2&&side===0||step===3&&side===1)?'pitch-open':''}">${helperOpen(side)?showdownCard(V.card(pick.help,side,'assist',{wild:pick.wildAssist}),'assist',step===2+side):V.back('assist')}</div></div></div>`).join('<b class="live-vs">VS</b>')}</div><div class="live-impact ${delta===0?'unchanged':good?'favorable':'unfavorable'}"><b>${step<=4&&phase!=='matchup'?change90(stages,step):step===1&&matchTitle?matchTitle:step===finalStep&&e.odds.link?'앞 타석 연계 · '+G.N[e.odds.link.target]+' +'+e.odds.link.points+'%p':step===finalStep&&e.odds.duel?e.odds.duel.detail:step===finalStep&&e.odds.stars?.length?e.odds.stars.map(t=>t.text).join(' / '):label}</b><strong>${start.label} ${movement}</strong></div><div class="live-chances"><div class="play-source"><small>${perfect?'작전 적중':swing?'확률 역전':linked?'전술 연계':step===1?'코스 대결':step===2?'공격 보조':step===3?'수비 보조':phase==='teams'?'지역':'최종 확률'}</small><b>${title}</b></div><div class="live-odometer"><small>${e.decider?'':e.attack?'상대 ':'내 '}${start.label}</small><strong id="liveChance">${start.chance.toFixed(2)}%</strong><span>${start.chance.toFixed(1)}% → ${end.chance.toFixed(1)}% </span></div><div class="play-delta">${delta===0?'유지':movement}</div></div><small class="live-next">${step>=4&&e.odds.teamEffects?.length?teamEffectSummary(e):step<=4?'<span class="focus90">'+change90(stages,step)+'</span>':''}</small>`;liveTween={from:start.chance,to:end.chance};updateLive()}
function change90(stages,step){
 const shifts=shifts90(map90(stages[step-1].buckets),map90(stages[step].buckets));
 if(!shifts.length)return '이 상황에선 확률 유지';
 return [shifts.find(x=>x.n<0),shifts.find(x=>x.n>0)].filter(Boolean).map(x=>label90(x.k)+' '+diff90(x.n)).join('  ›  ');
}
function teamEffectSummary(e){return [0,1].map(player=>{let effects=(e.odds.teamEffects||[]).filter(x=>x.player===player);return effects.length?'<span>'+(player===0?'나':'상대')+': '+effects.map(x=>(x.event==='1B'?'단타':G.N[x.event])+' '+(x.points>0?'+':'')+x.points.toFixed(1)+'%p').join(' · ')+'</span>':''}).join('')}
let lastTick=-1,lastTickTime=-1;
function tensionBeat(c,event,stage,p){
 if(!c||c.state!=='running'||liveTurn!==event||!event)return;
 const t=c.currentTime;
 for(const [delay,hz,vol] of [[0,138,.092],[.105,106,.052]]){
  const o=c.createOscillator(),a=c.createGain(),at=t+delay;
  o.frequency.setValueAtTime(hz+(stage==='wheel'?p*24:0),at);
  o.frequency.exponentialRampToValueAtTime(52,at+.145);
  a.gain.setValueAtTime(.0001,at);a.gain.linearRampToValueAtTime(vol,at+.012);a.gain.exponentialRampToValueAtTime(.0001,at+.16);
  o.connect(a).connect(c.destination);o.start(at);o.stop(at+.18);
 }
}
function wheelClick(stop){
 if(!parkAudio||parkAudio.state!=='running'||liveTurn!==g.last)return;
 const c=parkAudio,t=c.currentTime;
 if(!stop&&t-lastTickTime<.055)return;
 lastTickTime=t;
 if(!stop)window.Ballpark81?.play(c,'tick',.064,0,1.1);
}
function updateRoulette(){
 const table=$('roulette');
 if(!X||!['wheel-ready','rolling','wheel-stop','steal-ready','steal-rolling','steal-stop'].includes(phase))return;
 const stealing=phase.startsWith('steal-'),e=g.last,roll=stealing?e.steal.roll:e.roll,[start,end]=X.wheelWindow(e,turnCompact,stealing),progress=Math.max(0,Math.min(1,(elapsed-start)/(end-start))),wheel=$('roulette').querySelector('.roulette-wheel'),hub=$('roulette').querySelector('.roulette-hub b');
 const angle=X.wheelAngle(progress,roll,turnCompact&&X.quick(e,true)),tick=Math.floor(angle/10);
 if(wheel&&progress>0&&progress<1){
  const beat=progress>.88?3:progress>.705?2:progress>.5?1:0;
  if(beat!==wheel._beat){
   wheel._beat=beat;
   table.dataset.brake=String(beat);
   if(beat&&(!turnCompact||!X.quick(e,true)||beat===2))tensionBeat(parkAudio,e,'wheel',progress);
  }
 }
 if(progress===0)lastTick=-1;
 else if(progress===1&&lastTick!==-2){lastTick=-2;wheelClick(true)}
 else if(progress<1&&tick!==lastTick){lastTick=tick;wheelClick(false)}
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 if(wheel&&!reduced&&wheel._tick!==tick&&progress>0&&progress<1){
  wheel._tick=tick;
  if(progress>.53)table.querySelector('.roulette-pointer')?.animate?.([{rotate:'-13deg'},{rotate:'5deg',offset:.65},{rotate:'0deg'}],{duration:84});
 }
 const bucket=R.sectors((stealing?e.steal:e.odds).buckets);
 if(progress>.55){
  const current=progress===1?roll:Math.floor(((360-angle%360)%360)/360*10000);
  let sum=0;
  const sector=bucket.find(x=>(sum+=x.weight)>current);
  if(sector&&(table.dataset.sector!==sector.type||table.dataset.gold!==String(!!sector.gold))){table.dataset.gold=String(!!sector.gold);
   table.dataset.sector=sector.type;
   table.style.setProperty('--zone',sector.color);
   table.querySelectorAll?.('.roulette-legend span')?.forEach(el=>el.classList.toggle('in-zone',el.dataset.type===sector.type));
  }
 }
 if(wheel&&wheel._angle!==angle&&(!reduced||progress===1)){wheel._angle=angle;wheel.style.setProperty?.('--upright',-angle+'deg');wheel.style.transform='rotate('+angle+'deg)'}
 const msg=progress===1?G.N[stealing?e.steal.type:e.type]:progress===0?'준비':progress>.77&&!reduced&&table.dataset.sector?G.N[table.dataset.sector]:progress>.77?'판정 직전':progress>.53?'감속 중':'승부 중';
 if(hub&&hub.textContent!==msg)hub.textContent=msg;
}
function updateLive(){
 if(phase==='matchup'&&g.last?.odds?.stages?.at(-1)?.replay90?.edge){
  const i=frameIndex90(),w=film90().frames[i];
  if(w?.phase==='matchup'&&w.name!==shown90)scene90($('matchupReveal'),g.last,i);
 }
 if(liveStep===null||!liveTween)return;let duration=X?X.blendSeconds(g.last,turnCompact,phase):.55,t=Math.max(0,Math.min(1,liveStep<=3?((elapsed-liveStart)/duration-.8)/.2:(elapsed-liveStart)/duration)),value=t===1?liveTween.to:liveTween.from+(liveTween.to-liveTween.from)*(1-Math.pow(1-t,3)),text=value.toFixed(2)+'%';if(text!==liveShown){$('liveChance').textContent=text;liveShown=text;}}
function choose(pool,index){if(!handReady||pending()||g.phase!=='play'||$('neighborhood').open)return;if(selected[pool]!==index){let error=D.cardError(g,pool,index,selected)||practiceError(pool,index);if(error){toast(error);return}liftCard(pool,index)}selected[pool]=selected[pool]===index?-1:index;if(pool==='main'&&D.isChosen(selected.main))activePool='assist';render()}
function gateImageNode(node,paths){if(!C)return;let job=node.imageLoadJob=(node.imageLoadJob||0)+1;if(paths.every(path=>C.has(path))){node.classList.remove('art-pending');return}node.classList.add('art-pending');C.warm(paths).then(()=>{if(node.imageLoadJob===job)node.classList.remove('art-pending')});}
function handPaths(player=0){
 const face=D.side(g,player),cards=g.hands[player];
 return [...cards.main.map(id=>U.artwork(id,face).image),...cards.assist.map(id=>U.supportArtwork(R.style(id),face).image)];
}
function syncHandArt(){if(!C||pending())return;let paths=handPaths(),key=paths.join('|');if(key===handArtKey)return;handArtKey=key;handReady=false;let job=++handArtJob;$('hand').classList.add('art-pending');$('playBtn').disabled=true;C.warm(paths).then(()=>{if(job!==handArtJob)return;handReady=true;$('hand').classList.remove('art-pending');if(!pending()){renderHand();renderControls();C.warm(handPaths(1))}});}
function warmNextCards(){
 if(!C||g.phase==='over')return;
 const mine=handPaths(),rival=handPaths(1);
 C.warm(mine).then(()=>C.warm(rival));
}
function prepareArt(e){if(typeof Image==='undefined')return Promise.resolve();let paths=new Set([...(e.odds?.command?.points?['assets/story/walkoff.webp']:[]),V.resultPresentation(e).image,...(e.steal&&!e.steal.skipped?[V.resultPresentation(e.steal.event).image]:[])]);for(let p=0;p<2;p++){let pick=e.picks[p];for(let pool of ['main','assist']){let id=pick[pool==='main'?'id':'help'];if(!R.isBasic(id))paths.add(pool==='main'?U.artwork(id,p===e.attack?0:1).image:U.supportArtwork(R.style(id),p===e.attack?0:1).image)}}if(C)return C.warm(paths);return Promise.allSettled([...paths].map(src=>new Promise(resolve=>{let img=new Image();img.onload=()=>{if(img.decode)img.decode().catch(()=>{}).finally(resolve);else resolve()};img.onerror=resolve;img.src=src})));}
let parkAudio,liveTurn,playedPhase;
function armPark(){
 liveTurn=g.last;playedPhase='';
 try{
  const A=window.AudioContext||window.webkitAudioContext;
  if(!A)return;
  parkAudio=window.SummerFX?window.SummerFX.context():new A();if(!parkAudio)return;
  parkAudio.resume().catch(()=>{});
 }catch{}
}
function parkCue(e){
 if(!parkAudio||g.last!==liveTurn||playedPhase===phase)return;
 playedPhase=phase;
 if(!e.rest)window.Ballpark81?.call(parkAudio,e.type,e.winner===0,!!(e.runs||e.over),e.picks?.[e.attack]?.action&&G.base(e.picks[e.attack].action)==='wait');
}
function submit(fallback=false,decision=''){if(!handReady||pending()||g.phase!=='play'||$('neighborhood').open)return;for(let pool of ['main','assist']){let error=practiceError(pool,selected[pool]);if(error){toast(error);return}}let pick=D.needsRest(g,0,selected)?{rest:true,main:selected.main}:fallback?{main:0,assist:selected.assist,fallback:true}:selected;try{D.play(g,{...pick,command:decision.startsWith('cmd-')?decision.slice(4):null,walk:decision==='walk'});g.boostArmed=false;}catch(e){toast(e.message);return}trayOrigins=['main','assist'].map(k=>$('selected-'+k).getBoundingClientRect?.());armPark();g.awaiting=true;save();held90=false;shown90='';turnCompact=prefs.compact&&!g.practice;let token=++artToken;phase=g.last.rest?'result':'locked';elapsed=0;previous=0;scheduleBattle();artReady=g.last.rest||typeof Image==='undefined';render();if(!artReady)Promise.race([prepareArt(g.last),new Promise(resolve=>setTimeout(resolve,350))]).finally(()=>{if(token!==artToken)return;artReady=true;elapsed=0;render();warmNextCards()})}
function lineScore(){
 if(g.practice||g.inning<7)return '';
 const cells=g.startInning===7||g.inning===7||g.history.some(e=>e.inning===7)?[7,8,9]:[8,9], ended=g.phase==='over'||g.suddenDeath;
 const rows=[0,1].map(p=>{
  const runs=cells.map(n=>[...g.history,...(g.baseLog||[])].reduce((sum,e)=>sum+(!e.decider&&e.inning===n&&e.attack===p?e.runs||0:0),0));
  const cols=cells.map((n,i)=>{
   const now=n===g.inning&&p===g.attack&&!ended;
   const skipped=n===9&&p===1&&ended&&g.attack===0&&!g.suddenDeath;
   const played=n<g.inning||n===g.inning&&(p<=g.attack||ended);
   return '<td class="'+(now?'batting':'')+'">'+(skipped?'X':!played?'–':g.legacyLine?'·':runs[i])+'</td>';
  }).join('');
  return '<tr><th scope="row">'+(p?'상대':'우리')+'</th>'+cols+'<td>'+g.score[p]+'</td></tr>';
 });
 return '<table class="line73" aria-label="이닝별 득점"><thead><tr><th>팀</th>'+cells.map(n=>'<th>'+n+'</th>').join('')+'<th>득점</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>';
}
function showInningChange(){let decider=g.last.transition==='승부결정전';g.changePending=true;save();$('changeTitle').textContent=decider?'동점! 마지막 카드 승부':g.attack===0?'우리 팀 공격':'우리 팀 수비';$('changeKicker').textContent=decider?'9회 종료 · 승부결정전':'3 OUT · 공수교대';$('changeInning').textContent=decider?'주자 없이, 한 번의 확률 승부':g.inning+'회 '+(g.attack===0?'초':'말');$('changeRecovery').textContent=decider?'양 팀 체력 100 · 마지막 카드로 승패 확정':'양 팀 체력 +35 · 나 '+g.stamina[0]+' / 상대 '+g.stamina[1];$('changeLines').innerHTML=lineScore();$('inningChange').dataset.mode=decider?'decider':g.attack===0?'attack':'defense';$('inningChange').showModal();}
function acknowledgeChange(){g.changeSeenTurn=g.turn;g.changePending=false;save();$('inningChange').close();next();}
function next(){if(phase!=='result')return;if(!g.practice&&g.last?.transition&&!g.last.over&&g.changeSeenTurn!==g.turn){showInningChange();return;}if(g.demo&&g.phase==='play'&&typeof beginNeighborhoodRefill==='function'&&beginNeighborhoodRefill())return;if(g.practice){if(g.practice.step<2){X.prepareLesson(g,g.practice.step+1);phase='choose';selected={main:-1,assist:-1};activePool='main';save();render();return}try{localStorage.setItem('matchday-practice-complete','1')}catch(e){}$('review74').innerHTML='';$('endTitle').textContent='이제 실전으로!';$('endScore').textContent='코스 읽기 · 보조 조합 · 체력 회복';$('endReason').textContent='3개 상황을 모두 연습했어요. 실전에서는 상대 코스가 비공개이고, 2이닝 최종 점수로 승부하고 동점은 마지막 카드 승부로 정합니다.';$('againBtn').textContent='지역 고르고 실전 시작';$('endLogBtn').hidden=true;$('ending').showModal();return}g.awaiting=false;save();if(g.phase==='over'){ending();return}phase='choose';selected={main:-1,assist:-1};activePool='main';render();save()}
function tacticalReview(game){
 const list=game.history.filter(e=>!e.rest&&e.picks?.[0]&&e.picks[1]);
 const weight=e=>e.decider?90:(e.runs||0)*9+(e.steal?.home?7:0)+(e.inning===9?4:0)+(e.before?.bases?.[2]?3:0)+(e.signal?3:0)+(e.readLabel?2:0)+(e.odds?.plan?1:0);
 const key=list.slice().sort((a,b)=>weight(b)-weight(a))[0];
 const steals=(game.baseLog||[]).filter(x=>!x.pickoff);
 const perfect=list.filter(e=>e.perfect).length;
 const runs=steals.length?' · 도루 '+steals.filter(x=>x.ok).length+'/'+steals.length:'';
 const total=list.reduce((sum,e)=>sum+(e.readHeal||0),0);
 let out='<section class="review74"><b>감독 복기'+(perfect?' · 완벽한 작전 '+perfect+'회':'')+'</b><small>전술 적중 '+list.filter(e=>e.readLabel).length+'회 · 체력 +'+total+runs+'</small>';
 out+=review89(game);
 const hero=list.find((e,i)=>e.odds?.command?.golden&&game.winner===0&&(e.decider||e.over||(!e.attack&&e.before.score[0]<=e.before.score[1]&&list.slice(0,i+1).every(t=>t.after.score[0]>t.after.score[1]))));
 if(hero)out+='<p class="hero83">★ '+(hero.decider?'승부결정전 승리':hero.over?'마지막 아웃':hero.inning+'회 초부터 끝까지 지킨 리드')+'<br>'+hero.odds.command.name+' · '+G.N[hero.odds.command.old]+' → '+G.N[hero.type]+'</p>';
 if(key){
  const e=key,m=e.picks[0],foe=e.picks[1],a=e.attack,opp=G.base(foe.action);
  const tag=e.decider?'승부결정전':e.inning+'회'+(a?' 말':' 초')+' · '+(e.before?.outs||0)+'아웃';
  const result=G.N[e.type]+(e.steal?.home?' → '+G.N[e.steal.type]:'')+(e.runs?' · '+e.runs+(a?'실점':'득점'):'');
  const advice=e.readLabel?e.readLabel+(e.readHeal?' · 체력 +'+e.readHeal:' · 체력 최대'):
   e.counterHint?e.counterHint+' · 다음엔 패턴을 바꿔 보세요.':
   !a&&opp==='bait'?'유인구엔 볼 고르기로 볼넷을 노려보세요.':
   a&&opp==='power'?'강타에는 유인구로 헛스윙을 노려보세요.':
   a&&opp==='wait'?'공을 기다리는 상대에겐 직구가 유리해요.':
   e.odds?.plan?.text||e.odds?.read?.title||'상대가 쓴 코스를 확인해 보세요.';
  out+='<p><b>'+tag+'　'+result+'</b><br>우리 '+R.info(m.id,a).name+' + '+R.info(m.help,a,'assist').name+'<br>상대 '+R.info(foe.id,1-a).name+' + '+R.info(foe.help,1-a,'assist').name+'</p><em>'+advice+'</em>';
 }
 for(const e of list.filter(e=>e.odds?.command)){
  const c=e.odds.command;
  out+='<small>'+e.inning+'회 '+(e.attack?'말':'초')+' · '+c.name+' × '+c.against+' · '+c.text+'<br>'+G.N[c.target]+' '+c.before.toFixed(1)+'% → '+c.after.toFixed(1)+'% · '+(c.golden?'★ '+G.N[c.old]+' → ':'결과 ')+G.N[e.type]+'</small>';
 }
 for(const sign of list.filter(e=>e.signal?.changed)){
 if(sign)out+='<small>사인 변경 · '+R.info(sign.signal.from,sign.attack,'assist').name+' → '+R.info(sign.picks[0].help,sign.attack,'assist').name+' · '+G.N[sign.type]+'<br>'+(sign.attack?'상대 출루·희생 저지':'출루·희생 성공')+' 확률 '+sign.signal.prior.toFixed(1)+'% → '+sign.signal.final.toFixed(1)+'%</small>';}
 const late=list.filter(e=>e.inning===9&&!e.decider);
 if(late.length){
  const bonus=late.filter(e=>e.odds?.stars?.some(t=>t.ours&&t.trait==='9회 여력')).length;
  const against=late.filter(e=>e.odds?.stars?.some(t=>!t.ours&&t.trait==='상대 9회 여력')).length;
  out+='<small>9회 시작 체력 '+late.at(-1).staminaBefore?.[0]+' · 체력 우위 '+bonus+'회 / 열세 '+against+'회</small>';
 }
 const last=game.baseLog?.[0];
 if(last&&(last.outs===3||last.wildThrow||!key))out+='<small>'+last.inning+'회 '+last.label+(last.wildThrow?' 악송구':last.ok?' 성공':' 실패')+' · '+last.outs+'아웃</small>';
 return out+'</section>';
}
function ending(){if(g.demo&&typeof completeNeighborhood==='function'&&completeNeighborhood())return;$('againBtn').textContent='새 상대와 한 판 더';$('endLogBtn').hidden=false;let win=Number.isInteger(g.winner)?g.winner:g.score[0]>g.score[1]?0:g.score[0]<g.score[1]?1:null;$('endTitle').textContent=win===null?'무승부':(g.suddenDeath?'승부결정전 · ':'')+(win===0?'우리 팀 승리!':'다음엔 뒤집자!');$('endScore').textContent=mySchool()+' '+g.score[0]+' : '+g.score[1]+' '+otherSchool();$('endReason').textContent=(g.suddenDeath?'9회 동점 뒤 마지막 카드 룰렛으로 승패 확정. ':'2이닝 승부 · ')+g.turn+'번의 카드 배틀. 경기 기록에서 조합과 확률을 돌아보세요.';$('review74').innerHTML=tacticalReview(g);const paid=window.League?.payFree(g);if(paid)$('endReason').textContent+=' +'+paid+'코인 · 보유 '+window.League.data.coins+'코인';$('ending').showModal();}

function showTeamInfo(){let visible=g.history.filter((e,i)=>!e.rest&&(!pending()||phase==='result'||i>0)).slice(0,3);$('teamInfoBody').innerHTML=teams().map((t,p)=>{let trait=R.teamTraits.get(g.clubs[p]);return '<article class="team-info-card"><img src="'+t.emblem+'" alt="" width="70" height="70"><div><b>'+(p===0?'나':'상대')+' · '+(p?otherSchool():mySchool().replace(/[<>&]/g,''))+' / '+t.mascot+'</b><strong>'+trait.name+'</strong><span>강점: '+trait.plus+'</span><span>약점: '+trait.minus+'</span></div></article>'}).join('')+'<h3>'+D.report89(g).identity+'형 · 학교 성향</h3><p>공격 '+D.report89(g).bat+' · 수비 '+D.report89(g).arm+'</p><h3>상대의 최근 공개 작전</h3><p class="public-team-history">'+(visible.length?visible.slice().reverse().map(e=>R.info(e.picks[1].id,e.attack===1?0:1).name).join(' → '):'아직 공개한 작전이 없어요.')+'</p><small>공개가 끝난 턴만 표시해요. 팀 특성은 양 팀에 같은 규칙으로 적용돼요.</small>';$('teamInfo').showModal();}
function rivalNotes(e){
 const actions=e.odds?.stars?.filter(x=>!x.ours&&x.text.startsWith('상대 '))||[];
 return actions.length?'<p class="counter73">'+actions.map(x=>x.text).join(' / ')+'</p>':'';
}
function records(){if(pending()&&phase!=='result')return;$('recordBody').innerHTML=g.history.length?g.history.map(e=>e.rest?`<article class="record-line"><b>${e.inning}회${e.attack===0?'초':'말'} · ${G.N[e.type]}</b><p>${e.why}</p></article>`:`<article class="record-line"><b>${e.decider?'승부결정전':e.inning+'회'+(e.attack===0?'초':'말')} · ${e.rest?'체력 부족 · '+G.N[e.type]:G.N[e.type]} · 추첨 ${e.chance.toFixed(2)}%${e.extraOuts?' · 고갈 +'+e.extraOuts+'아웃':''}${e.steal?' → '+(e.steal.skipped?'도루 생략':G.N[e.steal.type]+' '+e.steal.event.chance.toFixed(2)+'%'):''}</b><p>나: ${R.info(e.picks[0].id,e.attack===0?0:1).name} + ${R.info(e.picks[0].help,e.attack===0?0:1,'assist').name}</p><p>상대: ${R.info(e.picks[1].id,e.attack===1?0:1).name} + ${R.info(e.picks[1].help,e.attack===1?0:1,'assist').name}</p>${rivalNotes(e)}<small>${e.why}</small></article>`).join(''):'아직 첫 배틀 전이에요.';if(g.baseLog?.length)$('recordBody').innerHTML=g.baseLog.map(r=>'<article class="record-line"><b>'+r.inning+'회'+(r.attack?'말':'초')+' · '+r.label+(r.wildThrow?(r.runs?' 악송구 · 1실점':' 악송구 · 진루'):r.ok?' 성공':' 실패')+'</b><p>성공률 '+r.chance+'% · '+r.outs+'아웃</p></article>').join('')+$('recordBody').innerHTML;$('recordBody').innerHTML=lineScore()+$('recordBody').innerHTML;$('records').showModal()}
function startPractice(){if(!X)return;try{if(!g.practice)localStorage.setItem(PRACTICE_KEY,JSON.stringify(g))}catch(e){}g=D.create(seed(),club,(club+1)%10);X.prepareLesson(g,0);phase='choose';selected={main:-1,assist:-1};activePool='main';$('setup').close();save();render();}
function leavePractice(){++artToken;artReady=true;let old;try{old=JSON.parse(localStorage.getItem(PRACTICE_KEY));localStorage.removeItem(PRACTICE_KEY)}catch(e){}if(old?.v===8&&!old.practice){g=D.upgrade(old);phase=g.awaiting?'result':'choose';club=g.clubs[0];selected={main:-1,assist:-1};activePool='main';save();render();}else newGame();renderClubs();$('setup').showModal();}
function newGame(){++artToken;artReady=true;const opponent=(club+1+Math.floor(Math.random()*9))%10;
 if(window.League&&window.Neighborhood){
  const theme=window.League.data.active||'mix';
  g=window.Neighborhood.create(seed(),club,theme,'free',{main:window.League.info(club,theme).main,rival:opponent,returning:true});
  delete g.demo;
 }else g=D.create(seed(),club,opponent);
 g.coinId=Date.now()+'-'+seed();g.cardBook=window.League?.book();phase='choose';selected={main:-1,assist:-1};activePool='main';save();render()}
function ruleTab(tab){if(tab==='formal')$('teamTraitsRules').innerHTML=B.TEAMS.map((t,i)=>{let trait=R.teamTraits.get(i);return '<article class="team-trait-rule"><b>'+t.region+' · '+t.mascot+' / '+trait.name+'</b><span>강점: '+trait.plus+'</span><span>약점: '+trait.minus+'</span></article>'}).join('');for(let id of ['quick','formal','cards','matchups']){$('rule-'+id).hidden=id!==tab;$("tab-"+id).className=id===tab?'active':'';$("tab-"+id).setAttribute('aria-selected',String(id===tab))}if(tab==='cards')renderCatalog();if(tab==='matchups')$('matchupBody').innerHTML='<p>같은 코스: 안타 +18%p / 다른 코스: −9%p. 구종·고유·보조·체력으로 추가 보정합니다. 번트·희생플라이는 별도 타격 분포입니다. 도루·견제는 타석 전에 별도 룰렛으로 판정합니다. 타순은 그대로예요.</p><p>주력 고유는 대상 확률의 28%를 이동합니다. 보조는 타격·투구 스타일로 적용됩니다. 파워업은 장타 비중, 컨택업은 안타, 소극적은 볼넷, 맞춰잡기는 땅볼 확률을 높입니다. 보조 도감에서 상세 보정을 확인하세요.</p><p>체력 30 미만: 공격팀 안타 −8%p / 수비팀 안타 +8%p. 확률 이동은 남아 있는 대상 범위 내로 제한됩니다.</p>'}
function renderCatalog(){let ids=rulePool==='main'?G.ALL:R.SUPPORT_IDS;let matches=ids.filter(id=>(rulePool==='assist'||ruleGroup==='all'||G.META[id].family===ruleGroup)&&(!ruleQuery||[rulePool==="main"?R.tactic(id,ruleSide).name:"",R.info(id,ruleSide,rulePool).name,R.info(id,ruleSide,rulePool).text,R.info(id,ruleSide,rulePool).original,R.info(id,ruleSide,rulePool).collectionId||''].join(' ').includes(ruleQuery)));$('catalogGrid').innerHTML=matches.map(id=>`<button class="catalog-card" data-inspect-id="${id}" data-side="${ruleSide}">${V.card(id,ruleSide,rulePool,{hero:g.demo?.hero}).replace('loading="eager"','loading="lazy"')}</button>`).join('')||'<p>검색 결과가 없어요.</p>';$('catalogGroup').disabled=rulePool==='assist';$('catalogCount').textContent=(rulePool==='main'?'기본 60 · EX 42':'보조 8스타일 · 공격/투구 양면')+' · 현재 '+matches.length+'종';$('catalogAttack').className=ruleSide===0?'active':'';$('catalogDefense').className=ruleSide===1?'active':'';$('catalogMain').className=rulePool==='main'?'active':'';$('catalogAssist').className=rulePool==='assist'?'active':''}
function inspect(id,side,pool='main',slot=-1){if(!R.isBasic(id)&&!G.ALL.includes(id))return;inspectId=id;inspectSide=side;inspectPool=pool;inspectSlot=slot;renderInspect();if(!$('cardDetail').open)$('cardDetail').showModal()}
function cardBoost(id,side){
 const c=window.League?.profile(id,side)||R.career(id,side,g.cardBook?.[id]),t=R.tactic(id,side);
 return c.level?(c.level===3?'적중 회복 +10 · ':'')+c.label+' 최대 +'+c.points+'%p · 예선 '+t.condition+' 추가 +'+c.level+'%p':c.label+' · 기본 확률';
}
function cardGuide80(id,side,pool){
 const m=R.info(id,side,pool),basic=R.isBasic(id),main=pool==='main',b=m.base;
 const cost=m.cost<0?'체력 +'+(-m.cost):m.cost?'체력 −'+m.cost:'체력 소모 없음';
 const entries={
 contact:['안타로 주자를 내보낼 때','직구를 노려요.','변화구에 타이밍을 뺏겨요.','강타 → 노려치기'],
 power:['한 번에 장타를 노릴 때','직구에 강해요.','유인구에 헛스윙하기 쉬워요.','노려치기로 출루 → 강타'],
 push:['1루 주자의 병살을 피할 때','무사·1사 1루에서 단타를 노려요.','강속구는 안타 확률을 낮춰요.','강타 → 밀어치기'],
 wait:['공을 골라 출루할 때','유인구를 참으면 볼넷이 늘어요.','직구를 흘리면 삼진 위험이 커요.','강타 → 기다리기'],
 bunt:['아웃 하나로 주자를 보낼 때','무사·1사에 주자가 필요해요. 3루에 있으면 스퀴즈예요.','전진 수비와 유인구에 약해요.','노려치기로 출루 → 희생번트'],
 sf:['외야 뜬공으로 한 점을 낼 때','무사·1사 3루에서 쓸 수 있어요.','낮은 공은 띄우기 어려워요.','노려치기 후 3루 주자 → 희생플라이'],
 clutch:['2루나 3루 주자를 불러들일 때','2아웃이면 안타 확률이 올라요.','유인구에 약해요.','노려치기 후 득점권 → 적시타 노리기'],
 steal:['한 베이스를 더 노릴 때','도루 버튼으로 뛰면 성공률이 12%p 올라요.','타격으로 쓰면 도루 없이 땅볼의 20%를 단타로 바꿔요.','노려치기로 출루 → 전력 질주 타격'],
 fast:['공을 기다리는 타자를 만났을 때','지켜보는 타자에게 삼진을 노려요.','강타와 노려치기에 약해요.','유인구 → 직구'],
 breaking:['노려치기를 예상할 때','타이밍을 뺏어 안타를 줄여요.','타자가 코스를 맞히면 안타 위험이 커요.','직구 → 변화구'],
 bait:['큰 스윙을 유도할 때','강타와 적시타 노리기에 강해요.','기다리는 타자는 볼넷을 얻기 쉬워요.','직구 → 유인구'],
 strikeout:['삼진으로 주자를 묶을 때','정면 승부로 안타를 줄여요.','체력을 많이 써요. 다음 타석도 확인하세요.','변화구 → 강속구'],
 infield:['번트를 막거나 병살을 노릴 때','무사·1사 1루면 병살 기회예요.','밀어치기에는 내야 뒤가 열려요.','직구 → 내야 수비'],
 deep:['외야 장타를 경계할 때','낮은 공으로 희생플라이를 막아요.','외야 앞 단타를 조심하세요.','외야 수비 → 다음 타석 유인구'],
 hold:['주자가 멀리 리드할 때','견제 버튼으로 던지면 성공률이 12%p 올라요.','타자에게 던지면 단타의 10%만 땅볼로 바뀌어요. 안타도 가능해요.','퀵 투구 → 다음 타석 직구']
 };
 const support=side?[
 ['강타를 막을 때','볼넷이 늘 수 있어요.'],['1루 주자를 병살로 잡을 때','2아웃이면 병살을 노릴 수 없어요.'],['기다리는 타자와 승부할 때','직구를 읽히면 장타 위험이 있어요.'],['만루에서 밀어내기를 피할 때','강타를 막으려면 장타 억제도 살펴보세요.'],['다음 타석을 위해 쉴 때','득점권에서는 안타 하나가 위험해요.'],['견제로 주자를 잡을 때','투구를 선택하면 타자와 승부해요.'],['장타를 땅볼로 막을 때','삼진이 필요하면 완급조절도 살펴보세요.'],['헛스윙을 유도할 때','삼진이 보장되지는 않아요.']
 ]:[
 ['주력 강점에 맞춰 장타를 노릴 때','한 점만 필요하면 안타 확률을 확인하세요.'],['안타로 한 점을 낼 때','홈런 비중이 줄어요.'],['기다리지 않고 칠 때','기다리기와 쓰면 볼넷이 줄어요.'],['유인구를 골라낼 때','장타가 필요할 때는 불리해요.'],['다음 강타를 준비할 때','안타 확률이 조금 낮아져요.'],['도루나 히트앤드런을 노릴 때','도루는 별도 버튼으로 시도해요.'],['3루 주자를 불러들일 때','낮은 공에 주의하세요.'],['삼진을 피하고 단타를 노릴 때','홈런 비중이 줄어요.']
 ];
 const [goal,good,risk,chain]=basic?['체력이 부족할 때',m.text,'무작위라서 조합을 미리 정할 수 없어요.']:main?entries[b]:[support[m.style][0],m.text,support[m.style][1]];
 const row=(title,copy,kind='')=>'<div class="line81 '+kind+'"><b>'+title+'</b><span>'+copy+'</span></div>';
 const live=g.attack===side&&!pending()&&g.phase==='play',plan=live&&main&&!basic&&R.planFor(g,id),link=live&&main&&!basic&&R.sequence(g,id);
 let html='<header><small>'+(side?'수비':'공격')+' · '+(main?'주력':'보조')+(main&&!basic?' · '+m.zone:'')+'</small><strong>'+goal+'</strong><em>'+cost+(m.style===5||['steal','hold'].includes(b)?' (타석)':'')+'</em></header>';
 if(main&&!basic){
  const p=R.profile(id,side);
  const ex=R.special86(id,side,g);
  if(ex)html+=row('EX 특성',ex.when+' · '+ex.name+' 최대 +'+ex.points+'%p. 상성 열세이거나 룰렛에 해당 결과가 없으면 발동하지 않아요.','plus81');
  if([p.kind,p.strong,p.weak].includes('커터'))html+=row('구종','커터는 직구처럼 오다가 글러브 쪽으로 살짝 꺾이는 컷 패스트볼이에요.');
  if(p.kind==='커트')html+=row('타격','커트는 까다로운 공을 파울로 걷어내는 기술이에요.');
  html+=row('내 유형',R.traits84(id,side).join(' · '))+row('강점','▲ '+p.strong+'　최대 +21%p · 조합 시 +30%p','plus81')+row('약점','▼ '+p.weak+'　최대 −12%p · 작전 차단','warn81');
 }else html+=row('이럴 때',good,'plus81')+row('주의',risk,'warn81');
 if(basic)return html+row('사용 한도','주력과 보조 각각 경기당 3회');
 const t=main&&R.tactic(id,side,g);
 const mates=main?t.pair:[...new Set(G.ALL.filter(x=>R.tactic(x,side)?.partner===m.style).map(x=>R.info(x,side).name))].slice(0,2).join(' 또는 ');
 html+=row('조합',(main?'보조 · ':'주력 · ')+(mates||'상황에 맞게 선택'));
 if(main)html+=row('연계',link?'지금 가능 · '+link:'스토리 예시 · '+chain,link?'plus81':'');
 if(plan)html+=row('지금 작전',plan[0]+' · '+G.N[plan[1]]+' 최대 +'+plan[2]+'%p','plus81');
 const unique=m.text.split('고유 효과: ')[1];
 if(unique)html+=row('고유 효과',unique.replace(': ',' → ').replace(' 쪽으로 옮깁니다.',' 확률로 전환'));
 const target=main&&(t.target==='SB'?'단타':t.target==='CS'?'땅볼':t.label);
 let more=row('상성','상대와 맞붙을 때의 유불리예요. '+(main?explain79(id,side):'보조는 주력의 효과를 조절해요.'));
 more+=row('활용',main?'지정 보조를 같은 타석에 내면 스토리에서 '+target+' 확률이 최대 3%p 올라요. 해당 결과가 가능해야 해요.':'추천 주력 중 한 장과 같은 타석에 사용하세요.');
 if(main)more+=row('연계 조건','스토리에서 같은 이닝, 같은 공수의 직전 타석과 이어져요. 랜덤 주력은 제외해요.')+row('강화',cardBoost(id,side));
 if(G.META[id]?.source&&main)more+=row('EX 특전','지정 보조와 함께 내면 체력 4 회복');
 if(unique&&unique.includes('28%'))more+=row('확률 읽기','땅볼이 20%라면 그중 28%는 5.6%p예요. 다른 보정도 함께 적용돼요.');
 return html+'<details><summary>상성 · 활용'+(main?' · 강화':'')+' 자세히 보기</summary>'+more+'</details>';
}
function renderInspect(){let job=++inspectArtJob;let main=inspectPool==='main';$('inspectCard').innerHTML=V.card(inspectId,inspectSide,inspectPool,{hero:g.demo?.hero,large:true,remaining:D.wildRemaining(g,0,inspectPool)});if(C&&!R.isBasic(inspectId)){let path=main?U.artwork(inspectId,inspectSide).image:U.supportArtwork(R.style(inspectId),inspectSide).image;$('inspectCard').classList.add('art-pending');C.load(path).then(()=>{if(job===inspectArtJob)$('inspectCard').classList.remove('art-pending')});}else $('inspectCard').classList.remove('art-pending');
 $('inspectTitle').textContent=R.info(inspectId,inspectSide,inspectPool).name+' · '+(main?'주력':'보조');$('inspectOther').textContent=(inspectSide===0?'수비면':'공격면')+' 보기';$('cardGuide80').innerHTML=cardGuide80(inspectId,inspectSide,inspectPool);$('cardDetail').scrollTop=0;let own=D.isChosen(inspectSlot)&&!pending()&&inspectSide===D.side(g,0);$('inspectChoose').hidden=!own;$('inspectChoose').disabled=own&&!!(D.cardError(g,inspectPool,inspectSlot,selected)||practiceError(inspectPool,inspectSlot));$('inspectChoose').textContent=selected[inspectPool]===inspectSlot?'선택 해제':(D.side(g,0)===0?'공격면':'수비면')+' · '+(main?'주력으로':'보조로')+' 선택'}
function selectedRegion(){try{const i=localStorage.getItem('matchday-region');if(i!==null&&B.TEAMS[+i])return +i}catch{}return g.clubs[0]}
function renderClubs(){let chosen=B.TEAMS[club];$('clubList').innerHTML=B.TEAMS.map((t,i)=>`<button data-club="${i}" class="team-choice ${club===i?'active':''}" aria-pressed="${club===i}" aria-label="${t.region} 지역 선택" style="--club:${t.color}"><span class="team-choice-check" aria-hidden="true">✓</span><img src="${t.emblem}" alt="" width="100" height="100" decoding="async" draggable="false"><b>${t.region}</b></button>`).join('');$('selectedClubEmblem').src=chosen.emblem;$('selectedClubEmblem').alt=chosen.region+' 지역';$('selectedClubRegion').textContent=chosen.region;$('selectedClubMascot').textContent=R.teamTraits.get(club).name;$('selectedClubMotto').textContent='고교야구 지역 특성';let trait=R.teamTraits.get(club);$('selectedClubPlus').textContent='강점 · '+trait.plus;$('selectedClubMinus').textContent='약점 · '+trait.minus;$('selectedClub').style.setProperty('--club',chosen.color);$('startBtn').textContent='바로 경기';$('demoBtn').textContent=g?.demo?'스토리 이어하기':window.League?.pending()?'스토리 · 전술 보상':window.League?.data.cup?'전국대회 '+window.Neighborhood.rounds[window.League.data.cup.round]+' 이어하기':'고교야구 여름 예선';$('practiceBtn').disabled=!!g?.demo;$('practiceBtn').hidden=!!g?.demo;$('resumeBtn').hidden=!g||g.setupPending||g.phase!=='play'||!!g.demo;$('teamStartHint').hidden=$('resumeBtn').hidden;}
function openTeamSelection(){club=selectedRegion();renderClubs();$('setup').showModal();}
let pressTimer,pressOrigin,suppressHandClick=false,swipe;
function stopSwipe(){
 if(!swipe)return;
 swipe.el.style.removeProperty('--pull');
 swipe.el.classList.remove('pulling');
 swipe=null;
}
$('hand').addEventListener('pointerdown',e=>{
 stopSwipe();
 const b=e.target.closest('[data-slot]');
 if(!b||b.disabled||!e.isPrimary||e.button!==0||pending())return;
 swipe={el:b.parentElement,b,x:e.clientX,y:e.clientY,id:e.pointerId};
});
$('hand').addEventListener('pointermove',e=>{
 if(!swipe||e.pointerId!==swipe.id||suppressHandClick)return;
 const dy=swipe.y-e.clientY,dx=Math.abs(swipe.x-e.clientX);
 if(!swipe.active&&dx>12&&dx>dy)return stopSwipe();
 if(dy>12&&!swipe.active){
  cancelPress();swipe.active=true;
  swipe.b.setPointerCapture?.(e.pointerId);
 }
 if(swipe.active){
  swipe.el.style.setProperty('--pull',Math.max(0,Math.min(34,dy*.55))+'px');
  swipe.el.classList.add('pulling');
 }
});
$('hand').addEventListener('pointerup',e=>{
 if(!swipe||swipe.id!==e.pointerId)return;
 const {b,y,active}=swipe;
 if(active){
  suppressHandClick=true;
  if(y-e.clientY>=42&&b.getAttribute('aria-pressed')!=='true')choose(b.dataset.pool,+b.dataset.slot);
  setTimeout(()=>suppressHandClick=false,200);
 }
 stopSwipe();
});
$('hand').addEventListener('pointercancel',stopSwipe);
$('hand').addEventListener('pointerleave',()=>{if(!swipe?.active)stopSwipe()});
function cancelPress(){clearTimeout(pressTimer);pressTimer=null;}
$('hand').addEventListener('pointerdown',e=>{suppressHandClick=false;if(pending()||e.button>0)return;let b=e.target.closest('[data-slot]');if(!b||b.disabled)return;pressOrigin=[e.clientX,e.clientY];cancelPress();pressTimer=setTimeout(()=>{suppressHandClick=true;let pool=b.dataset.pool,slot=+b.dataset.slot;inspect(slot===D.BASIC_INDEX?R.BASIC_ID:g.hands[0][pool][slot],D.side(g,0),pool,slot);},450);});
$('hand').addEventListener('pointermove',e=>{if(pressOrigin&&Math.hypot(e.clientX-pressOrigin[0],e.clientY-pressOrigin[1])>10)cancelPress()});for(let event of ['pointerup','pointercancel','pointerleave'])$('hand').addEventListener(event,cancelPress);
document.addEventListener?.('error',e=>{let img=e.target;if(img?.classList?.contains('card-sprite'))img.parentElement.classList.add('image-unavailable')},true);
for(const pool of ['main','assist'])$('selected-'+pool).onclick=()=>{
 if(pending()||!handReady)return;
 selected[pool]=-1;activePool=pool;render();
};
$('hand').onclick=e=>{if(suppressHandClick){suppressHandClick=false;return}let zoom=e.target.closest('[data-inspect-slot]');if(zoom&&!pending()){let pool=zoom.dataset.pool,slot=+zoom.dataset.inspectSlot;inspect(slot===D.BASIC_INDEX?R.BASIC_ID:g.hands[0][pool][slot],D.side(g,0),pool,slot);return}let c=e.target.closest('[data-slot]');if(c)choose(c.dataset.pool,+c.dataset.slot)};$('mainTab').onclick=()=>{if(!pending()){activePool='main';render()}};$('assistTab').onclick=()=>{if(!pending()){activePool='assist';render()}};$('playBtn').onclick=()=>{if(pickoffReady79())$('baseBtn').onclick();else submit()};$('fallbackBtn').onclick=()=>submit(true);$('nextBtn').onclick=next;$('recordBtn').onclick=records;$('helpCards80').onclick=()=>{ruleSide=D.side(g,0);rulePool='main';ruleGroup='all';ruleQuery='';$('catalogGroup').value='all';$('catalogSearch').value='';ruleTab('cards')};$('rulesBtn').onclick=()=>{ruleTab('quick');$('help').showModal()};$('codexBtn').onclick=()=>{ruleTab('cards');$('help').showModal()};$('againBtn').onclick=()=>{$('ending').close();if(g.practice)leavePractice();else newGame()};$('endLogBtn').onclick=records;
$('help').onclick=e=>{let tab=e.target.closest('[data-rule-tab]');if(tab){ruleTab(tab.dataset.ruleTab);return}let c=e.target.closest('[data-inspect-id]');if(c)inspect(c.dataset.inspectId,+c.dataset.side,rulePool)};$('catalogAttack').onclick=()=>{ruleSide=0;renderCatalog()};$('catalogDefense').onclick=()=>{ruleSide=1;renderCatalog()};$('catalogMain').onclick=()=>{rulePool='main';renderCatalog()};$('catalogAssist').onclick=()=>{rulePool='assist';renderCatalog()};$('catalogSearch').oninput=e=>{ruleQuery=e.target.value;renderCatalog()};$('catalogGroup').onchange=e=>{ruleGroup=e.target.value;renderCatalog()};$('inspectOther').onclick=()=>{inspectSide=1-inspectSide;renderInspect()};$('inspectChoose').onclick=()=>{choose(inspectPool,inspectSlot);$('cardDetail').close()};for(let b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();$('clubList').onclick=e=>{let b=e.target.closest('[data-club]');if(b){club=+b.dataset.club;try{localStorage.setItem('matchday-region',String(club))}catch{}renderClubs()}};$('practiceBtn').onclick=startPractice;$('exitPracticeBtn').onclick=()=>{if(g.demo&&typeof leaveNeighborhood==='function')leaveNeighborhood();else leavePractice()};function dugout(){
 if(!handReady||pending()||g.practice)return;
 const me=D.selection(g,selected),calls=D.calls(g,me);
 if(me.error||(!calls.length&&!(g.attack&&!g.boostUsed&&!g.suddenDeath))||D.needsRest(g,1))return;
 $('callBody').innerHTML='<small>감독 사인　·　남은 지시 '+(2-(g.signalsUsed||0))+'회</small><h2 id="callTitle">'+(g.attack?'수비':'공격')+' 작전 선택</h2><b>'+R.info(me.id,g.attack).name+' ＋ '+R.info(me.help,g.attack,'assist').name+'</b><p>'+lastPlays89(D.report89(g))+'<br>'+(( calls.some(x=>x.win==='커터'||x.weak==='커터'))?'커터는 살짝 꺾이는 빠른 공이에요.<br>':'')+'상대 패는 비공개 · 작전을 누르면 바로 승부합니다.</p>';
 $('callChoices').innerHTML=calls.map(x=>'<button data-plan="'+x.id+'" class="sign89"><strong>'+(x.max===48?'★ 대성공 도전 · ':x.win===R.profile(me.id,g.attack).strong?'★ ':'')+x.name+'</strong><em>'+G.N[x.target]+' 최대 +'+x.max+'%p</em><span>적중　'+x.strong+'　·　'+(x.fit?'보조 호흡 ✓':'체력 +6')+'</span><small>차단　'+x.weak+(x.id==='run'?['피치아웃','퀵모션','주자 경계'].filter(y=>y!==x.weak).map(y=>'·'+y).join(''):'')+'</small></button>').join('')+
 '<p>★ 주력 강점 · 상성 승리와 보조 조합, 작전 적중이 겹치면 대성공! 스토리 첫 대성공은 지시 1회 반환 · 적중 시 체력·교체권·사기 획득 · 보통 최대 +11%p (호흡 +14%p) · 차단 시 0</p>'+
 (g.attack&&!g.suddenDeath&&!g.boostUsed?'<button data-plan="walk">고의사구 · '+(g.bases.every(Boolean)?'1실점':'1루 허용')+' (별도 1회)</button>':'')+
 '<button data-plan="cancel">카드 선택으로 돌아가기</button>';
 $('dugout').showModal();
}
$('signalBtn').onclick=dugout;
$('dugout').onclick=e=>{
 const key=e.target.closest('[data-plan]')?.dataset.plan;
 if(!key||!handReady||pending())return;
 $('dugout').close();
 if(key==='cancel')return;
 if(key==='walk'){if(g.attack&&!g.suddenDeath&&D.timeout(g))submit(false,'walk');return}
 if(D.calls(g,D.selection(g,selected)).some(x=>x.id===key))submit(false,'cmd-'+key);
};
$('boostBtn').onclick=()=>{
 if(pending()||!handReady||!g.swaps83)return;
 const box=$('swap83');
 box.innerHTML='<h2>전술 카드 교체</h2><p>한 장을 고르면 이번 경기 덱에서 새로 뽑아요.</p>'+['main','assist'].map(pool=>'<h3>'+(pool==='main'?'주력':'보조')+'</h3>'+g.hands[0][pool].map((id,i)=>'<button data-pool="'+pool+'" data-i="'+i+'">'+R.info(id,g.attack,pool).name+'</button>').join('')).join('')+'<button data-close="1">아껴두기</button>';
 box.onclick=event=>{
  const b=event.target.closest('button');
  if(!b)return;
  box.close();
  if(b.dataset.close||pending())return;
  const pool=b.dataset.pool,i=+b.dataset.i;
  if(!D.swap83(g,pool,i))return toast('지금은 바꿀 카드가 없어요');
  if(selected[pool]===i)selected[pool]=-1;
  activePool=pool;save();render();toast(R.info(g.hands[0][pool][i],g.attack,pool).name+' 획득');
 };
 box.showModal();
};
$('speedBtn').onclick=()=>{if(pending()&&phase!=='result')return;prefs.speed=prefs.speed===1?2:1;storePrefs();renderControls()};$('tempoBtn').onclick=()=>{if(pending()&&phase!=='result')return;prefs.compact=!prefs.compact;storePrefs();renderControls()};$('skipBtn').onclick=skipReveal;
$('startBtn').onclick=()=>{const area=club;if(g.demo&&typeof leaveNeighborhood==='function')leaveNeighborhood();club=area;$('setup').close();newGame();g.setupPending=false;save()};$('theirTeamInfo').onclick=showTeamInfo;$('ourTeamInfo').onclick=showTeamInfo;$('teamBtn').onclick=openTeamSelection;$('resumeBtn').onclick=()=>{club=g.clubs[0];$('setup').close()};$('setup').addEventListener('cancel',e=>{if(g.setupPending)e.preventDefault();else club=g.clubs[0]});window.addEventListener('pagehide',save);
$('changeContinue').onclick=acknowledgeChange;$('inningChange').addEventListener('cancel',e=>e.preventDefault());
if(g){if(g.phase==='play'&&!g.practice){D.upgrade(g);if(!g.awaiting){if(g.signal)g.signalsUsed=Math.max(0,(g.signalsUsed||1)-1);delete g.signal;delete g.timeout;}}if(!g.awaiting&&g.phase==='play'&&D.selection(g,g.aiPick,1).error)D.plan(g);club=g.clubs[0];phase=g.awaiting?'result':'choose';render();if(g.setupPending){club=selectedRegion();renderClubs();$('setup').showModal()}else if(g.phase==='over'&&!g.awaiting&&!g.demo)ending();if(g.changePending)showInningChange();}else{newGame();g.setupPending=true;save();renderClubs();$('setup').showModal()}
function frame(t){queuedFrame=false;let dt=previous?Math.min(.25,(t-previous)/1000):0;previous=t;if(window.SummerFX?.frozen(t)){scheduleBattle();return}if(!held90&&!document.hidden&&!$('help').open&&!$('records').open&&!$('cardDetail').open&&!$('setup').open&&!$('teamInfo').open&&!$('neighborhood').open&&!$('inningChange').open&&artReady&&pending()&&phase!=='result'){if($('matchupReveal').dataset.swing==='yes'&&!$('matchupReveal').hidden&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)dt*=.64;
 elapsed=X?X.advance(elapsed,dt,g.last,turnCompact,prefs.speed):elapsed+dt*prefs.speed;let nextPhase=(X?X.phaseAt(elapsed,g.last,turnCompact):null)||L.phaseAt(elapsed,g.last);if(nextPhase!==phase){
 // Preserve the short transition to the wheel even on a very slow frame.
 if(X&&turnCompact&&X.quick(g.last,true)){
  const stops={assist:['teams',1.55],teams:['matchup',1.95],matchup:['wheel-ready',2.3],rolling:['wheel-stop',7.95]};
  const marker=stops[phase];
  if(marker&&nextPhase!==marker[0]){nextPhase=marker[0];elapsed=marker[1]}
 }
 if(nextPhase==='wheel-ready'&&X){elapsed=X.wheelWindow(g.last,turnCompact)[0];nextPhase='rolling'}
 phase=nextPhase;
 // A slow frame must not consume the start of a newly mounted flip.
 if(X&&['main','attack-assist','assist','teams','matchup'].includes(phase)){
  const w=X.revealWindows(g.last,turnCompact).find(w=>w.phase===phase);
  if(w&&elapsed-w.start>(w.end-w.start)*.06)elapsed=w.start;
 }
 render();if(phase==='result')try{navigator.vibrate?.(g.last.winner===0?[40,30,90]:30)}catch(e){}}updateLive();updateRoulette()}scheduleBattle()}
