// Keep the match roster with the box score. A number can belong to a new player next year.
function openBook(scope='total',sort='points',reverse=false,filter='all',group='score'){
 const c=s.club.career,school=s.club.school,live=c.live,last=c.last;
 const sources={total:'재학생',game:'경기 중',last:'지난 경기',hall:'졸업생'};
 if(!live)delete sources.game;
 if(!last?.box)delete sources.last;
 if(!sources[scope])scope='total';
 const single=scope==='game'||scope==='last';
 const roster=scope==='hall'?school.hall:scope==='last'?last.roster:s.players;
 const cols={points:'득점',kills:'공격',blocks:'블록',aces:'서브',digs:'디그',passes:'리시브',assists:'도움',rate:'공격률',attempts:'시도'};
 if(!single)Object.assign(cols,{games:'경기',mvp:'MVP'});
 const groups={score:['득점','points','kills','blocks','aces'],defense:['연결','digs','passes','assists'],detail:['상세','attempts','rate','games','mvp']};
 const visible=groups[group].slice(1).filter(k=>cols[k]);
 if(!visible.includes(sort)){sort=visible[0];reverse=false}

 const rows=roster.filter(p=>filter==='all'||p.pos===filter).map(p=>{
  const rec=(scope==='hall'?p.record:scope==='game'?live.players[p.id]:scope==='last'?last.box[p.id]:c.records[p.id])||{};
  const points=(rec.kills||0)+(rec.aces||0)+(rec.blocks||0);
  return {...rec,p,points,rate:rec.attempts?Math.round(rec.trackedKills*100/rec.attempts):null};
 }).sort((a,b)=>((b[sort]??(sort==='rate'?-1:0))-(a[sort]??(sort==='rate'?-1:0)))*(reverse?-1:1)||a.p.no-b.p.no);
 const tab=(id,label,active)=>`<button data-bk="${id}" aria-pressed="${active}">${label}</button>`;
 const intro=scope==='last'?last.round+' · '+last.sets.join(' : '):scope==='game'?'실시간 · '+s.setNo+'세트':scope==='hall'?'졸업 당시 통산 기록':'입부 이후 누적 기록';
 openModal(`<section class="wd-book"><h2 tabindex="-1" autofocus>선수 기록실</h2><p>${intro}</p>${school.diary?.length?'<button class="book-open" id="replayDiary">경기 후 이야기 다시 보기 ›</button>':''}<div class="wd-tabs">${Object.entries(sources).map(([k,v])=>tab('scope-'+k,v,scope===k)).join('')}</div>
 <div class="wd-tabs">${['all','OH','OP','MB','S',...(roster.some(p=>p.pos==='L')?['L']:[])].map(k=>tab('pos-'+k,k==='all'?'전체':k,filter===k)).join('')}</div>
 <div class="wd-tabs stats88">${Object.entries(groups).map(([k,v])=>tab('group-'+k,v[0],group===k)).join('')}</div><div class="wd-scroll"><table><thead><tr><th>선수</th>${visible.map(k=>[k,cols[k]]).map(([k,v])=>`<th>${tab('sort-'+k,v+(sort===k?reverse?'↑':'↓':''),sort===k)}</th>`).join('')}</tr></thead><tbody>${rows.map(({p,...r})=>`<tr><th>${p.name}<small>${p.pos} · ${p.year?p.year+'년 차 졸업':'#'+p.no}</small></th>${visible.map(k=>`<td class="${sort===k?'lead':''}">${k==='rate'?r.rate==null?'—':r.rate+'%':r[k]||0}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <p>${rows.length?'열 제목을 눌러 순위를 정렬하세요.':'아직 이 명단에 선수가 없어요.'}</p><p>득점은 공격 득점, 블로킹 득점, 서브 에이스의 합입니다. 리시브는 양호 판정 횟수, 도움은 득점으로 이어진 토스예요. 공격률은 공격 시도 중 득점한 비율이에요.</p></section>`);
 if($('replayDiary'))$('replayDiary').onclick=()=>readDiary();const box=document.querySelector('.wd-book');
 box.onclick=e=>{
  const b=e.target.closest('[data-bk]');if(!b)return;
  const [cmd,k]=b.dataset.bk.split('-'),x=box.querySelector('.wd-scroll').scrollLeft;
  openBook(cmd==='scope'?k:scope,cmd==='sort'?k:sort,cmd==='sort'?k===sort&&!reverse:reverse,cmd==='pos'?k:filter,cmd==='group'?k:group);
  document.querySelector('.wd-scroll').scrollLeft=x;
 };
 $('modal').scrollTop=0;
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(b)openBook(b.dataset.book||(s.started?'game':'total'))});
function writeDiary(){
 const c=s.club.career,r=c.last;if(!r?.box||r.round==='연습경기')return;
 const a=s.club.school,senior=s.players.find(p=>p.grade===3)?.name||'주장',junior=s.players.find(p=>p.grade===1)?.name||'막내';
 const q=r.founding,idx=q?q.n:c.rounds.length,won=r.win;
 const sets=s.setScores,final=sets.at(-1),five=sets.length===5;
 const defense=Object.entries(r.box).sort((a,b)=>b[1].digs-a[1].digs)[0];
 const saver=defense&&defense[1].digs?r.roster.find(p=>p.id===+defense[0])?.name:null;
 const memory=saver?`${saver}의 디그 ${defense[1].digs}개. 기록지에 그 숫자를 적던 매니저가 물었다. “그럼 무릎에 멍은 몇 개야?”`:`세트 스코어 ${r.sets.join(' 대 ')}. 매니저가 기록지를 반으로 접어 유니폼 주머니에 넣었다.`;
 const board=five?`5세트 ${final.join(' 대 ')}. 관중석에서 뒤늦게 박수가 터졌다.`:memory;
 let story;
 if(q){
  story=[
   null,
   [1,'여섯 번째 칸',`“한 명, 두 명… 여섯.”\n버스가 출발하기 전, 주장이 세 번째로 인원을 셌다.\n“다 탔잖아.”\n“작년엔 여기서 한 명 빠졌거든요. 그날 이후로 안 왔어요.”`,won?'맨 뒤에서 “승리도 탔습니다!” 하는 소리가 났다. 기사가 웃다가 시동을 껐다.':'아무도 대답하지 않았다. 잠시 뒤 맨 뒷자리에서 작은 목소리가 났다. “내일도 여섯이에요, 언니.”'],
   [2,'빈자리 하나',`${junior}의 가방엔 운동화가 두 켤레였다. 한 켤레엔 작년에 그만둔 언니의 이름이 적혀 있었다.\n“같은 사이즈라서 물려받았어요.”`,`깔창 밑에 접힌 시간표가 나왔다. 수요일 여섯 시. 동그라미가 스물세 개.\n“감독님, 내일 수요일이죠?”`],
   [4,'공 하나 값',memory,'부실 칠판에 적힌 ‘배구공 1개’ 아래로 정자가 빼곡했다. 공 하나가 닳을 때까지 살린 공을 세자고 했단다.\n“저번 공은요?”\n“세기 전에 버렸어요. 그래서 이번엔요.”'],
   [3,'네트를 내리고',`오늘은 ${senior} 혼자 네트를 걷고 있었다.\n“나 졸업하면 누가 이거 해?”\n${junior}가 손을 들었다. “근데 저 위에 안 닿는데요.”`,'다음 날 아침, 네트 기둥 밑에 나무 발판 하나가 놓였다. 옆면에는 삐뚤빼뚤한 글씨로 ‘내년 것도 부탁해’라고 쓰여 있었다.'],
   [5,'수요일 여섯 시',board,'체육관 문밖에 교복 입은 아이가 서 있었다. 막내가 운동화를 벗어 내밀었다.\n“언니, 한 번 신어 볼래요?”\n“됐어. 너한테 더 잘 맞네.”\n그 애가 그날 처음으로 관중석에 앉았다.'],
   [6,'전화 한 통',`예선 ${q.w}승 ${q.n-q.w}패. 남은 경기는 하나.\n${senior}가 체육관 열쇠를 만지작거리며 전화를 걸었다.`,`“엄마, 내일 올 때 도시락 일곱 개만.”\n“감독님까지?”\n“아니. 감독님은 알아서 드시고. 내일 한 명 더 와.”`],
   q.w>=4?[3,'일곱 번째 이름','이사장이 해체 동의서를 찢었다. 아이들은 찢어지는 소리도 못 들었다. 출석부 맨 아래에 이름을 하나 더 쓰느라.','“나 이제 선수 아닌데?”\n“알아. 그래서 응원단장이라고 썼어.”\n처음으로 버스 안에서 일곱 번째 대답이 들렸다.']:[8,'반납 시간','서류에는 오후 다섯 시까지 열쇠를 반납하라고 적혀 있었다. 네 시 오십구 분. 문을 잠그려는데 코트에서 공 튀는 소리가 들렸다.','“한 번만 더요.”\n나는 시계를 풀어 가방에 넣었다.\n“그럼 서브는 내가 넣는다.”']
  ][idx];
 }else if(r.seasonEnd){
  story=r.title?[7,'사진 밖의 사람들',board+'\n사진사가 여섯 명만 한 발 앞으로 나오라고 했다. 주장도, 세터도, 아무도 움직이지 않았다.',`“뒤로 좀 가시면 다 나오는데요.”\n사진사가 두 걸음 물러섰다. 그제야 ${senior}가 울기 시작했다.\n“감독님, 저 이제 출석 안 불러도 되죠?”`]:[8,r.round==='결승'?'은메달의 뒷면':'마지막 원정',board+'\n다들 가방을 챙기는데 주장이 네트 아래서 신발 끈을 다시 묶었다.',`“나 내일도 여섯 시에 눈 떠질 것 같아.”\n${junior}가 손을 내밀었다.\n“그럼 와요. 이번엔 제가 문 열게요.”\n파란 고리가 달린 열쇠가 후배 손으로 넘어갔다.`];
 }else{
  story=[null,[6,'전광판 속 우리 학교',board,`“감독님, 아까 원더고 석 자 봤어요?”\n“봤지.”\n“저거 작년엔 제가 매직으로 써서 들고 있었거든요.”`],[4,'한 줄의 기록',memory,'벤치에서 기록을 쓰던 아이가 빈칸을 하나 그렸다.\n“이건 뭐야?”\n“블로킹 맞고 튄 공 쫓아간 횟수요. 그게 없으면 아까 그 점수도 없잖아요.”'],[5,Career.stage(c)==='결승'?'하루 더':'아직 한 경기',board,Career.stage(c)==='결승'?'“언니, 짐 왜 다시 풀어?”\n“내일도 이 팀이잖아.”\n주장이 옷걸이에 구겨진 유니폼을 폈다.':'“순위전에도 응원 와요?”\n단장이 목이 다 쉰 채 휴대폰을 내밀었다. 화면 가득 쓰여 있었다.\n‘아직 한 경기 남았다며.’']][idx];
 }
 if(!q&&r.season>1)story=seasonPage90(c,r,idx,board,junior);
 if(!story)return;
 if(q&&idx===1)story=[1,'돌아가는 버스',won?'유민이가 창밖에서 손가락 하나를 폈다.\n“언니! 이제 세 번 남았어요!”':'버스 창문을 두드리는 소리가 났다.\n“언니, 다음 경기 어디예요?”', '다온은 창문에 입김을 불어 다음 경기 날짜를 썼다.\n밖에서 읽으려면 거꾸로 써야 했다. 세 번이나 고쳐 썼다.'];
 if(q&&idx===2)story=[1,'아무도 안 내렸다',board,'다온이 여섯까지 세기 전에 여울이 벌떡 일어났다.\n“전원 탑승! 기사님 출발이요!”'];
 if(q&&idx===5)story=[5,'답장',board,'다온은 수아에게 문자를 썼다. ‘그날 왜 안 탔어?’\n한 글자씩 지웠다. 이번엔 ‘보고 싶다’만 남았다.'];
 if(q&&idx===6)story=[6,'일곱 번째 도시락',board,'“엄마, 마지막 예선 때 도시락 일곱 개만.”\n“수아 오니? 걔 아직도 당근 안 먹어?”\n엄마는 한 번에 알아들었다.'];
 if(q&&idx===3)story=[2,'스물네 번째',won?'나루가 신발 속 쪽지에 동그라미를 하나 그렸다.':'나루가 연필을 놓았다. “진 날에도 그려요?”','“그거 이긴 날 표시 아니야. 같이 나온 날이지.”\n다온이 동그라미 옆에 나루의 이름을 적었다.'];
 if(q&&idx===4)story=[5,'한 발의 거리',won?'나루가 두 팔을 활짝 벌렸다. “언니, 이만큼 비켜 줬어요!”':'“언니, 아까 또 제 쪽으로 오려고 했죠?”','“티 났어?”\n“네. 근데 멈췄잖아요.”\n다온은 자기 운동화를 내려다봤다. 오늘 가장 힘들었던 건 발을 떼지 않는 일이었다.'];
 if(q&&idx===7)story=q.w>=4?[3,'일곱 번째 이름',won?'마지막 공이 떨어지고 다온은 이번엔 먼저 버스로 달려갔다.':'“오늘 진 건 내일 다시 보자. 근데 수아야, 너 전국대회까지 올 수 있어?”','“나 이제 선수 아닌데?”\n“알아. 그래서 응원단장이라고 썼어.”\n창가에서 일곱 번째 대답이 들렸다.']:[8,'반납 시간',won?'이겼다. 그래도 네 번을 채우지 못했다.':'마지막 휘슬이 울렸다. 다온은 손바닥에 열쇠 자국이 남도록 주먹을 쥐었다.','다섯 시. 감독은 열쇠를 돌려줬다.\n교문 앞에서 유민이 공을 내밀었다. “운동장은 써도 되죠?”'];
 if(!q&&r.season===1&&!r.seasonEnd&&idx===2)story=[4,'뜀박질',won?'이현이 기록지를 뒤집었다. “이긴 기념으로 나도 하나 적을래.”':'이현이 기록지를 뒤집었다. “진 건 아는데, 이건 좀 아깝네.”','“내가 뛰어서 상대가 따라온 거. 그건 어디에 적어?”\n여울이 빈칸에 한 줄을 썼다. ‘한여울이 속인 사람 수. 서이현 포함.’'];
 if(!q&&r.season===1&&!r.seasonEnd&&idx===3){
  const finalRound=Career.stage(c)==='결승',before=c.rounds.slice(0,2).filter(g=>g.win).length;
  story=[finalRound?5:8,finalRound?'결승 전날':'아직 한 경기',before===2?(won?'세 경기 전승. 여울이 손가락 네 개를 펼쳤다. “한 번만 더.”':'결승을 확정하고 처음 졌다. “다행이다. 결승 전에 고칠 시간이 있어서.”'):before===0?(won?'전국 첫 승. 순위전이 남았는데 다온은 벌써 울고 있었다.':'본선 세 경기에서 한 번도 이기지 못했다. 아무도 먼저 숙소로 돌아가지 않았다.'):won?'두 번째 승리. 원더고가 결승에 올랐다.':'두 번째 패배. 결승 대진표에 다른 학교 이름이 들어갔다.',finalRound?'숙소로 돌아온 여울이 유니폼을 걸다 말고 물었다. “우리 결승 날 몇 시에 일어나?”\n여섯 목소리가 겹쳤다. “여섯 시!”':'“순위전에도 응원 와요?”\n수아가 목이 다 쉬어 휴대폰을 내밀었다. ‘아직 한 경기 남았다며.’'];
 }
 if(!q&&r.season===1&&r.seasonEnd&&!r.title)story=[won?3:8,r.round==='결승'?'은메달의 뒷면':won?'마지막 승리':'마지막 원정',r.round==='결승'?'다온은 은메달을 뒤집었다. 뒷면에 여울이 테이프로 여섯 이름을 붙여 놨다.':won?'순위전 승리. 나루의 손바닥이 얼얼해질 때까지 여섯 명이 하이파이브를 했다.':'순위전까지 끝났다. 한참을 앉아 있던 다온이 먼저 신발 끈을 묶었다.','“나 내일도 여섯 시에 눈 떠질 것 같아.”\n나루가 손을 내밀었다. “그럼 와요. 이번엔 제가 문 열게요.”'];
 const previous=a.diary?.[0];
 if(previous?.echo90)story[2]=previous.echo90+'\n'+story[2];
 if(r.answer94)story[3]=r.answer94+'\n'+story[3];
 const cut=r.turn95,lanes={left:'왼쪽',right:'오른쪽',middle:'중앙'};
 let page='';
 if(q?.n===7&&q.w-Number(won)===3)page=won?'3승 3패에서 따낸 네 번째 승리. 이제 열쇠를 돌려줄 필요가 없다.':'3승 4패. 딱 한 번이 모자랐다.';
 else if(r.reverse95)page='두 세트를 내주고 '+senior+'가 기록지 한쪽을 접었다. “여기부터 보자.” 펼쳐 보니 그 옆에 우리가 딴 세 세트가 나란히 적혀 있었다.';
 else if(r.rematch95)page=won?'지난 결승 사진에서 고개를 숙였던 아이들이 이번엔 상대와 눈을 맞추고 악수했다.':'같은 학교에 결승을 또 내줬다. 이번엔 아무도 기록지를 버리지 않았다.';
 else if(cut?.name)page=cut.set+'세트 '+cut.score.join(' 대 ')+'. '+lanes[cut.from]+'에 블록이 몰린 순간 '+cut.name+'의 공이 '+lanes[cut.to]+' 쪽에서 득점으로 이어졌다. “감독님, 저도 거기 보였어요.”';
 else if(r.round==='결승'&&r.seniors95?.length)page='기록지 맨 아래에 '+r.seniors95.join(' · ')+'. 막내는 졸업할 선배들의 이름을 한 번 더 눌러 썼다.';
 if(page)story[2]=page+'\n'+story[2];
 const entry={story,question:question90(r,idx),memory:r.memory,label:a.year+'년 차 · '+r.round+' · '+r.sets.join(' : ')+(won?' 승':' 패')};
 a.diary=[entry,...(a.diary||[])].slice(0,64);
}
function afterWhistle(){
 if(s.club.career.last?.round==='연습경기'||!s.club.school.diary?.length)return showResult();
 if(s.club.career.founding&&s.club.career.last?.season===1)return Serial.post(s.club.school.diary[0],s.club.career.last);
 readDiary(0,true);
}
function readDiary(i=0,post=false,part=0){
 const list=s.club.school.diary||[],entry=list[i];if(!entry)return;
 const [art,title,first,last]=entry.story;
 const ask=post&&!part&&entry.question&&!entry.echo90;
 openModal(`<section class="wd-story">${sceneTile(art)}<small>${entry.label}　·　${part+1} / 2</small><h2 tabindex="-1" autofocus>${title}</h2><p>${part?last:first}</p>${part?'':Moments.memory(entry.memory)}
 ${ask?`<aside class="reply90"><b>${entry.question[0]}</b>${[1,2].map(k=>`<button data-answer="${k}">${entry.question[k]}</button>`).join('')}</aside>`:`<button class="primary" id="wdNext">${!part?'다음 장면':post?'경기 결과와 보상':'처음부터 보기'}</button>`}
 ${post?(part?'':'<button id="wdSkip">결과 바로 보기</button>'):`<button id="wdBack">기록실로</button><select id="wdArchive" aria-label="지난 이야기">${list.map((x,n)=>`<option value="${n}" ${n===i?'selected':''}>${x.label} · ${x.story[1]}</option>`).join('')}</select>`}</section>`);
 $('modal').scrollTop=0;
 if(ask)$('modalBody').querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
  if(entry.echo90)return;
  const k=Number(b.dataset.answer);
  entry.story[3]=entry.question[k]+'\n'+entry.question[k+2]+'\n\n'+last;
  entry.echo90=entry.question[k+4];save();readDiary(i,post,1);
 });
 else $('wdNext').onclick=()=>!part?readDiary(i,post,1):post?showResult():readDiary(i);
 if($('wdSkip'))$('wdSkip').onclick=showResult;
 if($('wdBack'))$('wdBack').onclick=()=>openBook();if($('wdArchive'))$('wdArchive').onchange=e=>readDiary(+e.target.value);
}

// Answers are saved with the original diary page. Replays never change the choice.
function question90(r,idx){
 const q=r.founding;
 if(q&&idx===1)return ['주장이 내게 출석부를 건넸다.','“내일은 내가 부를게.”','“내 이름도 거기 써 줘.”','주장이 처음으로 맨 뒷자리에 기대 잠들었다.','맨 아래에 ‘감독님’ 세 글자가 들어갔다.','아침에 이름을 부르자 여섯 번째 대답 뒤에 주장이 작게 덧붙였다. “감독님도 출석.”','버스 문을 열자 여섯 명이 동시에 나를 불렀다. 대답을 안 했더니 한 번 더 불렀다. “감독님!”'];
 if(q&&idx===5)return ['전화를 걸까 망설이는 주장에게 뭐라고 할까?','“그 애 자리, 비워 두자.”','“네가 직접 초대해.”','주장이 창가에 자기 가방을 내려놨다. “여긴 아무도 앉지 마.”','보내려던 문장을 몇 번 지우더니 딱 한 줄 남겼다. ‘너 오면 나 진짜 잘할 것 같아.’','창가에 놓인 가방 위로 쪽지가 붙었다. ‘이 자리 주인, 내일 온대요.’','휴대폰이 울렸다. ‘나 너 못하는 날도 갈 건데.’ 주장이 웃다가 눈을 비볐다.'];
 if(!q&&idx===2&&!r.seasonEnd)return ['체육관 불을 끄기 전, 막내가 공 하나를 더 가져왔다.','“내가 때릴게. 받아 볼래?”','“네가 때려. 내가 받을게.”','열 번째 공에야 공이 세터 자리로 올라갔다. 문을 잠그던 애들이 다시 들어와 박수를 쳤다.','첫 공부터 내 팔을 맞고 천장까지 솟았다. “감독님, 무릎 더 구부리세요.”','경기 뒤 막내가 열 손가락을 펴 보였다. “오늘은 열 개까지 안 걸렸어요.”','벤치로 돌아오는 길, 막내가 내 무릎을 흘끗 봤다. “어제 거기 멍들었죠?”'];
 return null;
}
function seasonPage90(c,r,idx,board,junior){
 const prev=c.seasons?.find(x=>x.season===r.season-1);
 const old=prev?.rounds?.find(x=>x.opp===r.opp);
 const rival=Club.opponents[r.opp].name;
 const score=old?rival+'전. 작년 '+old.sets.join(' 대 ')+', 올해 '+r.sets.join(' 대 ')+'.':board;
 if(r.seasonEnd)return r.title?[7,prev?.title?'한 칸 옆에':'빈 못 하나',board+'\n“지난번 사진은 떼야 하나요?”\n막내가 액자를 안고 물었다.','“거기 선배들한테 물어봐.”\n관중석에서 졸업생들이 손을 저었다.\n“옆에 걸어! 못 우리도 박을 줄 알아!”']:[8,'내일 당번',board+'\n문 옆 당번표에 졸업하는 아이들 이름이 그대로였다.','막내가 수건에 물을 묻혀 왔다. 한참을 서 있더니 이름 옆에 작은 글씨를 더했다.\n‘가끔 와서 공 때려 줄 사람.’'];
 if(idx===1)return [6,'익숙한 등번호',score+'\n“어, 저 번호 우리 언니 건데.”\n관중석에서 교복을 벗은 선배가 손을 들었다.', '코트 위의 선수가 등번호를 가리켰다.\n“빌려 입은 거 아니에요. 이제 제 거예요.”\n“알아. 그래서 네 이름 부르고 있잖아.”'];
 if(idx===2)return [4,r.revenge?'접어 둔 모서리':'두 줄의 점수',score+'\n'+junior+'의 수첩에는 점수가 두 줄씩 적혀 있었다.',r.revenge?'“작년에 진 페이지는 이제 찢어도 되겠다.”\n“왜요? 이거 보려고 일 년 기다렸는데.”':'“아래는 누구 점수야?”\n“제가 다음에 여기서 뛰면 만들 점수요.”'];
 return [5,Career.stage(c)==='결승'?'한 번 더 뛰는 날':'남은 한 장',score+'\n숙소 복도에서 테이프 뜯는 소리가 났다.',Career.stage(c)==='결승'?'결승 티켓을 방문에 붙여 놓았다.\n“자다 깨면 꿈인 줄 알까 봐요.”':'작전판 한쪽에 내일 출발 시간이 쓰여 있었다. 그 밑에는 여섯 명의 글씨로 똑같은 말이 적혀 있었다.\n‘지각 금지.’'];
}
