const Serial=(()=>{
// Art indices 0–15 opening, 16–24 school, 25–33 road.
const chapters=[
['내년에도 여기 있어요?',[
[0,'','원더고 체육관. 새 감독이 오기로 한 날, 아이들은 이사를 하고 있었다.'],
[1,'','지익―','3년 묵은 이름표는 손톱으로 긁어도 잘 떨어지지 않았다.'],
[2,'강다온 · 3학년 주장','아, 진짜. 붙일 땐 맨날 떨어지더니.'],
[3,'문밖에서','저기요. 배구부 맞죠?'],
[4,'중학교 3학년 · 유민','내년에 여기 오려고요. 저, 키 더 클 거예요. 아빠가 고등학교 가서 십 센티 컸대요.'],
[5,'다온','아니, 그게…… 키가 문제가 아니라.','등 뒤로 감춘 손가락에 내 이름이 대롱대롱 매달려 있었다.'],
[6,'이사장','지역 예선 일곱 경기에서 네 번 이기세요. 못 하면 올해로 배구부는 해체입니다.','같은 시각, 이사장실'],
[7,'새 감독','그런데 왜 벌써 신입생 모집란을 지우세요? 아직 한 경기도 안 했는데.'],
[8,'감독','열쇠는 제가 갖고 있을게요. 일곱 경기 끝나고 다시 뵙죠.'],
[9,'한여울 · 2학년 세터','언니, 그 애한테 뭐라고 했어?'],
[10,'다온','……다른 학교도 알아보라고.','그 말을 하고 나서야 내가 여기 오려고 버스를 두 번 갈아타던 게 생각났다.'],
[11,'여울','그럼 언니가 다시 말해. 토요일에.','“걔 번호 알아?”'],
[9,'여울','아니. 우리 경기 보러 오랬는데? 내가 언니 진짜 잘한다고 했어.'],
[12,'','다온은 구겨진 이름표를 펴서 한 칸 옆에 붙였다. 맨 끝 칸은 비워 뒀다.'],
[14,'유민','언니이이! 저 버스 두 번 갈아타고 왔어요!','토요일 아침 · 지역 예선 첫 경기'],
[15,'다온','여울아. 첫 공, 나 줘.','“안 그래도 그러려고.”']
]],
['맨 뒷자리',[[34,'여울','언니, 버스 탈 때마다 사람 세는 거 알아?'],[35,'다온','작년에 한 명이 안 탔어. 집에 따로 간다길래 그냥 출발했거든.'],[11,'다온','다음 날도 안 왔어. 그다음 날도.'],[13,'여울','나 오늘부터 언니 옆에 앉을래. 내가 세면 다섯이야. 언니 빼고.'] ]],
['두 켤레',[[36,'진나루 · 1학년','언니. 이 신발, 누구 거였어요? 깔창 밑에 쪽지가 있어요.'],[37,'','수요일 여섯 시. 그 옆에 작은 동그라미가 스물세 개.'],[2,'다온','수아 거야. 나랑 둘이 아침 연습한 날.'],[13,'나루','내일 수요일인데. 저랑 스물네 번째 하실래요?']]],
['한 발',[[30,'','새벽 다섯 시 오십구 분. 나루는 벌써 땀에 젖어 있었다.'],[38,'나루','둘 사이로 오면 제가 받을게요. 언니는 때리러 가요.'],[39,'다온','내가 받는 게 더 확실해.'],[40,'나루','……그럼 전 언제 확실해져요?'],[13,'다온','다시 해 보자. 이번엔 내가 한 발 빠질게.']]],
['먼저 부른 사람',[[11,'여울','언니는 “내가” 소리가 진짜 빨라. 공이 넘어오기도 전에.'],[2,'다온','그게 나빠?'],[9,'여울','수아도 그랬잖아. 언니 옆에 서면 관중석보다 코트가 더 심심하다고.'],[41,'','그때는 칭찬인 줄 알았다.'],[21,'다온','나루야. 아까 네가 뭐라고 했는지 못 들었어. 한 번만 더 얘기해 줘.']]],
['수요일 여섯 시',[[42,'','체육관 문이 열렸다. 다온은 한눈에 알아봤다. 운동화 끈을 두 번 돌려 묶는 버릇.'],[5,'다온','수아야. 나 그날 버스에서……'],[43,'수아','야, 오랜만에 왔는데 사과부터 듣냐. 나 오늘 배구 보러 왔어.'],[14,'유민','여기요! 언니도 원더고 응원하러 오셨어요?'],[15,'다온','나루야, 저쪽 봐. 네 신발 보러 왔대.']]],
['도시락 일곱 개',[[44,'','예선 마지막 날. 다온의 어머니가 싸 준 도시락은 일곱 개였다.'],[7,'감독','자연스럽게 내 것까지 챙겨 주셨네.'],[9,'여울','감독님 건 매점에 있어요. 돈 내시면 돼요.'],[45,'수아','내가 여기 앉아도 돼?'],[2,'다온','창가 네 자리잖아. 멀미한다며.']]],
['전국에서 제일 작은 글씨',[[22,'','전국대회 대진표 맨 아래. 원더고 세 글자를 찾는 데 한참이 걸렸다.'],[4,'유민','언니, 저 이제 다른 학교 안 알아봐도 되죠?'],[5,'다온','응. 그런데 우리 학교 버스는 좀 더 알아봐.'],[9,'여울','쟤 벌써 지름길 알아. 아까 우리보다 먼저 왔어.'],[21,'감독','본선 세 경기에서 두 번 이기면 결승이야. 자, 어디까지 가 볼까?']]],
['세터의 거짓말',[[29,'여울','속공 줄게. 진짜로.'],[46,'서이현 · 3학년','그 말 벌써 네 번째야. 나 졸업하기 전엔 오는 거지?'],[47,'여울','언니가 뛰면 저쪽 둘이 따라와. 봐, 그럼 다온 언니 앞에 한 명이잖아.'],[9,'이현','알아. 그러니까 다섯 번째도 속아 줄게. 제대로 올려.']]],
['짐을 풀다',[[48,'','숙소 바닥에 가방이 여섯 개. 다온 혼자 유니폼을 옷걸이에 걸었다.'],[11,'나루','내일 아침에 바로 출발인데 왜 꺼내요?'],[41,'다온','가방 닫는 소리 들으면 자꾸 다 끝난 것 같아서.'],[48,'','잠시 뒤, 옷걸이가 다섯 개 더 필요해졌다.']]],
['마지막 출석',[[17,'감독','다온아. 오늘은 네가 문 열어.'],[2,'다온','내일부터는요?'],[13,'나루','제가요. 근데 언니, 열쇠가 몇 바퀴예요?'],[49,'다온','두 바퀴. 한 번에 안 되면 문을 몸으로 살짝 밀어.'],[15,'','할 말이 그렇게 많았는데, 마지막으로 가르쳐 준 건 문 여는 법이었다.']]]
];
const escape=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;');
function panel([id,who,line,note],i){
 const [file,k,n]=id<16?['first105',id,4]:id<25?['school77',id-16,3]:id<34?['depot73',id-25,3]:['next105',id-34,4];
 return `<section class="frame105"><div role="img" aria-label="장면 ${i+1}" style="background-image:url(${__bdA('assets/'+file+'.png')});background-size:${n*100}% auto;background-position:${k%n*100/(n-1)}% ${Math.floor(k/n)*100/(n-1)}%"></div><p class="${who?'bubble105':'caption105'}">${who?'<b>'+escape(who)+'</b>':''}${escape(line)}</p>${note?'<aside>'+escape(note)+'</aside>':''}</section>`;
}
function reader(label,title,frames,action,go,skip,extra='',bind){
 const d=document.createElement('dialog');d.id='serial105';
 if($(d.id))return;
 d.innerHTML=`<div class="rail105"><b>배구독스　/　${escape(label)}</b><button>건너뛰기</button><i></i></div><div class="paper105"><div class="strip105"><h2>${escape(title)}</h2>${frames.map(panel).join('')}<div class="tail105">${extra}<button class="play105">${escape(action)}　›</button></div></div></div><div class="foot105"><button>‹ 이전 컷</button><span></span><button>다음 컷 ›</button></div>`;
 document.body.append(d);
 const q=x=>d.querySelector(x),paper=q('.paper105'),items=[...d.querySelectorAll('.frame105,.tail105')];
 function leave(fn){d.close();d.remove();fn()}
 q('.rail105 button').onclick=()=>leave(skip);d.oncancel=e=>{e.preventDefault();leave(skip)};
 q('.play105').onclick=()=>leave(go);
 let at=0;
 function sync(){
 const top=paper.getBoundingClientRect().top;
 at=items.reduce((a,b,i)=>b.getBoundingClientRect().top-top<paper.clientHeight*.32?i:a,0);
 if(paper.scrollTop+paper.clientHeight>=paper.scrollHeight-3)at=frames.length;
 q('.rail105 i').style.width=100*(at+1)/items.length+'%';
 q('.foot105 span').textContent=Math.min(at+1,frames.length)+' / '+frames.length;
 q('.foot105 button:last-child').textContent=at===frames.length?'맨 위로 ↑':at===frames.length-1?'계속 ›':'다음 컷 ›';
 }
 function jump(i){paper.scrollTop=i<=0?0:items[i].getBoundingClientRect().top-paper.getBoundingClientRect().top+paper.scrollTop-6;sync()}
 paper.onscroll=sync;q('.foot105 button').onclick=()=>jump(at-1);q('.foot105 button:last-child').onclick=()=>jump((at+1)%items.length);
 d.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')jump(Math.max(0,Math.min(items.length-1,at+(e.key==='ArrowRight'?1:-1))))};
 if(bind)bind(d,leave);d.showModal();sync();
}
function open(index){
 const c=s.club.career,f=c.founding,now=c.season>1?10:!f?0:f.founded?7+c.rounds.length:f.games.length;
 const i=index??now,live=c.season===1&&i===now&&!!f&&!s.started&&!s.club.school.pending;
 const [title,base]=chapters[i],frames=base.slice();
 if(live&&i===0&&f.attempt>1)frames.splice(0,14,[0,'','다시, 예선 첫날. 사물함에는 여섯 명의 이름이 남아 있다.'],[12,'다온','꿈에서 우리 이거 다 떼고 있더라.'],[9,'여울','그래서 나 아침에 테이프 두 겹으로 붙였어.']);
 if(live&&i>0&&i<7){
 const w=Founding.wins(f);
 const cues=['','다 탔지? 그럼 오늘 첫 서브는 어디로 보낼까?','수요일에 맞춘 거, 오늘 한 번 해 보자.','둘 사이로 오면 먼저 부른 사람이 받아. 나머지는 공격 준비.','나루가 받으면 다온이는 곧장 왼쪽으로 빠져.','수아한테 보여 주자. 나루가 어디까지 받으러 가는지.','관중석에 한 명 늘었네. 오늘은 거기까지 들리게 불러.'];
 const stakes=w>=4?'전국행 확정':i-w>=4?'예선 탈락 확정':i-w===3?'남은 경기 전승 필요':'통과까지 '+(4-w)+'승';
 frames.push([21,'감독',cues[i],w+'승 '+(i-w)+'패 · '+stakes]);
 if(i===6&&w===3)frames.push([45,'수아','야, 강다온. 나 오늘은 안 가. 그러니까 뒤 좀 그만 봐.']);

 }
 if(i===7){frames[1]=[14,'유민','언니, 저 진짜 왔어요. 전국대회까지 버스로 네 시간!'];frames[2]=[2,'다온','야, 넌 대체 몇 시에 일어난 거야?'];frames[3]=[9,'여울','쟤 우리보다 먼저 왔어. 심지어 길도 우리한테 알려 줬어.']}
 if(live&&i===8)frames.unshift([47,'여울',c.rounds[0].win?'한 경기 더 이기면 결승이야. 이현 언니, 나랑 약속 하나 하자.':'두 경기 다 잡아야 해. 이현 언니, 나랑 약속 하나 하자.']);
 if(live&&i===9){
  const wins=c.rounds.filter(g=>g.win).length;
  frames.unshift([22,'',[ '두 번 졌다. 결승엔 못 가지만 순위전까지 두 경기가 남았다.','1승 1패. 결승 코트에 설 팀이 오늘 결정된다.','결승 진출을 확정한 밤. 아침이 밝으면 본선 마지막 경기다.'][wins]]);
  frames.push([47,'여울',['아직 전국에서 한 번도 못 이겼잖아. 오늘 첫 승, 같이 하자.','오늘 이기면 저 유니폼 입고 결승 뛰는 거야.','오늘은 내 토스 읽히기 전에 먼저 뛰어 줘. 결승에서 써먹게.'][wins]]);
 }
 if(live&&i===10)frames.unshift([22,'',Career.stage(c)==='결승'?'전국대회 결승. 오늘 이기면 우승이다.':'결승에 닿지 못했다. 순위전이 이 여섯 명의 마지막 경기다.']);
 const ready=live&&!Club.ready(s),done=()=>{if(ready){f.comic105=true;f.schoolSeen=episodeKey(c);save()}};
 const extra=live?'<strong>'+Career.stage(c)+'　vs '+escape(Club.opponent(s).name)+'</strong>':'';
 reader((i+1)+'화',title,frames,ready?'감독으로 경기 시작':live?'체육관에서 경기 준비':i<now?'다음 화':'체육관으로',()=>{done();if(ready){showTab('match');startMatch()}else if(i<now)open(i+1)},done,extra);
}
function post(entry,r){
 const [a,title,first,last]=entry.story;
 const ix=r.founding?.n;
 const art=([null,[34,35,27],[36,37,30],[37,36,13],[39,40,41],[41,10,35],[25,44,45],r.founding?.w>=4?[r.win?19:41,45,27]:[8,30,0]][ix]||[16+a, r.title?32:r.win?19:24, r.title?23:r.seasonEnd?49:26]);
 const lines=[...first.split('\n'),...last.split('\n')].filter(Boolean);
 const frames=lines.map((x,i)=>[art[Math.min(2,Math.floor(i*3/lines.length))],'',x]);
 if(ix===1){frames.at(-2)[0]=34;frames.at(-1)[0]=35;const call=frames.find(x=>x[2].startsWith('“언니'));if(call){call[0]=14;call[1]='유민'}}
 if(ix===7&&r.founding.clinched)frames.unshift([19,'유민','언니! 저 이제 여기 와도 되는 거죠?'],[2,'다온','응. 맨 끝 사물함, 네가 써.']);
 if(ix&&ix<7&&r.founding.clinched)frames.unshift([19,'다온','유민아! 이제 다른 학교 안 알아봐도 돼!','예선 4승. 이사장이 모집란에 그어 둔 줄을 지웠다.']);
 if(ix&&ix<7&&!r.win&&ix-r.founding.w===4)frames.unshift([41,'다온','못 지켰어요. 저 애한테 뭐라고 하죠?'],[7,'감독','같이 얘기하러 가자. 남은 경기에도 꼭 와 달라고.']);
 if(r.seasonEnd&&r.season===1)frames.push([12,'','졸업식 날. 유민이 맨 끝 사물함에 신입생 체험 훈련용 이름표를 붙였다.'],[4,'유민','선배님, 이거 자꾸 떨어지는데요?'],[2,'다온','놔둬. 나중엔 떼고 싶어도 안 떨어져.']);
 const ask=entry.question&&!entry.echo90;
 const extra=ask?'<p>'+entry.question[0]+'</p>'+[1,2].map(k=>'<button data-reply="'+k+'">'+entry.question[k]+'</button>').join(''):'';
 reader(entry.label,title,frames,'결과와 보상',showResult,showResult,extra,d=>{
 d.querySelectorAll('[data-reply]').forEach(b=>b.onclick=()=>{
 const k=+b.dataset.reply,t=entry.question;entry.echo90=t[k+4];entry.story[3]=t[k]+'\n'+t[k+2]+'\n'+last;save();
 d.querySelectorAll('[data-reply]').forEach(x=>x.remove());d.querySelector('.tail105 p').textContent=t[k]+' '+t[k+2];
 });
 });
}
return {open,post};
})();
