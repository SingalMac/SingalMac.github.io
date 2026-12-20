'use strict';
window.SummerComic=(()=>{
 const pages=[
 ['여섯 시 십 분',
 [0,'여름이면 우리 골목엔 시계가 두 개였다. 하나는 세탁소 벽에,'],
 [1,'다른 하나는 우리 집 담벼락에.','통.　통.'],
 [2,'저녁 여섯 시 십 분. 건우가 학원 끝나고 나를 부르는 시간.','야, 나 밥 먹는데!'],
 [3,'밥은 늘 식었다. 중학교 내내 건우가 던졌고, 나는 받았다.','다온아. 너는 내 공 칠 수 있냐?'],
 [4,'그걸 알아내는 데 삼 년이나 걸릴 줄은 몰랐다.','고등학교는 따로 가야 알겠네.'],
 [5,'고3 여름. 방송부 은재가 졸업식에 틀 녹음을 하러 왔다.','포수님, 졸업하면 뭐가 제일 그리울 것 같아?'],
 [6,'은재는 초등학교 때부터 그 담장 바로 옆집에 살았다.','네가 창문 열고 시끄럽다고 하는 거.'],
 [7,'“그럼 조용해지면 좋겠네.” 은재가 녹음기를 껐다. 이번엔 내가 말할 차례였다.','…시끄러워도 조금만 더 참아 줘.'],
 [8,'토요리그 다섯 경기에서 세 번 이기면 전국대회에 간다. 예선 마지막 상대는 건우네 학교다.','우리 여름, 최대한 길게 해 보자.']],
 ['아직도 그 사인',
 [9,'첫 경기 녹음을 돌려 듣던 은재가 내 팔을 잡았다.','너, 경기 중에 누구한테 인사했어?'],
 [10,'오늘도 같은 자리에서 휘파람이 두 번 울렸다. 중학교 때 건우가 1루를 보라는 뜻으로 쓰던 사인.'],
 [11,'나도 모르게 1루를 봤다. 아직 경기도 시작 안 했는데.','저 자식, 벌써 하나 잡았네.']],
 ['지우지 마',
 [13,'은재가 두 번째 경기 녹음을 들려줬다. 한 목소리만 유난히 컸다.','다온아! 뛰어! 좀 뛰라고!'],
 [12,'범인은 입부한 지 석 달 된 1학년 준서. 평소엔 내 앞에서 물도 허락받고 마신다.','선배님, 그 부분만 좀…'],
 [14,'은재가 지우기 버튼에서 손을 뗐다. 오늘 선두 타자는 준서다.','냅둬. 오늘은 우리가 네 이름 부를 건데.']],
 ['다음 것도 저한테',
 [15,'어제 연습이 끝난 뒤 준서는 같은 자리에서 땅볼을 세 번 놓쳤다.'],
 [16,'내가 1학년 때 쓰던 글러브를 내밀었다. 녀석은 끼자마자 안쪽에 적힌 내 이름을 발견했다.','이거 언제까지 빌려도 돼요?'],
 [33,'돌려받을 날짜를 세다가 그만뒀다. 졸업까지 생각보다 며칠 없었다.','일단 오늘 내야로 오는 건 네가 다 잡아.']],
 ['처음 보는 공',
 [34,'배트 끝으로 홈을 두 번 두드렸다. 건우가 우리 집 담장을 두드리던 그 박자로.'],
 [17,'예선 마지막 날. 처음으로 나는 건우의 공이 미트에 들어가지 않길 바랐다.','번트 대면 진짜 가만 안 둔다.'],
 [43,'건우가 웃었다. 삼 년 동안 궁금했던 걸 이제야 물어볼 수 있었다.','내가 네 공 칠 수 있을 것 같냐?']],
 ['두 번만 더',
 [19,'전국대회 대진표에서 우리 학교는 왼쪽 끝, 건우네는 오른쪽 끝이었다.'],
 [18,'각자 두 번씩 이겨야 다시 만난다. 건우가 손가락 두 개를 펴 보였다.','이번엔 네가 불러라.'],
 [36,'통로를 빠져나가자 함성이 한꺼번에 쏟아졌다. 맨 앞에서 걷던 준서가 갑자기 뒤를 돌아봤다.','선배, 내일도 여기로 와요. 꼭.']],
 ['빌려준 이름',
 [20,'준서가 글러브를 돌려주러 왔다. 안쪽의 내 이름이 땀에 반쯤 지워져 있었다.','오늘이 마지막일까 봐요.'],
 [39,'매직을 꺼내 빈자리에 석 자를 더 썼다. 김준서.','내년엔 네가 빌려 줘.'],
 [21,'경기장에 나가는 길에 준서가 주먹을 내밀었다. 석 달 전엔 내 앞에서 물도 못 마시던 녀석이.','다온아! 결승 가자!']],
 ['한 번은 남겨 둬',
 [42,'결승 전날 밤, 은재가 창문 밖으로 녹음기를 내렸다. 우리 집 담장에 공이 부딪히는 소리가 났다.','나도 매일 이 시간 기다렸거든.'],
 [44,'관중석에 아는 얼굴이 이렇게 많았던 적이 없다. 그 소란 속에서도 딱 하나는 들렸다.'],
 [22,'마운드의 건우가 글러브를 한 번 쳤다. 한 번이 모자랐다.'],
 [23,'나머지 한 번은 언제일까. 오늘은 우리 둘 다 조금 늦게까지 놀아도 된다.','플레이볼!']]
 ];
 const after=[27,28,29,30,31,38,40,54];
 function ending94(e){
  const w=e.won;
  switch(e.level){
   case 0:return [[27,w?'열세 명이 한꺼번에 소리를 질렀다. 은재가 헤드폰을 벗어 내 귀에 씌웠다.':'아무도 말을 안 했다. 은재가 녹음기를 끄려는 순간, 막내가 내일 몇 시에 모이냐고 물었다. 열두 명이 동시에 대답했다. 그 바람에 다들 웃고 말았다.',w?'다 찢어졌어. 책임져.':'일곱 시!']];
   case 1:return [[28,w?'건우가 우유를 건넸다. 지는 날만 사 주더니. “오늘은 왜?” “미리 사 주는 거야. 마지막 날 거.”':'건우는 내가 지는 날이면 흰 우유를 사 줬다. 빨대를 꽂다 말고 물었다. “마지막 날 네가 던져?”','어. 넌 번트 대지 마라.']];
   case 2:return [[29,w?'돌아가는 버스에서 준서는 우리가 제 이름을 부르는 딱 삼 초를 여섯 번이나 들었다.':'준서가 이어폰을 빼고 한참을 망설였다. “진 날 녹음도 갖고 있어도 돼요?” 열두 명이 제 이름을 부르는 부분이었다.','선배, 저 이거 벨 소리로 해도 돼요?']];
   case 3:return [[30,(w?'준서와 글러브를 손질하고 나오니':'준서가 부탁한 펑고를 백 개 치고 나오니')+' 교문에 은재가 있었다. “막차 끊겼잖아.” “그러니까 데려다 달라고.”','근데 너, 집이 왜 오늘따라 멀어?']];
   case 4:{
    const hands=[31,w?'건우가 물었다. “너 아직도 내 공 다 보여?” 나는 정직하게 대답했다.':'악수할 때까지 멋있는 말을 생각해 뒀는데, 막상 손을 잡으니 딱 한마디밖에 안 나왔다.',w?'요즘은 찍어.':'너 공 진짜 빨라졌더라.'];
    return e.wins>=3?[hands,[32,e.wins===3&&w?'전광판에서 눈을 뗄 수가 없었다. 겨우 세 번을 이겼다.':'전국대회 대진표가 붙었다. 가장 먼저 찾은 건 우리 학교, 그리고 건우네 학교였다.'],[35,'은재가 어젯밤 집까지 걷던 소리를 들려줬다. 신호등 하나를 건너는데 삼십 분이나 걸렸다.','너도 파란불인 거 봤지?']]:
     [hands,[45,'마지막 인사를 하고 고개를 들었다. 다 비어 버린 관중석에 은재가 혼자 서서 손을 흔들고 있었다.'],[46,'저녁 여섯 시 십 분. 담장 밖에 건우랑 우리 애들이 다 와 있었다. 공을 쥔 건 은재였다.','오늘은 내가 부를 차례야.']];
   }
   case 5:return w?[[38,'우리는 내일도 유니폼을 입는다. 준서가 그 말을 외칠 때마다 한 명씩 더 뛰어올랐다.'],[37,'라커룸에 오니 건우한테 사진이 왔다. 어제 두 개였던 손가락이 하나로 줄어 있었다.','너도 한 번 남았지?']]:
    [[47,'건우한테 보낼 답장을 지웠다. 두 번만 이기면 된다던 게 이렇게 어려웠다.'],[48,'구장 밖에 녀석이 기다리고 있었다. 우유가 미지근했다. 내 경기 끝날 때까지 들고 있었나 보다.','건우야. 내년엔 같은 팀 하자.'],[51,'학교에 돌아와 스파이크를 나란히 놓았다. 처음으로 내일 아침 알람을 껐다.']];
   case 6:return w?[[40,'준서 손바닥에 이름이 거꾸로 찍혀 있었다. 마르기도 전에 글러브를 껴 버린 거다.','선배, 내일까지 손 안 씻어도 돼요?'],[41,'건우한테 영상 전화가 왔다. 녀석은 한마디도 안 하고 뒤쪽 전광판만 보여 줬다. 결승 대진표에 우리 두 학교가 나란히 떴다.','야. 진짜 됐다.']]:
    [[49,'짐을 다 실었는데도 준서가 나오지 않았다.','이거 벗으면 진짜 끝난 것 같아서요.'],[50,'손목 끈을 한 칸 더 조여 줬다. 내년 봄이면 저 손이 내 손보다 더 커질 거다.','그럼 끼고 가. 버스비는 내가 낼게.']];
   case 7:return w?[[54,'모자가 하늘에 떠 있던 동안은 이상하게 아무 소리도 들리지 않았다.'],[55,'우승기를 준서 손에 쥐여 줬다. “내년엔 네가 가져와.” 녀석이 고개를 끄덕이다가 깃발 뒤로 숨었다.'],[56,'등 뒤에서 툭. 마운드에서 한 번만 울렸던 그 소리의 나머지 반쪽이었다.','아까 남겨 둔 거.']]:
    [[57,'은메달을 걸어 주는 동안 건우 쪽을 보지 못했다. 박수는 쳤다. 손바닥이 아플 만큼.'],[58,'건우가 어깨를 한 번 두드렸다. “너 마지막에 또 웃더라.” 그랬나. 아마 그랬을 거다.','너랑 한 번 더 하고 싶었거든.'],[59,'건우가 금메달이랑 바꿔 달라고 했다. 둘이 앉아 한참 웃었다.','싫어. 이건 내가 딴 거야.']];
  }
 }
 function credits94(e){
  const last=e.level===7;
  return [[24,'나중에 은재가 녹음 파일 이름을 바꾼 얘길 해 줬다. ‘마지막 경기’라고 썼다가 지우고, ‘여섯 시 십 분’으로.'],[53,'졸업식 날, 은재가 방송실 문을 잠갔다. 우리가 미리 들으면 분명 지워 달라고 할 거라며.'],
   ...(e.level===6?[[52,'준서가 울던 날, 버스 맨 뒷자리에서 나도 한참을 울었다. 볼륨을 줄이려는데 녀석이 내 손을 잡았다. “선배, 지우지 마요.”']]:[]),
   [25,last?'스피커에서 건우의 목소리가 흘렀다. “야, 다온아. 너는 내 공 칠 수 있냐?” 중학교 때부터 녹음해 둔 거였다.':'마지막 아웃 뒤로 십 분이나 더 녹음돼 있었다. 누가 훌쩍이자 다른 녀석이 말했다. “야, 그거 내 수건이야.”'],
   ...(last?[[60,'그리고 담벼락에 공이 두 번 부딪히는 소리. 세 번째엔 낯선 소리가 섞였다.','잠깐만, 나도 내려가!'],[61,'그해 여름 마지막으로 우리를 향해 달려온 은재의 손에는 글러브가 있었다.'],[62,'녹음기는 강둑에 두고 왔다. 그날 해가 질 때까지, 셋 중 아무도 시간을 묻지 않았다.']]:[[26,'녹음 끝에 내 목소리가 들렸다. “은재야, 너도 같이 가자.” 그 뒤로 한참 동안 세 사람의 발소리만 났다.']])];
 }
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const dialog=document.createElement('dialog');
 dialog.id='book92';dialog.setAttribute('aria-label','우리들의 여름 만화');document.body.append(dialog);
 function panel([i,caption,line]){
  return '<section data-ink="'+i+'"><div class="cut92" style="background-image:url(assets/story/ink'+Math.floor(i/9)+'.webp);background-position:'+((i%3)*50)+'% '+(Math.floor(i%9/3)*50)+'%">'+(line?'<q>'+esc(line)+'</q>':'')+'</div><p>'+esc(caption)+'</p></section>';
 }
 function bridge(n,c,prev){
  const wins=c.path.filter(Boolean).length;
  if(n===4)return wins>=3?'전국대회 표는 이미 우리 손에 있었다. 그런데 오늘 아침엔 알람보다 한 시간 먼저 눈이 떠졌다.':wins===2?'2승 2패. 오늘 건우네를 이겨야 우리한테 다음 경기가 있다.':'전국대회는 멀어졌다. 오늘이 이 유니폼을 입고 다 함께 뛰는 마지막 날이다. 그래도 건우한테만은 지기 싫었다.';
  if(n===3)return wins===3?'세 경기 만에 전국대회 진출이 정해졌다. 그런데 저녁까지 운동장에 남은 녀석이 있었다.':wins===0?'세 번을 졌다. 남은 두 경기를 다 이겨도 전국대회엔 못 간다. 연습을 먼저 하자고 한 건 준서였다.':wins===1?'남은 두 경기를 다 이겨야 한다. 그 말을 들은 뒤부터 준서는 자꾸 글러브 끈을 만졌다.':'한 번만 더 이기면 전국대회다. 준서는 그 한 번을 자기가 망칠까 봐 겁냈다.';
  if(n===5)return prev.won?'예선 마지막 날 내민 건우의 손을 잡고, 한 가지를 더 약속했다.':'건우한테 진 날 밤, 문자가 왔다. “분하면 한 번 더 하자.” 대진표 사진이 따라왔다.';

  return '';
 }
 function open(s,c,e,archive=false){
  const n=e?e.level:c.episode,season=e?e.season:c.season,first=season===1;
  const part=!first&&!e?N.chapter87(c):null;
  const end=e&&(e.cup?e.final:n===4&&e.wins<3);
  const title=e?first&&end?['불이 꺼진 뒤','미지근한 우유','한 칸 더',e.won?'모자가 떨어지기 전에':'내가 딴 거야'][n-4]:e.ending||'경기가 끝나고':part?.title||pages[n][0];
  const opponent=N.opponent(e?e.rival:c.rival);
  const school=N.school(s.club,e?e.team:c.hero.name);
  const stage=n<5?'선발전 '+(n+1)+'차전':'전국대회 '+N.rounds[n-5];
  let rows;
  if(e){
   rows=first?ending94(e):[[after[n],e.end]];
   if(end&&first)rows.push(...credits94(e));
  }else if(first)rows=pages[n].slice(1);
  else rows=[[[0,9,13,15,34,19,20,42][n],season+'번째 여름. '+(n===0?'선배들이 졸업하고 새 주장이 첫 대진표를 받아 왔다.':'오늘 상대는 '+opponent+'.')],[[3,10,12,16,17,18,39,22][n],part.scene],[[8,11,14,33,43,36,21,23][n],n<5?N.stakes(c.path):'이 경기에서 지면 이번 여름은 여기까지다.']];
  const prev=window.League.data.journal.find(x=>x.season===season&&x.level===n-1);
  if(first&&!e&&prev){
   const link=bridge(n,c,prev);
   if(link)rows[0]=[rows[0][0],link+' '+rows[0][1],rows[0][2]];
  }
  let summary=e?(e.ending?e.ending+'　':'')+school+' '+e.score+' '+opponent+(e.decider?' · 승부결정전':'')+' · '+(e.won?'승리':'패배'):'';
  if(first&&e&&n===7){
   const rivalGame=window.League.data.journal.find(x=>x.season===1&&x.level===4);
   if(rivalGame)rows[0][1]=(rivalGame.won?(e.won?'건우를 두 번 이긴 날이었다. ':'이번엔 건우 차례였다. 예선 날 내가 잡아 준 손을 오늘은 녀석이 내밀었다. '):(e.won?'예선에서 건우에게 졌던 날, 나는 이 순간을 몇 번이나 상상했다. ':'두 번 다 졌다. 건우한테는 축하한다고 해야 하는데 목이 잠겼다. '))+rows[0][1];
  }
  if(first&&e&&n===4){
   const record=e.wins+'승 '+(5-e.wins)+'패. ';
   summary+='　'+record+(e.wins>=3?(e.won?(e.wins===3?'마지막 날, 드디어 세 번째 승리를 채웠다.':'전국대회에 갈 우리 팀의 마지막 예선 승리였다.'):'오늘은 졌지만 이미 세 번 이겼다. 우리 여름은 전국대회까지 이어진다.'):(e.won?'건우를 이겼지만 세 번의 승리에는 닿지 못했다.':'우리의 공식 경기는 여기서 끝났다.'));
  }
  const lead=!e&&n&&prev?'지난 경기　'+N.opponent(prev.rival)+'전 '+prev.score+' '+(prev.won?'승':'패'):'';
  const goal=e?e.ending||(n<4?e.wins+'승 '+(n+1-e.wins)+'패 · '+(e.wins>=3?'전국대회 진출 확정':(e.wins+4-n<3?'남은 선발전 '+(4-n)+'경기':'전국대회까지 '+(3-e.wins)+'승')):''):n<5?N.stakes(c.path):n===7?'이기면 전국대회 우승':'이기면 '+N.rounds[n-4]+' 진출';
  const onward=e&&!archive&&!end&&!window.League.pending();
  const next=onward?'제'+(n+2)+'화 · '+(first?pages[n+1][0]:N.chapter87(c).title)+'　›':'';
  dialog.dataset.last=end?'yes':'no';
  dialog.innerHTML='<header><b>우리들의 여름　/　'+(e?'경기 후':'제'+(n+1)+'화')+'</b><button type="button" id="leave92">'+(archive?'닫기':e?'결과·보상':'경기 준비')+' ×</button></header><main tabindex="0"><small>'+esc(stage)+'</small><h2>'+esc(title)+'</h2>'+(lead||summary?'<aside>'+esc(lead||summary)+'</aside>':'')+rows.map(panel).join('')+'<footer><b>'+esc(archive?title:e?stage:school+' vs '+opponent)+'</b><p>'+esc(goal)+(onward?' · 획득 '+(window.League.data.last.coins+window.League.data.last.bonus)+'코인':'')+'</p><button id="go92">'+(archive?'돌아가기':onward?next:e?'경기 결과와 보상 보기':'8회 초 · 직접 경기하기　›')+'</button></footer></main>';
  if(archive){
   const select=document.createElement('select');
   select.setAttribute('aria-label','첫 여름 만화 목차');
   const log=window.League.data.journal.filter(x=>x.summer&&x.season===1).reverse();
   const list=[{n:0}];
   for(const entry of log){
    if(!list.some(x=>x.n===entry.level))list.push({n:entry.level});
    list.push({n:entry.level,e:entry});
   }
   for(const item of list)select.add(new Option((item.n+1)+'화 · '+(item.e?'경기 후 '+item.e.score:pages[item.n][0])));
   select.selectedIndex=list.findIndex(x=>x.n===n&&x.e===e);
   select.onchange=()=>{
    const x=list[select.selectedIndex];
    const match=log.find(y=>y.level===x.n);open({...s,club:match?.club??s.club},{...c,rival:match?.rival??c.rival,hero:{name:match?.team??c.hero.name},episode:x.n,path:log.filter(y=>y.level<x.n&&y.level<5).map(y=>y.won)},x.e,true);
   };
   dialog.querySelector('main').prepend(select);
   const idx=select.selectedIndex;
   if(idx>=0&&idx+1<list.length){
    $('go92').textContent=list[idx+1].e?'경기 후 이야기　›':'다음 화 읽기　›';

   }
   $('go92').onclick=()=>{if(idx<0||idx+1>=list.length)return dialog.close();select.selectedIndex=idx+1;select.onchange()};

  }
  const close=()=>{dialog.close();if(!archive){s.seen92=season+'-'+n+'-'+!!e;saveNeighborhood()}};
  $('leave92').onclick=close;dialog.oncancel=ev=>{ev.preventDefault();close()};
  if(!archive)$('go92').onclick=()=>{close();if(onward)return neighborhoodAction('retry');if(!e&&!archive)neighborhoodAction('confirm')};
  if(!dialog.open)dialog.showModal();
  dialog.querySelector('main').scrollTop=0;
 }
 function mount(s,c,e){
  const key=(e?e.season:c.season)+'-'+(e?e.level:c.episode)+'-'+!!e;
  const b=document.createElement('button');b.className='read92';b.textContent=e?'경기 후 만화 다시 보기　›':'제'+(c.episode+1)+'화 다시 보기　›';
  b.onclick=()=>open(s,c,e);$('neBody').prepend(b);
  if(s.seen92!==key)open(s,c,e);
 }
 function archive(level){
  const s={club:club},c=window.League.info(s.club,'mix');
  const entry=window.League.data.journal.find(x=>x.season===1&&x.level===level);
  if(entry)return open({...s,club:entry.club},{...c,season:1,episode:level},entry,true);
  const original=window.League.data.journal.find(x=>x.season===1&&x.level===0);open({...s,club:original?.club??s.club},{...c,rival:original?.rival??c.rival,hero:{name:original?.team??c.hero.name},episode:0,path:[],season:1,cup:null},undefined,true);
 }
 const badge=document.querySelector('#setup .season-title b');
 if(badge){
  const b=document.createElement('button');b.type='button';b.className='cover92';b.textContent='만화 다시보기 ›';b.onclick=archive;badge.replaceWith(b);
 }
 return {mount,archive};
})();
