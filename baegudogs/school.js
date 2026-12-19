const School=(()=>{
 const keys=['attack','receive','serve','block','set','mental','bond'];
 const main={S:'set',OH:'attack',MB:'block',OP:'attack',L:'receive'};
 const kits=[['네이비 · 민트 홈','#322e49','#1f233b'],['밤하늘','#97baff','#243580'],['벚꽃 원정','#ff9eb9','#ae3960'],['전국대회 금빛','#ffdc63','#84462b']];
 const pins=['기본','산호색','하늘색','레몬색'];
 const colors=['','#ff694e','#57dbff','#fff254'];
 const grades=[2,3,3,2,1,2,1,1,3,1,2,3,2,1];

 const talents=['결정력','수비 집중','서브 감각'];
 const places=['훈련장','영상 분석실','스카우트실'];
 function init(s){
  const a=s.club.school??={year:1,coins:300,fame:0,levels:[0,0,0],kit:0,owned:[0],pins:[0],hall:[],last:s.matches};
  for(const p of s.players){
   p.grade??=grades[p.id-1]||1;p.gift??=p.id%3;p.potential??=8+(p.id*7)%13;
   p.entry??=p[main[p.pos]];p.pin??=0;
  }
  if(a.pending?.length===0&&!s.started){delete a.pending;a.year++;for(const p of s.players)p.grade=Math.min(3,p.grade+1)}return a;
 }
 function bonus(p){return [p.pos==='S'?'set':p.pos==='L'?'receive':'attack',p.pos==='MB'?'block':'receive','serve'][p.gift]}
 function adjust(p){
  if(p.gift==null)return p;
  const key=bonus(p);return {...p,[key]:Math.min(110,p[key]+4)};
 }
 function pool(s,a){
  const waiting=[...(s.club.future||[])];const used=new Set([...waiting,...s.players,...a.hall.slice(0,100)].map(p=>p.name));
  const names='김이박최정한서강윤오유백배신임조문장송황',given='유진 서연 하린 다은 서윤 가은 하늘 나영 다인 민지 예린 주아 도희 은채 수빈 아영 지민 하연 채원 시은 소율 수아 예원 유나 수현 연우 해솔 지안 은서 태희'.split(' ');
  return s.players.filter(p=>p.grade===3).map(p=>{
   const options=Array.from({length:3},(_,i)=>{
    let name,j=Math.floor(Math.random()*names.length*given.length);do{name=names[Math.floor(j/given.length)]+given[j%given.length];j=(j+1)%(names.length*given.length)}while(used.has(name));used.add(name);
    const stats={},random=()=>Math.floor(Math.random()*7);
    for(const k of keys)stats[k]=48+random()+random();
    const key=main[p.pos],extra={S:'bond',OH:'receive',MB:'attack',OP:'serve',L:'set'}[p.pos];
    stats[key]=[66,55,60][i]+random()+Math.min(5,Math.floor(a.fame/50))+a.levels[2];
    stats[extra]=[55,56,62][i]+random();
    return {name,stats,extra,gift:(i+p.id+a.year)%3,potential:[8,25,15][i]};
   });
   let i=waiting.findIndex(q=>q.pos===p.pos);
   if(i<0&&p.pos==='OH')i=waiting.findIndex(q=>q.pos==='L');
   if(i>=0){
    const q=waiting.splice(i,1)[0];
    options.push({name:q.name,source:q.id,look:q.lookId||q.id,stats:Object.fromEntries(keys.map(k=>[k,q[k]])),extra:q.pos==='L'?'receive':'mental',gift:q.gift??q.id%3,potential:q.potential??15});
   }
   return {id:p.id,options,choice:null};
  });
 }
 function finish(s,r){
  if(!r||r.round==='연습경기')return;
  const a=s.club.school;if(!a||a.last>=s.matches)return;
  a.last=s.matches;
  const coins=60+(r.relay102?.earned?100:0)+(r.test94?.earned?80:0)+(r.win?40:0)+(r.title?200:0),fame=(r.win?8:3)+(r.title?30:0);
  a.coins+=coins;a.fame+=fame;r.school={coins,fame};
  if(r.seasonEnd&&!a.pending){a.pending=pool(s,a);if(!a.pending.length)init(s)}
 }
 function enroll(s){
  const a=init(s);if(s.started||!a.pending||a.pending.some(row=>!row.options[row.choice]))return false;
  const c=s.club;
  const looks=s.players.filter(p=>p.grade===3).map(p=>p.lookId||p.id);
  looks.push(looks.shift());
  for(const p of s.players){
   const row=a.pending.find(r=>r.id===p.id);
   if(!row){p.grade++;continue}
   const v=row.options[row.choice];
   a.hall.unshift({...p,year:a.year,record:c.career.records[p.id]||{},level:Growth.level(p).level});
   delete c.career.records[p.id];delete c.dayPlans[p.id];delete c.worked[p.id];
   for(const k of Object.keys(c.pairs))if(k.split(/\D+/).includes(String(p.id)))delete c.pairs[k];
   const fresh={id:p.id,no:p.no,role:p.role,pos:p.pos,...v.stats,name:v.name,gift:v.gift,grade:1,lookId:looks.shift(),potential:v.potential,entry:v.stats[main[p.pos]],pin:0,stamina:100,form:0,fatigue:0,injury:null,matchesPlayed:0};
   if(v.source){
    const old=c.future.find(q=>q.id===v.source);fresh.lookId=v.look;
    if(old?.growth)fresh.growth=old.growth;
    if(c.career.records[v.source]){c.career.records[p.id]=c.career.records[v.source];delete c.career.records[v.source]}
    fresh.matchesPlayed=old?.matchesPlayed||0;
    if(old?.startSkills)fresh.startSkills=old.startSkills;
    c.future=c.future.filter(q=>q.id!==v.source);
   }
   s.players[s.players.indexOf(p)]=fresh;
  }
  c.journal.unshift({day:c.day,text:a.year+'년 차 졸업 · '+a.pending.map(r=>r.options[r.choice].name).join(', ')+' 입부'});
  a.year++;delete a.pending;c.lastGrowthReward=null;c.matchGrowth={};c.matchParticipants=[];s.lineup=c.starters.slice();Club.init(s);return true;
 }
 return {init,finish,enroll,adjust,main,bonus,talents,places,kits,pins,colors};
})();
function talentText(p){return School.talents[p.gift]+' · '+Growth.keys[School.bonus(p)]+' +4 ｜ 경기 XP +'+p.potential+'%'}
function schoolBanner(){
 const a=School.init(s),r=s.club.career.last?.school;
 return `<button class="school-link" data-campus="${a.pending?1:0}"><span>원더고 · ${a.year}년 차　명성 ${a.fame}<b>${a.pending?'졸업식 · 신입생 선발':'학교 운영 · 유니폼'}</b></span><span>${a.coins} C ›<small>${r?'지난 경기 +'+r.coins+' C':'입부 지원금 포함'}</small></span></button>`
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-campus]');if(b)schoolDesk(+b.dataset.campus)});
function schoolDesk(tab=0,slot=0,notice=''){
 const a=School.init(s),rows=a.pending||[],p=s.players[slot]||s.players[0],cost=l=>150+150*l;
 const btn=(action,name,off=false,on=false)=>`<button data-op="${action}" ${off?'disabled':''} class="${on?'chosen':''}">${name}</button>`;
 const tabs=['학교','영입','꾸미기','앨범'];
 const row=rows[slot]||rows[0],senior=row&&s.players.find(x=>x.id===row.id);
 const faces=s.players.map((x,i)=>`<option value="${i}" ${i===slot?'selected':''}>${x.grade}학년 · ${x.name} (${x.pos})</option>`).join('');
 const roster=`<select aria-label="선수 선택" id="schoolPlayer">${faces}</select><div class="school-person">${uxPortrait(p)}<div><b>${p.name} · ${p.grade}학년</b><p>${talentText(p)}</p><small>${Growth.keys[School.main[p.pos]]} ${p.entry} → ${p[School.main[p.pos]]} · Lv.${Growth.level(p).level}</small></div></div>`;
 let page='';
 if(tab===0){
  page=`<p>공식전 60 C · 승리 추가 40 C · 우승 추가 200 C${s.started?" · 시설은 경기 종료 후 증축할 수 있어요.":""}</p>`+
  School.places.map((name,i)=>{
   const l=a.levels[i],price=cost(l);
   return `<article><b>${name}　Lv.${l}</b><p>${['개인 일정 훈련 성공 시 XP +'+4*l,'경기 경험치 +'+3*l,'다음 신입생 주 능력치 +'+l][i]}</p>${btn('build:'+i,l===3?'최고 단계':'증축 '+price+' C',l===3||a.coins<price||s.started)}</article>`;
  }).join('')+(a.mentorRole?'<p>졸업생 특별 지도 · '+a.mentorRole+' 훈련 성공 시 XP +4</p>':'')+'<h3>선수 성장 수첩</h3>'+roster;
 }else if(tab===1){
  page=row?`<h3>마지막 훈련을 마치고</h3><p>“감독님, 제 등번호는 누구한테 줄 거예요?”</p><div class="school-grid">${rows.map((r,i)=>btn('row:'+i,s.players.find(x=>x.id===r.id).name+(r.choice!=null?' ✓':''),false,i===slot)).join('')}</div>
  <h3>#${senior.no} ${senior.name} · ${senior.pos} 후임</h3><p>한 명씩 고른 뒤 입부를 확정하세요. 선택은 확정 전까지 바꿀 수 있어요.</p>
  ${row.options.map((v,i)=>{const k=School.main[senior.pos];return btn('pick:'+i,`<b>${v.name} · ${['즉시 전력','성장형','균형형','다시 만난 얼굴'][i]}</b><small>${Growth.keys[k]} ${v.stats[k]} · ${Growth.keys[v.extra]} ${v.stats[v.extra]} · ${talentText({...v,pos:senior.pos})}</small>`,false,row.choice===i)}).join('')}
  <p>${rows.filter(r=>r.choice!=null).length} / ${rows.length}명 선택 · 확정하면 3학년은 졸업 앨범에 남고 신입생이 등번호와 자리를 이어받아요.</p>${btn('enroll','졸업 및 입부 확정',s.started||rows.some(r=>r.choice==null))}`:
  `<h3>올해의 3학년</h3>${s.players.filter(x=>x.grade===3).map(x=>`<article><b>#${x.no} ${x.name} · ${x.pos}</b><p>${talentText(x)}</p></article>`).join('')}<p>전국대회 결승 또는 순위전이 끝나면 졸업생 한 명당 신입생을 비교해 영입합니다. 명성 50마다 주 능력치가 1씩 올라요. 최대 +5입니다.</p>`;
 }else if(tab===2){
  page=`<h3>팀 유니폼</h3><p>꾸미기는 능력치에 영향을 주지 않아요.</p><div class="school-grid">${School.kits.map(([name,col,dark],i)=>btn('kit:'+i,`<i style="background:linear-gradient(120deg,${col} 60%,${dark} 60%)"></i>${name}<small>${a.kit===i?'착용 중':a.owned.includes(i)?'착용':i*100+' C · 구매 후 착용'}</small>`,!a.owned.includes(i)&&a.coins<i*100,a.kit===i)).join('')}</div><h3>개인 머리 장식</h3>${roster}<div class="school-grid">${School.pins.map((name,i)=>btn('pin:'+i,name+(a.pins.includes(i)?'':' · 50 C'),!a.pins.includes(i)&&a.coins<50,p.pin===i)).join('')}</div>`;
 }else{
  page=a.hall.length?a.hall.map((x,n)=>`<article class="school-person">${uxPortrait(x)}<div><small>${x.year}년 차 졸업 · #${x.no} ${x.pos}</small><b>${x.name}　Lv.${x.level}</b><p>${Growth.keys[School.main[x.pos]]} ${x.entry} → ${x[School.main[x.pos]]} · ${x.record.games||0}경기 · MVP ${x.record.mvp||0}회</p><details><summary>선수 기록</summary>${x.record.games?Career.summary(x.record):'출전 기록 없음'}<br>${talentText(x)}</details>${btn('mentor:'+n,a.mentor===x.year+'-'+x.id?'후배 지도 중':'멘토 위촉 · '+x.pos+' 훈련 XP +4',s.started,a.mentor===x.year+'-'+x.id)}</div></article>`).join(''):'<h3>첫 졸업 사진을 기다리며</h3><p>전국대회를 마치고 신입생을 확정하면 졸업생의 성장과 경기 기록이 이곳에 남아요.</p>';
 }
 const y=$('modal').querySelector('.school-room')?.dataset.tab===String(tab)?$('modal').scrollTop:0;
 openModal(`<section class="school-room" data-tab="${tab}"><header><small>WONDER HIGH　/　${a.year}년 차</small><h2 tabindex="-1">원더고 배구부</h2><b>명성 ${a.fame}　·　${a.coins} C</b></header><nav>${tabs.map((x,i)=>btn('tab:'+i,x+(i===1&&row?' ●':''),false,i===tab)).join('')}</nav>${notice?'<p role="status">'+notice+'</p>':''}${page}</section>`);
 $('modal').scrollTop=y;
 $('closeModal').textContent='닫기';
 if($('schoolPlayer'))$('schoolPlayer').onchange=e=>schoolDesk(tab,+e.target.value);
 document.querySelector('.school-room').onclick=e=>{
  const b=e.target.closest('[data-op]');if(!b||b.disabled)return;
  const [op,k]=b.dataset.op.split(':'),i=+k;
  if(op==='tab')return schoolDesk(i);
  if(op==='row')return schoolDesk(1,i);
  let message='';
  if(op==='mentor'&&!s.started){const x=a.hall[i];a.mentor=x.year+'-'+x.id;a.mentorRole=x.pos;message=x.name+' 선배가 '+x.pos+' 후배들을 지도합니다.'}
  if(op==='build'){const l=a.levels[i];if(s.started||l>=3||a.coins<cost(l))return;a.coins-=cost(l);a.levels[i]++;message=School.places[i]+' 증축 완료'}
  if(op==='pick'){row.choice=i;message=row.options[i].name+' 선택';const next=rows.findIndex(r=>r.choice==null);if(next>=0)slot=next}
  if(op==='enroll'){if(!School.enroll(s))return;tab=0;slot=0;message='새 학년이 시작됐어요. 선발과 훈련 일정을 확인하세요.'}
  if(op==='kit'||op==='pin'){
   const team=op==='kit',owned=team?a.owned:a.pins,price=team?i*100:50;
   if(!owned.includes(i)){if(a.coins<price)return;a.coins-=price;owned.push(i)}
   if(team)a.kit=i;else p.pin=i;message='코트에 적용했어요.';
  }
  save();if(!$('teamView').hidden)renderClub();schoolDesk(tab,slot,message);
 };
}
