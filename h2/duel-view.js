(function(root){
'use strict';
const G=typeof module!=='undefined'?require('./card-battle.js'):root.CardBattle,U=typeof module!=='undefined'?require('./card-ui.js'):root.CardUI;
const X=typeof module!=='undefined'?require('./play-experience.js'):root.PlayExperience;
const COUNTERS={
contact:{good:['직구','깊은 외야'],bad:['변화구','유인구','전진 수비']},wait:{good:['유인구','변화구'],bad:['직구','승부구']},power:{good:['직구','전진 수비'],bad:['유인구','깊은 외야']},push:{good:['전진 수비','직구'],bad:['유인구','승부구']},bunt:{good:['직구','깊은 외야'],bad:['전진 수비','유인구']},steal:{good:['타자 승부'],bad:['견제']},clutch:{good:['직구','깊은 외야'],bad:['유인구','승부구']},sf:{good:['직구','깊은 외야'],bad:['유인구','승부구']},
fast:{good:['볼 고르기'],bad:['풀스윙','컨택']},breaking:{good:['컨택'],bad:['풀스윙','밀어치기']},bait:{good:['풀스윙','적시타'],bad:['볼 고르기']},infield:{good:['컨택','희생번트'],bad:['풀스윙','밀어치기']},deep:{good:['풀스윙'],bad:['컨택','밀어치기']},strikeout:{good:['타격 승부'],bad:['도루']},hold:{good:['도루'],bad:['풀스윙','컨택']}
};
const R=typeof module!=='undefined'?require('./odds.js'):root.DuelOdds;
function counters(id,side){return COUNTERS[G.base(side===0?id:G.PAIRS[id])]}
function card(id,side,pool='main',{selected=false,stage=false,large=false,dim=false,wild=false,rival=false,hero=null,remaining=3}={}){if(R.isBasic(id))return basicCard(side,pool,{selected,large,remaining});let main=pool==='main',meta={...R.info(id,side,pool),...(wild?{cost:-20}:{})},d=U.data(main?id:meta.artId,side),art=main?U.artwork(id,side):U.supportArtwork(meta.style,side),col=art.tile%4,row=Math.floor(art.tile/4),name=meta.name,text=meta.text,grade=main&&!rival&&!wild&&root.League?.profile(id,side)?.level||0;return `<div class="duel-card ${side===0?'attack-face':'defense-face'} ${main?'primary-card':'assist-card'} ${selected?'chosen':''} ${large?'full-card':''} ${dim?'defeated':''} ${wild?'wild-card':''}" data-grade="${grade}" data-ex="${main&&G.META[id]?.source?1:0}" data-card-id="${id}" data-family="${main?G.META[id].family:'assist'}"><div class="duel-card-top"><i>${grade===3?'+3':grade===2?'+2':grade===1?'+1':main?'主':'補'}</i><span>${main?(side?'수비 · ':'타격 · ')+R.profile(id,side).kind:'보조 · '+(side===0?'타격':'투구')}</span><small>${d.serial}</small><em class="stamina-cost ${meta.cost<0?'recovery-cost':meta.cost===0?'free-cost':''}">${R.staminaSign(meta.cost)}</em></div><div class="duel-art raster-art" role="img" aria-label="${name} 야구 일러스트" data-art-key="${main?art.key:'assist-'+side+'-'+meta.style}"><img class="card-sprite" src="${art.image}" alt="" decoding="async" loading="eager" draggable="false"></div><h3>${name}</h3>${main&&!rival&&!wild&&root.League?.rank(id,side)?'<i class="lc-stars">'+root.League.rank(id,side)+'</i>':''}${wild?'<span class="wild-badge">랜덤 · 체력 +20</span>':''}${main?`<div class="counter-tags"><span class="beats"><b>${meta.base==='hold'?'대상':['wait','bunt','steal','clutch','sf'].includes(meta.base)?'유형':'코스'}</b> ${meta.zone}</span><span class="loses"><b>체력</b> ${R.staminaLabel(meta.cost)}</span></div>`:`<div class="assist-label">${side===0?'타격':'투구'} 스타일</div>`}${main?`<div class="card-cue"><b><em class="cue-zone">${meta.zone}</em>${meta.zone===X.cue(id,side).title?'':X.cue(id,side).title}</b><span>${X.cue(id,side).text}</span></div>`:''}<p class="duel-effect">${text}</p><div class="duel-card-bottom"><span>${main?meta.collectionId:'S-'+String(meta.style+1).padStart(2,'0')}</span><b>${main?R.tactic(id,side).pair+' 조합':'보조 · 양면'}</b></div></div>`}
function basicCard(side,pool,{selected=false,large=false,remaining=3}={}){let m=R.info(R.BASIC_ID,side,pool);return `<div class="duel-card recovery-card ${pool==='main'?'primary-card':'assist-card'} ${selected?'chosen':''} ${large?'full-card':''}" data-card-id="${R.BASIC_ID}"><div class="duel-card-top"><i>${pool==='main'?'主':'補'}</i><span>랜덤 찬스</span><em class="stamina-cost recovery-cost">+20</em></div><div class="duel-art recovery-art" role="img" aria-label="무작위 카드와 체력 20 회복"><svg viewBox="0 0 100 100" aria-hidden="true"><rect x="22" y="17" width="52" height="67" rx="10" transform="rotate(-12 50 50)" fill="#729eae" stroke="#fff3c1" stroke-width="3"/><rect x="30" y="13" width="52" height="67" rx="10" transform="rotate(8 50 50)" fill="#fff1ad" stroke="#b59c54" stroke-width="3"/><text x="56" y="61" text-anchor="middle" font-family="system-ui" font-size="41" font-weight="900" fill="#4c6c7f">?</text></svg></div><h3>${m.name}</h3><div class="card-cue"><b>남은 횟수 ${Number.isFinite(remaining)?remaining:3}/3</b><span>무작위 1장 · 체력 +20</span></div><p class="duel-effect">경기당 종류별 3회 · 보유 카드 유지</p><div class="duel-card-bottom">RANDOM<b>CHANCE</b></div></div>`;}
function back(pool){return `<div class="duel-card card-back ${pool==='assist'?'assist-back':''}"><div class="back-rim"><span>M</span><b>${pool==='main'?'주력':'보조'}</b><small>MATCHDAY DUEL</small></div></div>`}
function empty(pool){return `<div class="empty-card"><span>${pool==='main'?'⚾':'✦'}</span><b>${pool==='main'?'주력 카드':'보조 카드'}</b><small>카드를 선택하세요</small></div>`}
// Bases use baseball orientation: home below, first right, second above, third left.
function diamond(bases,{moves=[],compact=false,outcome}={}){
 const points=[[60,84],[98,52],[60,22],[22,52],[60,84]],occupied=bases.map(Boolean),label=occupied.map((on,i)=>(i+1)+'루 '+(on?'주자 있음':'비어 있음')).join(' · ');
 const paths=moves.map(m=>outcome==='SAC'&&m.out&&m.from===0&&m.to===0?{...m,to:1}:m).filter(m=>Number.isInteger(m.from)&&Number.isInteger(m.to)&&m.from>=0&&m.to<=4&&m.to>=m.from).map((m,i)=>{let route=points.slice(m.from,m.to+1),d=route.map(([x,y],j)=>(j?'L':'M')+x+' '+y).join(' '),[x,y]=route.at(-1);return `<g class="runner-move ${m.out?'runner-out':'runner-safe'}" style="--finish:${.39+.2*(route.length-1)+i*.09}s;--start:${i*.09}s">${route.length>1?`<path class="runner-trail" d="${d}"/>`:""}${m.out?`<path class="runner-cross" d="M${x-5} ${y-5}l10 10m0 -10l-10 10"/>`:''}${route.length>1?`<g class="sprint" transform="translate(0 -1)"><animateMotion dur="${.39+.2*(route.length-1)}s" begin="${i*.09}s" path="${d}" fill="freeze"/><g class="stride"><path d="M0 -6L-1 -3L-4 0M-1 -3L2 0M-3 -4L0 -6L3 -4" stroke="#fff" stroke-width="2.1" fill="none" stroke-linecap="round"/><circle cy="-8" r="2.7" fill="#ffda91"/><path d="M-3 -8Q-2 -14 3 -10L4 -8Z" fill="${m.out?'#ff6155':'#13c3e2'}"/></g></g>`:""}</g>`}).join('');
 return `<svg class="base-diamond ${compact?'compact-diamond':''}" viewBox="0 0 120 100" role="img" aria-label="주자 위치: ${label}"><path class="diamond-grass" d="M60 4Q102 10 115 51L60 96 5 51Q18 10 60 4Z"/><path class="diamond-dirt" d="M60 22L98 52 60 84 22 52Z"/><path class="diamond-lines" d="M60 22L98 52 60 84 22 52Z"/>${paths}<circle class="pitcher-mound" cx="60" cy="49" r="5"/>${bases.map((r,i)=>{let [x,y]=points[i+1];return `<g class="base-spot ${r?'has-runner':'empty-base'}" data-base="${i+1}" data-occupied="${!!r}"><rect x="${x-4}" y="${y-4}" width="8" height="8" transform="rotate(45 ${x} ${y})"/>${r?`<g class="base-runner" transform="translate(${x} ${y-10})"><path class="runner-shirt" d="M-6 8Q-6 1 0 1Q6 1 6 8Z"/><circle class="runner-head" cy="-2" r="4"/><path class="runner-cap" d="M-4 -3Q-4 -8 0 -8Q4 -8 4 -3H6V-1H-4Z"/></g>`:''}</g>`}).join('')}<path class="home-plate" d="M55 81H65V86L60 90 55 86Z"/><g class="base-numbers"><text x="113" y="57">1</text><text x="76" y="22">2</text><text x="7" y="57">3</text><text x="60" y="99">홈</text></g></svg>`;
}
function outCount(outs){return `<div class="visual-outs" aria-label="${outs}아웃">${Array.from({length:3},(_,i)=>`<i class="${i<outs?'is-out':''}"></i>`).join('')}<b>${outs} OUT</b></div>`}
const RESULT_ART={looking:0,strikeout:1,walk:2,hit:3,double:4,homer:5,ground:6,fly:7,'double-play':8,'bunt-sacrifice':9,steal:10,'caught-stealing':11,'sacrifice-fly':12,'bunt-hit':13,'bunt-pop':14,'bunt-strikeout':15,'bunt-ground':6,'bunt-double':8};
// Presentation follows the action AND the actual resolved outcome, including saved games.
function resultPresentation(e){
 const type=e.type,action=G.base(e.a||e.picks?.[e.attack]?.action||'contact'),finish=p=>({...p,image:type==='HR'&&highlight(e)&&e.before?.score&&e.after?.score?'assets/story/walkoff.webp':'assets/card-images-v11/result-'+(RESULT_ART[p.kind]??6)+'.webp',art:RESULT_ART[p.kind]??6,sheet:'assets/revised/result-scenes.webp'});
 if(e.contested)return finish({action,kind:'hit',title:G.N[type]+' · 홈으로!',detail:'포수가 미트를 뻗습니다. 공과 발, 어느 쪽이 먼저일까요?' });
 if(e.odds?.duel?.ground&&type==='GB')return finish({action,kind:'ground',title:'진루타!',detail:'타자는 아웃, 2루 주자는 3루까지.'});
 if(e.odds?.duel?.hitRun&&type==='DP')return finish({action,kind:'double-play',title:'히트앤드런 실패',detail:'선행 주자와 타자 모두 아웃.'});
 if(e.odds?.duel?.squeeze&&type==='SAC')return finish({action,kind:'bunt-sacrifice',title:'스퀴즈 성공!',detail:'번트로 3루 주자가 홈을 밟았어요.'});
 if(e.odds?.duel?.hitRun&&e.odds.duel.go&&type==='1B')return finish({action,kind:'hit',title:'히트앤드런!',detail:'먼저 출발한 1루 주자가 3루까지 달렸어요.'});
 if(action==='bunt'){
  const scenes={
   '1B':['bunt-hit','번트 안타!','짧게 댄 타구로 타자가 1루에 살아났어요.'],
   SAC:['bunt-sacrifice','희생번트 성공!','타자는 아웃 · 주자는 한 루 앞으로.'],
   GB:['bunt-ground','번트 타자 아웃','내야에서 번트 타구를 처리했어요.'],
   FO:['bunt-pop','번트 뜬공 아웃','번트가 떠서 잡혔어요.'],
   DP:['bunt-double','번트 병살','번트 작전이 두 개의 아웃으로 막혔어요.'],
   K:['bunt-strikeout','번트 실패 · 삼진','배트를 댔지만 번트에 실패했어요.'],
   BB:['walk','볼넷!','공을 골라 1루로 출루했어요.']
  },p=scenes[type];if(p)return finish({action,kind:p[0],title:p[1],detail:p[2]});
 }
 const scenes={
  '1B':['hit','안타!',action==='clutch'?'득점권 승부에서 안타를 만들었어요.':'타자가 1루로 출루했어요.',action==='clutch'?6:action==='push'?3:0],
  '2B':['double','2루타!','장타로 타자가 2루까지 갔어요.',3],
  HR:['homer','홈런!','타자와 모든 주자가 홈으로!',2],
  BB:['walk','볼넷!','공을 골라 1루로 출루했어요.',1],
  K:action==='wait'?['looking','루킹 삼진','끝까지 기다렸지만 스트라이크 승부에 막혔어요.',1]:['strikeout','헛스윙 삼진','타격 타이밍을 놓쳤어요.',10],
  GB:['ground','땅볼 아웃','내야에서 타구를 처리했어요.',12],
  FO:['fly','뜬공 아웃','뜬 타구를 수비가 잡았어요.',14],
  DP:['double-play','병살!','한 타구로 두 개의 아웃.',12],
  SF:['sacrifice-fly','희생플라이!','타자 아웃 · 3루 주자는 태그업 득점!',7],
  SAC:['bunt-sacrifice','희생번트 성공!','타자 아웃 · 주자 진루.',4],
  HOME:['steal','홈 세이프!','태그보다 발이 먼저 닿았습니다.'],TAG:['caught-stealing','홈 아웃!','포수의 미트가 먼저 닿았습니다.'],
  SB:['steal',e.guaranteed?'한 루 더!':'도루 성공!',e.guaranteed?'안타 작전 성공 · 살아 있는 전 주자 한 루 추가 진루.':'주자가 비어 있는 다음 베이스를 훔쳤어요.',5],
  CS:['caught-stealing','도루 저지!','수비가 뛰는 주자를 잡았어요.',13]
 },p=scenes[type]||['out',G.N[type]||'판정 완료','야구 판정이 끝났어요.',12];
 return finish({action,kind:p[0],title:p[1],detail:p[2]});
}
function highlight(e){
 const {before:b,after:a,attack:t,type}=e;
 if(!b?.score||!a?.score)return null;
 const diff=x=>x.score[t]-x.score[1-t],lead=diff(a)>0,flip=diff(b)<0&&lead;
 const slam=type==='HR'&&e.runs===4,walk=e.over&&t===1&&lead&&diff(b)<=0;
 const danger=b.bases?.[1]||b.bases?.[2],stop=a.outs===3&&!e.runs&&danger;
 let kind,title,team=t;
 if(e.decider){kind='final';team=e.matchWinner??e.winner;title='승부결정전 '+(team?'패배':'승리')}
 else if(walk){kind='walk';title='끝내기 '+(slam?'만루홈런':type==='HR'?'홈런':type==='BB'?'밀어내기':type==='SB'?'추가 진루':G.N[type])}
 else if(slam){kind='slam';title=(flip?'역전 ':diff(a)===0?'동점 ':'')+'만루홈런'}
 else if(flip){kind='flip';title='역전 '+(type==='HR'?'홈런':type==='SB'?'득점':G.N[type])}
 else if(stop){kind='stop';team=1-t;title=e.over&&diff(a)<0?'위기 탈출! 승리':b.bases.every(Boolean)?'만루 위기 탈출':'위기 탈출'}
 else if(e.over&&t===1&&diff(a)<0&&a.outs===3){kind='final';team=0;title='승리를 지켰다!'}
 else return null;
 const score=x=>x.score[1]+' : '+x.score[0];
 return {kind,title,ours:team===0,line:(team?'상대':'우리 팀')+'  ·  '+(e.decider?'최종 승부':e.inning+'회'+(t?'말':'초'))+'  ·  '+(e.runs?score(b)+' → ':'')+score(a)};
}
function spotlight(e,h){
 const star=e.odds?.stars?.find(x=>x.target===e.type);
 const special=h||star||e.type==='HR'||e.boost;
 if(!special||!e.picks)return '';
 const side=star?.side??(e.winner===e.attack?0:1);
 const id=e.picks[side?1-e.attack:e.attack]?.id,who=R.tactic(id,side);
 if(!who)return '';
 const tag=star?star.trait:e.type==='HR'?'홈런':e.boost&&e.winner===0?'전력 승부':'결정적 순간';
 return '<div class="spotlight '+(e.winner===0?'ours':'theirs')+'"><img alt="" src="'+U.artwork(id,side).image+'"><b>'+who.name+'</b><em>'+tag+'</em></div><div class="burst" aria-hidden="true">'+Array.from({length:18},(_,i)=>'<i style="--a:'+i*20+'deg;--delay:'+i%4*45+'ms"></i>').join('')+'</div>';
}
function resultScene(e){let p=resultPresentation(e),type=e.type,h=highlight(e);return `<div class="result-scene ${h?'hero-play hero-'+h.kind+(h.ours?' home-cheer':' away-cheer'):''} result-${p.kind} ${e.winner===0?'result-good':'result-rival'}" data-action="${p.action}" data-outcome="${type}">${spotlight(e,h)}<div class="result-rays"></div><div class="result-picture result-illustration raster-art" role="img" aria-label="${p.title} 결과 야구 일러스트 · ${p.detail}" data-result-art="${p.kind}"><img class="card-sprite" src="${p.image}" alt="" decoding="async" loading="eager" draggable="false"></div><div class="result-ball">⚾</div>${type==='K'?'<div class="strike-verdict" aria-hidden="true"><i></i><i></i><i></i><b>STRIKE 3</b></div>':''}<div class="result-dust"></div><div class="result-route" aria-hidden="true"><i></i><b>1루</b></div><small>${h?h.line:e.winner===0?'내 승부 성공':'상대 승부 성공'}</small><strong>${h?h.title:p.title}</strong><span class="result-context">${p.detail}</span><p>${e.runs?e.runs+'득점! · ':''}이번 결과 ${e.chance.toFixed(2)}%${e.extraOuts?' · 체력 고갈 +'+e.extraOuts+'아웃':''}</p><div class="result-field">${diamond(e.after.bases,{moves:e.moves||[],outcome:e.type})}<div class="result-field-key">${outCount(e.after.outs)}<small><i></i> 진루 <em>×</em> 아웃</small></div></div>${Array.from({length:10},(_,i)=>'<i class="result-spark" style="--i:'+i+'"></i>').join('')}</div>`}
const API={highlight,COUNTERS,counters,card,back,empty,diamond,outCount,RESULT_ART,resultPresentation,resultScene};if(typeof module!=='undefined')module.exports=API;else root.DuelView=API;
})(typeof window!=='undefined'?window:globalThis);
