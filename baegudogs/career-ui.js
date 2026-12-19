function rivalBrief(){
 const c=Career.init(s),id=Career.opponentId(s),plan=Career.rivalPlan(c,id),r=c.rivals[id];
 const lane={left:'왼쪽',middle:'중앙',right:'오른쪽',short:'짧은 공',deep:'깊은 공'};
 const duel=r&&Moments.scout(c,id);if(duel)return duel;
 if(c.founding&&!c.founding.founded||!r&&!plan.tier)return '';
 return `<section class="film-room"><div><b>${Club.opponents[id].name} · ${plan.name}</b><span>${r?.wins!=null?r.wins+'승 '+r.losses+'패':'첫 분석'}</span></div>
 <p>${r?.watch?'지난번 우리 공격은 '+lane[r.watch]+'에 몰렸어.':r?'지난번엔 코스를 고르게 썼어.':'첫 세트, 상대 배치부터 보자.'} ${r?.avoid?lane[r.avoid]+' 블록도 많이 썼고.':''}</p></section>`;
}
function seasonArchive(c){
 const r=c.record,years=c.seasons||[];
 if(!r)return '';
 return `<section class="yearbook"><header><b>시즌 통산</b><span>${r.won}승 ${r.lost}패 · 최다 ${r.best}연승</span></header>
 <div>${[['공격','kills'],['에이스','aces'],['블록','blocks'],['디그','digs']].map(([title,k])=>`<span>${title}<b>${r[k]}</b></span>`).join('')}</div>
 ${years.slice().reverse().map(y=>`<details><summary>${y.season}시즌 · ${Career.cups[y.level]}　${y.wins}승 ${4-y.wins}패 ${y.title?'🏆 우승':''}</summary>${y.goal90?'<p>'+Career.goals[y.goal90.key].name+' · '+y.goal90.count+'경기 달성'+(y.goal90.count>=3?'　⚑':'')+'</p>':''}
 ${y.relay102?'<p>졸업반 '+y.relay102.names.join(' · ')+'　후배와 함께 득점한 승리 '+y.relay102.count+'회'+(y.relay102.count>=2?' ✓':'')+'</p>':''}
 ${y.rounds.map(g=>`<p>${Club.opponents[g.opp].name}　${g.sets?.join(' : ')||''} ${g.win?'승':'패'}</p>`).join('')}<p>작전 적중 ${y.reads}회</p></details>`).join('')}</section>`;
}
function seasonStrip(full=false){
 const c=Career.init(s),stage=Career.stage(c),prev=c.rivals[Career.opponentId(s)],wins=c.rounds.filter(r=>r.win).length;
 if(STORY_MODE&&s.chapterOne?.stage!=='complete')return '';
 if(c.founding&&!c.founding.founded)return depotStrip(c.founding,full);
 const goal=stage==='결승'?'이기면 우승':stage==='순위전'?'다음 시즌 재도전':wins>=2?'결승 진출 확정':c.rounds.length-wins>=2?'순위전 진출':'결승까지 '+(2-wins)+'승';
 return `${c.founding?.founded?'<button class="depot-link" data-depot>'+cupEpisode(c)[1]+' · 이야기 ›</button>':''}${full?seasonArchive(c):""}${full&&c.founding?.founded?'<button class="depot-link" data-depot data-depot-history>지역 예선 · '+Founding.wins(c.founding)+'승 · 전원 +'+c.founding.bonus+' XP ›</button>':''}<section class="cup-track"><div><b>${Career.cups[c.level]} · ${stage}</b><small>${goal}</small></div>
 <ol>${['본선 1','본선 2','본선 3',stage==='순위전'?'순위전':'결승'].map((name,i)=>`<li class="${c.rounds[i]?(c.rounds[i].win?'won':'lost'):i===c.rounds.length?'now':''}">${c.rounds[i]?name+' '+(c.rounds[i].win?'승':'패'):name}</li>`).join('')}</ol>
 ${prev&&!prev.win?`<p>설욕전 · 지난 맞대결 ${prev.sets.join(' : ')} 패</p>`:''}</section>${full?`<section class="cup-case"><h3>우승 기록 · 시즌 ${c.season}</h3>${Career.cups.map((name,i)=>`<div><b>${name}</b><span>${c.titles[i]?c.titles[i]+'회 우승':i>c.level?'이전 대회 우승 시 진출':'첫 우승 도전'}</span></div>`).join('')}</section><details class="ux-details"><summary>최근 대회 기록</summary>${c.history.map(r=>`<p>${r.season}시즌 · ${r.round.replace(/^예선 /,"본선 ").replace(/^창단전 /,"지역 예선 ")} · ${Club.opponents[r.opp].name} ${r.sets.join(':')} ${r.win?'승':'패'}${r.title?' · 우승':''}</p>`).join('')||'<p>첫 경기를 마치면 기록이 남아요.</p>'}</details>`:''}`;
}
function traitCard(p){
 const list=Career.paths(p),r=Career.init(s).records[p.id];
 return `<section class="trait-card blossom"><b>특성 개화 · 경기 적용 최대 2개</b>
 ${list.slice(0,2).map(a=>`<div class="path84"><strong>${a.name}</strong><span>${Growth.keys[a.key]} ${a.rank?'+'+a.bonus:'+'+a.next+' 더 키우면 개화'}</span></div>${a.clutch?'<small>세트 포인트에서 추가 +5</small>':''}`).join('')}
 <details><summary>일곱 가지 육성 방향</summary><small>훈련이나 XP로 +6 / +12 / +18 성장하거나 능력치 80 / 90 / 95에 도달하면 단계가 올라요. 단계, 성장량, 능력치 순으로 상위 두 특성이 적용돼요.</small>
 ${list.map((a,i)=>`<div class="path84"><strong>${Growth.keys[a.key]} · ${a.name}</strong><span>${a.rank?(i<2?'적용 ':'보유 ')+a.rank+'단계 ':''}${a.next?'남은 성장 '+a.next:'최고'}</span></div>`).join('')}</details></section>${r?`<details class="ux-details"><summary>개인 기록 · ${r.games}경기 · MVP ${r.mvp}회</summary><p>${Career.summary(r)}</p></details>`:''}`;
}
function squadCard(change){
 const c=Career.init(s),r=Career.ranks(c);
 return `<section class="squad-level"><header>팀 숙련도 <small>여섯 명 모두 적용</small></header>${[['finish','결정력','공격·서브'],['link','연결','토스·리시브'],['wall','수비','블록·멘탈']].map(([k,name,skills])=>{
 const n=c.squad?.[k]||0,next=Career.milestones[r[k]],up=change&&change.prior[k]<r[k];
 return `<div><b>${name} ${change?'+'+change.gain[k]:''}</b><progress value="${Math.min(n,100)}" max="${next||100}"></progress><small>${next?n+'/'+next:'MAX'}</small><strong>${up?'↑ ':''}${skills} +${r[k]}</strong></div>`
 }).join('')}</section>`;
}
function cupResult(){
 const c=Career.init(s),r=c.last;if(!r)return '';

 return `${r.founding?depotResult(r):nationalResult(r)}${r.goal90?goalReport90(r):''}<section class="cup-result ${r.title?'champion':''}"><b>${r.founding?'작전 적중 '+r.reads+'점':r.title?'시즌 '+r.season+' · 작전 적중 '+r.reads+'점':r.revenge?'설욕 성공':r.round+' · 작전 적중 '+r.reads+'점'}</b>
 <small>${r.founding?'':r.title&&r.level===2?'왕중왕전 우승 · 다음 시즌 타이틀 방어':r.round==='연습경기'?'지역 예선 시작':'다음 경기 · '+Career.cups[c.level]+' '+Career.stage(c)}</small>
 </section>${r.seasonEnd?`<section class="film-room"><b>${r.season}시즌 · ${r.seasonEnd.wins}승 ${4-r.seasonEnd.wins}패</b><p>${r.title?'우승! '+(r.level===2?'다음 시즌은 타이틀 방어야.':'다음은 '+Career.cups[c.level]+'야.'):r.round==='결승'?'결승까지 왔어. 다음엔 마지막 한 점까지 따자.':'다음 시즌, 본선 두 경기부터 잡자.'}</p></section>`:''}${r.squad?squadCard(r.squad):""}`;
}

function goalReport90(r){
 const {key,value,count}=r.goal90,g=Career.goals[key];
 const note=value>=g.need&&count===3?'기록관에 새 깃발을 걸었어요':count>=3?'깃발 획득 완료':r.seasonEnd?'다음 시즌에 다시 도전해요':g.tip;
 return `<div class="goal90"><span><small>${g.name}　·　${Math.min(count,3)}/3경기</small><b>이번 경기 ${value}${g.unit} ${value>=g.need?'✓':''}</b></span><span>${note}</span></div>`;
}
