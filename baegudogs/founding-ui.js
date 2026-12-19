function depotGoal(w,n){
 if(n===7)return w>=4?'예선 통과 · 전원 +'+Founding.rewards[w]+' XP':'예선 재도전';
 if(w>=4)return '본선 확정 · 현재 +'+Founding.rewards[w]+' XP';
 return w+7-n<4?'탈락 확정 · 성장 유지':'본선까지 '+(4-w)+'승';
}
function depotStrip(f,full){
 const w=Founding.wins(f),n=f.games.length;
 const dots=Array.from({length:7},(_,i)=>{const g=f.games[i];return `<i class="${g?g.win?'pass':'miss':i===n?'here':''}">${g?g.win?'승':'패':i+1}</i>`}).join('');
 return `<button type="button" class="depot-ticket" data-depot>
 <span><b>지역 예선 · ${w}승 ${n-w}패</b><em>${depotGoal(w,n)}</em></span>
 <span class="depot-stops">${dots}</span><span><small>${n+1}화　${schoolEpisode(f.games,f.attempt)[1]}</small><small>이야기 ›</small></span></button>${full?depotRates(f):''}`;
}
function depotRates(f){
 const w=Founding.wins(f);
 return `<section class="depot-rates"><b>7경기 중 4승 이상 · 전원 훈련 보너스</b>
 ${Founding.perks.map((perk,i)=>`<div class="${w===i+4?'earned':''}"><strong>${i+4}승</strong><span>${perk}</span><b>+${Founding.rewards[i+4]} XP</b></div>`).join('')}<small>7차전 종료 후 최종 승수에 해당하는 보너스를 선수 전원에게 한 번 지급해요.</small></section>`;
}
function depotPremiere(){
 if(s.finished&&s.review92===s.matches&&s.club.lastGrowthReward)return;
 const f=s.club.career.founding;
 if(!f||s.started||deskPage!=='overview'||$('teamView').hidden||$('modal').open)return;
 if(STORY_MODE&&s.chapterOne?.stage!=='complete')return;
 if($('serial105')||s.club.school.pending)return;
 if(s.club.career.season===1&&Club.ready(s))return;
 if(f.schoolSeen!==episodeKey(s.club.career)||(!f.comic105&&s.club.career.season===1))openDepot();
}
function sceneTile(i){
 return `<div class="depot-art" style="--pos:${i%3*50}% ${Math.floor(i/3)*50}%" aria-hidden="true"></div>`;
}
function episodeKey(c){
 const f=c.founding;
 return f.founded?'cup:'+c.season+':'+c.rounds.length:'q:'+f.attempt+':'+f.games.length;
}
function qualifierEnding(w){
 return w>=4?[1,'모집 인원, 몇 명이에요?','교무실에서 돌아온 감독이 모집 용지를 펼쳤다. 원더고 배구부. 지워졌던 칸이 돌아왔다.\n“감독님, 몇 명 뽑아요?”\n“접이식 의자부터 더 갖고 와.”\n그날 방과 후, 체육관에서 접이식 의자가 전부 사라졌다.']:[8,'열쇠를 돌려준 날','해체가 결정됐다. 마지막으로 문을 잠그는데 안에서 공 튀는 소리가 났다.\n“얘들아, 문 닫아야 돼.”\n“알아요. 이 랠리만요.”\n나는 가방을 내려놓고 빈 자리에 들어갔다.'];
}
function schoolEpisode(games,attempt){
 const n=games.length,w=Founding.wins({games}),last=games[n-1];
 if(!n)return attempt>1?[1,'예선 첫날로','다시 그날 아침이다. 문 앞에 운동화가 여섯 켤레. 이번에는 내가 제일 늦었다.\n“너희, 대체 몇 시에 온 거야?”']:[0,'체육관 열쇠','이사장이 내년 신입 부원 모집란에 줄을 그었다.\n“감독님. 이번 지역 예선 통과 못 하면 배구부는 해체합니다. 그날 열쇠도 반납하세요.”\n나는 지워진 칸을 짚었다.\n“그럼 통과하면, 여기 다시 써도 되죠?”'];
 if(n===7)return qualifierEnding(w);
 if(n===6&&w===3)return [5,'3승 3패','“지면 오늘이 마지막이죠?”\n그때 벤치 끝에서 손이 올라왔다.\n“감독님, 쟤 또 서브 짧게 넣어요. 제가 한 발 앞으로 갈게요.”\n작전판을 뒤집었다. 마지막 인사는 일단 미뤘다.'];
 if(n-w>=4)return n-w===4&&!last.win?[8,'네 번째 패배','“그럼 내일은 안 와도 되는 거예요?”\n“연습 여섯 시야.”\n“아뇨, 감독님이요.”\n시간표 맨 아래 남은 경기 수만큼 동그라미를 쳤다.']:[5,'남은 경기','“오늘은 첫 공 누구한테 줘요?”\n어제까지만 해도 아무도 묻지 않던 말이다. 작전판 앞으로 여섯 명이 모였다.'];
 if(w===4&&last.win)return [3,'아직 한 가지','네 번째 승리. 다들 울 줄 알았는데, 애들이 제일 먼저 한 일은 이사장실에 전화하는 거였다.\n“저희 내년에 후배 받는 거 맞죠?”\n스피커 너머로 한숨이 들렸다.\n“그래. 그런데 지금 수업 중이다.”'];
 if(w>=4)return n===6?[5,'예선 마지막 날','“본선 가서 처음 맞춰 볼 거야?”\n세터가 뒤를 돌아봤다. 후위에서 벌써 한 명이 달려오고 있었다.']:[4,'두 번째 작전판','해체 걱정이 사라진 다음 날, 칠판엔 벌써 전국대회 대진표가 그려져 있었다.\n“누가 우리를 결승에 써 놨어?”\n아무도 손을 안 들었다.'];
 return [
 null,
 [1,'새벽 여섯 시',last.win?'“한 번 이겼다고 아침 훈련까지 해?”\n“아뇨. 어제 놓친 공이 자꾸 생각나서요.”\n나는 문만 열어 주고 뒤로 빠졌다.':'문고리에 손을 얹자 안에서 목소리가 났다.\n“어제 마지막 공, 다시 해 보자.”\n먼저 온 애들이 벌써 네트를 다 매 놨다.'],
 [2,'내 거!','둘 사이로 공을 하나 던졌다. 둘 다 멈췄다.\n“어디 봐. 또 서로 눈치 보지?”\n다음 공엔 둘이 같이 날아들었다.\n“그래. 이제 한 명은 말도 좀 해.”'],
 [3,'벤치가 먼저 봤다','“짧아!”\n서브가 네트를 넘기도 전에 벤치가 외쳤다.\n“어떻게 알았어?”\n“쟤 짧게 넣을 때만 공을 한 번 더 튀겨요.”\n내 옆에 의자를 하나 당겨 줬다.'],
 [4,'손 하나 차이','블로커 둘이 점심도 거르고 경기 영상을 돌려 보고 있었다.\n“선생님, 저희 사이 많이 벌어져요?”\n“응. 공 하나 들어갈 만큼. 밥 먹고 와. 내가 때려 줄게.”'],
 [5,'출석부',w===2?'두 경기 다 이겨야 한다. 작전판에 적은 숫자를 누군가 수건으로 지웠다.\n“감독님, 그건 다 알아요. 오늘 어디 막아요?”':'앞줄 여섯 명이 모이자 뒤에서 불평이 터졌다.\n“우리도 어제 목 다 쉬었는데.”\n“뭐 해. 원 더 크게 벌려.”']
 ][n];
}
function cupEpisode(c){
 const n=c.rounds.length,w=Founding.wins({games:c.rounds});
 if(!n)return c.season===1?[6,'우리 학교 이름','경기장 입구에서 아이들이 멈췄다. 전광판에 원더고가 떴다.\n“사진 한 장만요.”\n“빨리 서. 나도 나와야지.”']:[1,'먼저 온 아이들',c.seasons?.at(-1)?.title?'“선배님, 우승하던 날 얘기 좀 해 주세요.”\n“그거 길어. 일단 네트부터 같이 매자.”':'지난 대회 영상이 돌아가고 있다. 마지막 공에서 화면이 멈췄다.\n“감독님. 저 자리, 오늘 제가 해 볼게요.”'];
 if(n===1)return c.rounds[0].win?[3,'한 경기 더','“전국에서도 되는데요, 우리?”\n“그러게. 아까 누가 긴장해서 양말 짝짝이로 신었더라?”']:[2,'바닥에 남은 자국','“감독님, 다음 두 경기 다 잡아야 되죠?”\n“응. 근데 무릎부터 보여 줘.”\n둘이 나란히 무릎 보호대를 걷었다.'];
 if(n===2)return w===1?[4,'이기는 쪽이 결승','상대가 연습을 시작했다. 첫 공부터 높은 타점이다.\n“손끝 맞고 뒤로 빠지면?”\n“제가 있어요.”\n두 블로커 뒤에서 리베로가 답했다.']:w===2?[5,'결승 전날','“오늘은 쉬어도 되죠?”\n“그래. 근데 너희 자리 뺏겨도 모른다.”\n매니저가 공 바구니를 들고 코트에 들어섰다.']:[8,'결승 대진표','다른 학교 이름 두 개가 결승 칸에 적혔다.\n“우리 경기 아직 두 번 남았어. 내일 뛸 사람?”\n한 명씩 손이 올라왔다.'];
 return w>=2?[5,'결승 · 다 같이','“감독님, 처음에 진짜 열쇠 돌려주려고 했어요?”\n“아니. 잃어버렸다고 하려고 했어.”\n웃음이 터졌다. 어깨에 힘이 좀 빠졌다.\n“됐다. 지금 그 얼굴로 들어가.”']:[6,'순위전 · 마지막 출석','“졸업 앨범 사진 오늘 찍는대요.”\n“그럼 경기 끝나고 찍자. 이 유니폼 입고.”'];
}
function cupEnding(r){
 if(r.title)return r.level===0?[7,'열쇠를 하나 더','우승컵을 든 아이들 뒤에서 이사장이 손을 내밀었다.\n“감독님. 체육관 열쇠 좀.”\n“……약속이 다르잖아요.”\n“하나 더 깎으려고요. 내일 신입생들이 먼저 온답니다.”\n다음 날 아침 여섯 시. 내가 도착했을 때는 이미 네트가 걸려 있었다.']:[7,r.level===1?'두 번째 우승컵':'전국 왕중왕','사진사가 우승컵을 가운데 두라고 했다. 선수들이 컵을 바닥에 내려놓고 벤치까지 달려갔다.\n“감독님, 또 찍어 주는 척 빠지려고 했죠?”'];
 return r.round==='결승'?[8,'준우승','“죄송해요. 마지막에 제가……”\n“그 전에 내가 작전 잘못 낸 건 어쩌고.”\n한참을 같이 앉아 있었다. 이번엔 아무도 열쇠를 돌려달라고 하지 않았다.']:[r.win?3:8,'다음 훈련','사진을 다 찍고도 아무도 일어나지 않았다.\n“내일은 쉬어.”\n“모레는요?”\n“여섯 시. 너희가 문 열어.”'];
}
function openDepot(archive=false){
 if(!archive&&s.club.career.season===1&&!s.started&&s.club.career.founding)return Serial.open();
 const c=s.club.career,f=c.founding,cup=f.founded&&!archive,n=f.games.length;
 const [art,title,scene]=cup?cupEpisode(c):schoolEpisode(f.games,f.attempt);
 const info=cup?Career.cups[c.level]+' · '+Career.stage(c):'지역 예선 · '+(n===7?'통과':(n+1)+'차전');
 const goal=cup?(c.rounds.length<3?'본선 3경기 중 2승 이상이면 결승 진출':Career.stage(c)==='결승'?'마지막 한 경기, 이기면 전국 우승':'순위전 후 다음 시즌에 재도전'):n?depotGoal(Founding.wins(f),n):'7경기 중 4승 이상이면 배구부 존속 · 전국대회 진출';
 if(!archive){f.schoolSeen=episodeKey(c);save()}
 const games=cup?c.rounds:f.games;
 const prior=cup?c.rounds.at(-1):f.games.at(-1),bridge=prior?`지난 경기 · ${Club.opponents[prior.opp].name} ${prior.sets.join(' : ')} ${prior.win?'승':'패'}. ${prior.win?'한 번 이겼지만 팀의 약속은 계속된다.':'패배를 기록했다. 다음 경기에선 놓친 공과 작전을 되짚는다.'}`:cup?'지역 예선을 통과한 여섯 명. 이제 전국대회 본선에서 세 번의 경기 중 두 번 이겨야 결승에 오른다.':'새 감독의 첫날. 주장 강다온의 졸업까지 남은 시간은 한 시즌, 예선은 7경기다.';
 openModal(`<article class="depot-story">${sceneTile(art)}<header><small>원더고 배구부　/　${info}</small><h2>${title}</h2></header>
 <aside class="story-bridge103"><b>앞 장면에서 이어집니다</b><p>${bridge}</p></aside>
 <p>${scene}</p><strong>${goal}</strong><button class="primary" id="depotClose">체육관으로</button>
 ${cup?'':depotRates(f)}
 ${games.length?`<details class="ux-details"><summary>지난 이야기 · ${games.length}경기</summary>${games.map((g,i)=>{
 const prev=games.slice(0,i),[a,t,line]=cup?cupEpisode({...c,rounds:prev}):schoolEpisode(prev,f.attempt);
 return sceneTile(a)+'<p><b>'+t+' · '+Club.opponents[g.opp].name+' '+g.sets.join(':')+' '+(g.win?'승':'패')+'</b>\n'+line+'</p>';
 }).join('')}</details>`:''}</article>`);
 $('modal').scrollTop=0;
 $('depotClose').onclick=()=>{$('modal').close();if(!s.started&&!f.founded)deskGo('overview')};
}
document.addEventListener('click',e=>{if(e.target.closest('[data-depot]'))openDepot(e.target.closest('[data-depot-history]')!==null)});
function depotResult(r){
 const {n,w,bonus,clinched}=r.founding;
 const end=n===7?[w>=4?1:8,w>=4?'지역 예선 통과':'지역 예선 종료',w>=4?'전국대회 본선에서 3경기 중 2승을 거두면 결승에 올라요.':'예선 첫날부터 다시 도전할 수 있어요.']:null;
 const title=end?end[1]:clinched?'4승 · 배구부 존속 확정':depotGoal(w,n);
 const line=end?end[2]:clinched?'“됐어. 이제 후배들 받는다!”':w>=4?'한 번 더 이기면 전원 +'+Founding.rewards[w+1]+' XP.':n-w>3?'“끝까지 뛰자. 아직 우리 경기 남았어.”':n-w===3?'“남은 경기 다 잡아야 돼. 오늘 영상부터 보자.”':r.win?'“그 공 살린 거 누구야? 잘했어.”':'“다음엔 어디 막을 건지, 같이 보자.”';
 return `<section class="depot-result ${bonus?'signed':''}">${end?sceneTile(end[0]):''}<small>지역 예선 ${n}/7 · ${w}승 ${n-w}패</small><h3>${title}</h3><p>${line}</p><b>${bonus?'해체 철회 · 전국대회 진출 · 전원 +'+bonus+' XP':end?'배구부 해체 · 선수 성장을 유지하고 예선 첫날로':w>=4?'전원 +'+Founding.rewards[w]+' XP 예정':'남은 경기 '+(7-n)}</b></section>`;
}
function nationalResult(r){
 if(!r.seasonEnd)return '';
 const [art,title,text]=r.season===1?[r.title?7:r.win?3:8,r.title?'전국 우승':r.round==='결승'?'준우승':r.win?'순위전 승리':'순위전 패배','졸업과 영입을 마치면 다음 시즌이 시작돼요.']:cupEnding(r);
 return `<section class="depot-result ${r.title?'signed':''}">${sceneTile(art)}<small>${Career.cups[r.level]} · ${r.title?'우승':r.round==='결승'?'준우승':'순위전 '+(r.win?'승':'패')}</small><h3>${title}</h3><p>${text}</p></section>`;
}
