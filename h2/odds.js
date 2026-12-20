(function(root){
'use strict';
const G=typeof module!=='undefined'?require('./card-battle.js'):root.CardBattle;
const T=typeof module!=='undefined'?require('./team-traits.js'):root.TeamTraits;
const ZONES=['가운데','몸쪽','바깥쪽'],COLORS={K:'#ac5b50',GB:'#987448',FO:'#877397',DP:'#893e45',CS:'#a4554e','1B':'#79a766','2B':'#4d9c99',HR:'#dda94c',BB:'#83a4be',SB:'#66a88f',SAC:'#b6a36f',SF:'#8baf79'};
const costs={contact:10,wait:-12,power:24,push:13,bunt:0,steal:23,clutch:17,sf:15,fast:15,breaking:16,bait:-8,infield:12,deep:10,strikeout:27,hold:0,basic:8};
// A support card changes how the primary action is performed. Eight readable styles per side.
const STYLES=[
[['파워업',7,'장타 비중↑ · 안타 확률↓'],['전력투구',8,'상대 안타↓ · 볼넷 위험↑']],
[['컨택업',4,'안타 확률↑ · 홈런 비중↓'],['맞춰잡기',3,'삼진 대신 땅볼 유도 · 장타 억제']],
[['적극적',5,'볼넷 대신 타격 · 안타↑ · 헛스윙 위험↑'],['정면승부',5,'안타·볼넷을 줄이는 스트라이크 승부']],
[['소극적',-6,'삼진의 15%를 볼넷으로 · 홈런 일부를 단타로'],['제구집중',4,'볼넷 억제 · 상대 안타 소폭↓']],
[['체력안배',-15,'체력 회복 · 안타 확률 소폭↓'],['힘 빼기',-12,'체력 회복 · 상대 안타 확률↑']],
[['주루강화',6,'도루 +9%p · 타자 내야안타↑'],['주자 경계',0,'견제 +9%p · 투구 시 내야 커버']],
[['타구 띄우기',5,'땅볼 대신 뜬공 · 안타 일부를 2루타로'],['낮게 던지기',5,'장타 일부를 땅볼 아웃으로']],
[['짧게 잡기',3,'삼진 일부를 단타로 · 홈런 일부를 단타로'],['완급조절',5,'안타·볼넷 일부를 삼진으로']]
];
const BASIC_ID='basic_recover',BASIC_RECOVERY=20,isBasic=id=>id===BASIC_ID;
const SUPPORT_IDS=G.DECK.slice(0,STYLES.length);
function style(id){return G.DECK.indexOf(G.source(id))%STYLES.length}
function supportInfo(id,side){if(isBasic(id))return{name:'랜덤 보조',cost:-BASIC_RECOVERY,text:'경기당 3회 · 무작위 보조로 승부 · 체력 +20',style:-1,artId:BASIC_ID,original:'기본 보조'};let index=style(id),[name,cost,text]=STYLES[index][side];return{name,cost,text,style:index,artId:SUPPORT_IDS[index],original:name}}
function staminaSign(cost){return cost<0?'+'+Math.abs(cost):cost>0?'−'+cost:'0'}
function staminaLabel(cost){return staminaSign(cost)+(cost<0?' 회복':cost>0?' 소모':' 소모 없음')}
function afterStamina(value,cost){return Math.min(100,Math.max(0,value-cost))}
function info(id,side,pool='main'){if(isBasic(id))return pool==='assist'?supportInfo(id,side):{name:'랜덤 주력',cost:-BASIC_RECOVERY,zone:'랜덤',base:'basic',action:'basic',text:'경기당 3회 · 사용 가능한 주력 중 무작위 1장 · 체력 +20',original:side===0?'기본 타격':'기본 투구'};if(pool==='assist')return supportInfo(id,side);let action=side===0?id:G.PAIRS[id],b=G.base(action),index=G.DECK.indexOf(G.source(id)),zone=ZONES[(index+Math.floor(index/8))%3],name,text;
if(side===0){name=({wait:'기다리기',bunt:'희생번트',steal:'전력 질주',clutch:'적시타 노리기',sf:'희생플라이'})[b]||zone+' '+({contact:'노려치기',power:'강타',push:'밀어치기'}[b]);if(['wait','bunt','steal','clutch','sf'].includes(b))zone=({wait:'선구',bunt:'번트',steal:'주루',clutch:'득점권',sf:'외야'})[b];text=b==='wait'?'휘두르지 않고 공을 골라요. 유인구를 참으면 볼넷 확률↑ · 체력 12 회복.':b==='steal'?'타격 룰렛 후 도루 룰렛! 안타·2루타면 전 주자 한 루 추가 진루. 아웃 뒤에는 남은 주자가 도루사할 수 있어요.':b==='bunt'?'타자를 희생해 주자 진루를 노려요. 주력 체력 소모 0 · 보조는 별도.':b==='sf'?'외야로 띄워 3루 주자의 득점을 노려요.':'노린 코스와 투구가 맞으면 안타 확률↑.'}
else{name=b==='hold'?'주자 견제':b==='bait'?'존 밖 유인구':zone+' '+({fast:'직구',breaking:'변화구',infield:'낮은 직구',deep:'낮은 변화구',strikeout:'강속구'}[b]);if(b==='hold')zone='주자';if(b==='bait')zone='존 밖';text=b==='hold'?'주자를 경계하며 투구해요. 타격 후 도루 성공률 −25%p · 타격에는 빈틈 · 주력 체력 소모 없음.':b==='bait'?'존 밖으로 유도. 강타에는 헛스윙↑, 볼 고르기에는 볼넷↑ · 체력 +8.':'코스·구종으로 타자의 타이밍을 흔들어요.'}
// Keep the original card names; fix only the few awkward generated labels.
if(index>=8){name=G.C[action].name;if(side===1&&b==='hold')name=({bunt_feint:'페이크 견제',jump_start:'퀵모션 견제',slide:'태그 견제'})[id]||name;if(side===1&&id==='read_pitcher')name='퀵 직구';if(side===1&&b==='bait'&&!name.includes('유인구'))name=name.replace('승부구','유인구')+(name.includes('승부구')?'':' 유인구');if(side===1&&id==='eye_level')name='높은 유인구';}
const attackText={contact:'노린 코스가 맞으면 안타 확률이 높아집니다.',wait:'배트를 내지 않고 볼넷을 노립니다. 유인구에 유리하지만 존 안 승부에는 삼진 위험이 있습니다.',power:'장타를 노리는 큰 스윙. 노리는 구종이 카드마다 다르며 체력 소모가 큽니다.',push:'반대 방향으로 밀어치는 타격. 코스 적중으로 안타 확률을 높입니다.',bunt:'2아웃 전 주자가 있으면 번트. 3루에 주자가 있으면 스퀴즈로 홈을 노립니다.',steal:'먼저 타격한 뒤 별도 도루 룰렛을 돌립니다. 안타·2루타면 살아 있는 주자가 한 루 더 갑니다. 아웃 뒤에는 남은 주자가 도루사할 수 있습니다.',clutch:'득점권에서 주자를 불러들이는 타격. 2아웃에는 안타 확률이 소폭 높아집니다.',sf:'3루 주자가 있고 2아웃 전일 때 외야 플라이로 득점을 노립니다.'};
const defenseText={fast:'직구로 존 안에서 승부합니다. 볼 고르기 상대에는 유리하지만 컨택·풀스윙에 안타 위험이 있습니다.',breaking:'변화구로 타이밍을 빼앗습니다. 컨택 타자의 안타 확률을 낮춥니다.',bait:'존 밖 유인구로 헛스윙을 노립니다. 풀스윙에는 유리하지만 볼 고르기를 만나면 볼넷 위험이 큽니다.',infield:'낮은 직구와 내야수비로 땅볼을 유도하는 작전입니다.',deep:'낮은 변화구와 외야수비로 장타에 대비하는 작전입니다.',strikeout:'빠른 공으로 삼진을 노립니다. 상대 안타 확률을 낮추지만 체력 소모가 큽니다.',hold:'주자를 경계하며 투구합니다. 도루 성공률을 25%p 낮추고 체력을 쓰지 않지만 안타 허용 위험이 커집니다.'};
text=(side===0?attackText:defenseText)[b]||text;
const e=G.SET.E[G.C[action].effect];
// Primary steal bonuses are not applied by the separate running roulette.
if(e&&b!=='steal'&&!['hold','CS','SB'].includes(e.to))text+=' 고유 효과: '+effectText(e,28,side);
if(side===1&&id==='read_pitcher')text+=' 빠른 투구 동작을 표현한 카드이며 별도 도루 억제 보정은 없습니다.';
if(b==='steal')text='도루 작전 +12%p · 타격 시 땅볼의 20%를 내야안타로 전환';if(b==='hold'){name=({bunt_feint:'번트 대비 투구',jump_start:'빠른 퀵모션',slide:'태그 대비 투구',lead_step:'리드 확인 투구',late_run:'승부처 퀵 투구'})[id]||'퀵 투구';zone='주자 경계';text='견제 선택 시 성공률 +12%p. 타자 승부에서는 단타 확률의 10%만 땅볼로 바뀌며 안타가 나올 수 있어요.'}if(G.META[id]?.source){name='EX '+info(G.source(id),side).name;text='추천 보조와 조합하면 체력 4 회복. '+text}
if(side&&['fast_hunter','inside_out'].includes(G.source(id)))zone='몸쪽';
if(side&&G.source(id)==='run_hit')text='히트앤드런을 읽고 존 밖으로 빼서 추가 진루를 막아요. '+text;
let baseCost=costs[b]??12,cost=baseCost<=0?baseCost:baseCost+(index%3)*2;return{name,cost,zone,base:b,action,text,kind:(side===0?G.SET.GROUPS[G.META[id].family]:({fast:'직구',breaking:'변화구',bait:'유인구',infield:'내야수비',deep:'외야수비',strikeout:'강속구',hold:'견제'})[b]),collectionId:'MD-'+String(G.ALL.indexOf(id)+1).padStart(2,'0'),original:G.C[action].name}}

function matchup(att,def){let a=G.base(att.action),d=G.base(def.action),ai=info(att.id,0),di=info(def.id,1);if(att.basicMain||def.basicMain)return{title:att.basicMain&&def.basicMain?'기본 주력끼리 · 중립':att.basicMain?'공격 기본 주력 · 상성 패배':'수비 기본 주력 · 상성 패배',detail:'기본 주력은 체력 15 회복. 일반 주력에 상성으로 지며 룰렛 성공 확률이 불리해요.'};if(att.fallback||def.fallback)return{title:'조건이 막혀 기본 승부',detail:'주자 조건에 맞는 주력이 없어 기본 타격·직구로 승부합니다. 보조와 체력은 정상 적용돼요.'};if(a==='steal')return{title:'1루까지 전력 질주',detail:'타자가 내야안타를 노립니다.'};if(d==='hold')return{title:'빠른 수비 전환',detail:'단타의 10%를 땅볼로 바꿉니다.'};if(a==='wait')return{title:d==='bait'?'유인구를 끝까지 참았다':'공을 지켜보는 승부',detail:d==='bait'?'존 밖 유인구 × 볼 고르기: 볼넷 확률이 크게 올라갑니다.':'휘두르지 않고 볼넷을 노립니다. 존 안 직구에는 삼진 위험이 있어요.'};if(d==='bait')return{title:'존 밖 유인구에 타격',detail:'노린 코스 밖의 공. 강타에는 헛스윙 위험이 커집니다.'};if(a==='clutch')return{title:'득점권 집중타격',detail:'주자를 불러들이는 타격. 구종과 보조 스타일로 출루 확률이 달라져요.'};if(['bunt','sf'].includes(a))return{title:a==='bunt'?'번트 작전 승부':'희생플라이 승부',detail:'타격 코스 맞히기 대신 주자 상황과 타구 확률로 승부합니다.'};return{title:ai.zone===di.zone?'노린 코스 적중!':'노린 코스가 빗나갔다',detail:ai.zone+' 노림 / '+di.zone+' 투구. '+(ai.zone===di.zone?'기본 안타 확률이 올라갑니다.':'기본 안타 확률이 내려갑니다.')}}
function effectText(e,fraction=50,side=0){let when={always:'항상',baitOrAce:'유인구·강속구 상대',vsInfield:'낮은 직구 상대',productive:'2아웃 전 주자 있을 때',runners:'주자 있을 때',risp:'득점권',taggable:'2아웃 전 3루 주자',zeroOut:'0아웃',twoOut:'2아웃',empty:'주자 없을 때',attackAhead:'공격팀이 앞설 때',attackBehind:'공격팀이 뒤질 때',tie:'동점',patientBatter:side===0?'볼 고르기 작전':'볼 고르기 상대',vsFast:'직구 상대',vsCurve:'변화구 상대',vsBait:'유인구 상대',vsAce:'강속구 상대',bunting:'번트 작전',third:'3루 주자',late:'9회',firstInning:'8회',loaded:'만루',powerBatter:'풀스윙 상대',doubleReady:'2아웃 전 1루 주자',defenseAhead:'수비팀이 앞설 때',defenseBehind:'수비팀이 뒤질 때',contactBatter:'컨택 타자 상대',pushBatter:'밀어치기 상대'}[e.when]||'조건 충족';
if(e.to==='rush')return when+': 안타·2루타 때 기존 주자가 한 루 더 갑니다.';
if(e.to==='advance')return when+': 땅볼·뜬공 아웃에도 주자가 한 루 진루합니다.';
let label=t=>t==='1B'?'단타':G.N[t],destination=e.to==='up'?'한 단계 긴 타구':e.to==='down'?'한 단계 짧은 타구':e.to==='relay'?'단타':e.to==='hold'?'도루 실패':label(e.to);
return (e.to==='SF'?'3루 주자·2아웃 전 / ':'')+when+': '+e.from.map(label).join('·')+' 확률의 '+fraction+'%를 '+destination+' 쪽으로 옮깁니다.';}

function hitTotal(o){return ['1B','2B','HR'].reduce((s,t)=>s+(o[t]||0),0)}
function transfer(o,from,to,fraction){let moved=0;for(let t of from){let n=(o[t]||0)*fraction;o[t]=(o[t]||0)-n;o[to]=(o[to]||0)+n;moved+=n}return moved}
function shift(o,delta){let hits=hitTotal(o),outs=['K','GB','FO'],total=outs.reduce((s,k)=>s+(o[k]||0),0);if(delta>0&&total)for(let k of outs){let n=Math.min(delta,total*.7)*(o[k]||0)/total;o[k]=(o[k]||0)-n;o['1B']=(o['1B']||0)+n}else if(delta<0&&hits)for(let k of ['1B','2B','HR']){let n=Math.min(-delta,hits*.65)*(o[k]||0)/hits;o[k]=(o[k]||0)-n;o.K=(o.K||0)+n}}
function supportContext(action,side,index){if(index<0||G.base(action)==='basic')return '랜덤카드는 체력 +20. 공개된 실제 카드의 코스·효과로 승부해요. 각 종류 경기당 3회.';let a=G.base(action);if(side===0&&a==='wait'){return ['볼 고르기에는 장타 효과가 없어요. 체력만 소모합니다.','기다리기에는 컨택업 효과가 없어요.','휘두르지 않는 작전에는 맞지 않아요. 볼넷 확률이 줄어듭니다.','끝까지 참아 볼넷을 노리고 체력도 회복해요.','공을 지켜보며 체력을 크게 회복해요.','기다리기에는 주루강화 효과가 없어요.','볼 고르기에는 타구 띄우기 효과가 없어요.','기다리기에는 짧게 잡기 효과가 없어요.'][index]}if(side===0&&a==='bunt')return ['번트에 힘을 싣다 실패 위험↑. 번트 장타는 나오지 않아요.','배트에 정확히 대어 번트 성공률↑.','기습 번트로 살아나갈 확률↑.','번트 성공률 소폭↑ · 체력 회복.','체력 회복 대신 번트 실패 위험↑.','번트 후 타자가 전력 질주해 내야안타를 노려요.','번트가 뜨면 실패 위험↑.','배트를 짧게 잡아 번트 성공률↑.'][index];if(side===0&&a==='steal')return STYLES[index][0][2];return STYLES[index][side][2]}
function situation(g){if(g.bases.every(Boolean))return g.outs===2?'2아웃 만루 · 한 번의 출루로 흐름이 바뀝니다':'만루 · 볼넷도 1득점, 땅볼 병살을 조심하세요';if(g.bases[2]&&g.outs<2)return '3루 주자 · 뜬공 태그업으로도 득점을 노릴 수 있어요';if(g.bases[0]&&g.outs<2)return '1루 주자 · 땅볼에는 병살 위험이 있습니다';if(g.outs===2)return '2아웃 · 아웃이면 이 공격은 끝납니다';if(g.inning===9)return '마지막 이닝 · 현재 점수와 체력을 함께 보세요';return g.bases.some(Boolean)?'주자가 나가 있어요 · 진루와 득점을 노릴 차례':'주자 없음 · 먼저 출루를 만들 차례'}
function projectBuckets(raw,g,a){let o={...raw};if(a==='wait'){for(let key of Object.keys(o))if(!['K','BB'].includes(key)){o.K=(o.K||0)+o[key];delete o[key]}}if(a==='bunt'){for(let key of ['2B','HR']){o['1B']=(o['1B']||0)+(o[key]||0);delete o[key]}}if(!g.bases[0]||g.outs>=2){o.GB=(o.GB||0)+(o.DP||0);delete o.DP}if(!g.bases[2]||g.outs>=2){o.FO=(o.FO||0)+(o.SF||0);delete o.SF}if(a==='steal'){for(let key of Object.keys(o))if(!['SB','CS'].includes(key)){o.CS=(o.CS||0)+o[key];delete o[key]}}let entries=Object.entries(o).filter(([k,v])=>v>.00001),total=entries.reduce((s,[k,v])=>s+v,0),buckets=entries.map(([type,v])=>({type,weight:Math.floor(v/total*10000),color:COLORS[type]}));buckets[buckets.length-1].weight+=10000-buckets.reduce((s,x)=>s+x.weight,0);return buckets}
// Each face earns its own edition. A bonus transfers existing outcome weights only.
const careers={
 contact:['안타 제조기','hits','안타',2,6,'1B','단타'],
 push:['밀어치기 장인','hits','안타',2,6,'1B','단타'],
 power:['거포 본능','hr','홈런',1,3,'HR','홈런'],
 wait:['매의 눈','walks','볼넷',1,4,'BB','볼넷'],
 bunt:['번트 장인','sacs','희생번트',1,3,'SAC','희생번트'],
 steal:['대도','steals','도루 성공',1,4,'SB','도루 성공'],
 clutch:['해결사','hits','안타',1,4,'1B','단타'],
 sf:['태그업 달인','flies','희생플라이',1,3,'SF','희생플라이'],
 fast:['돌직구','k','탈삼진',1,4,'K','삼진'],
 strikeout:['닥터 K','k','탈삼진',1,4,'K','삼진'],
 breaking:['완급 조절','k','탈삼진',1,4,'K','삼진'],
 bait:['헛스윙 유도','k','탈삼진',1,4,'K','삼진'],
 infield:['땅볼 유도','ground','땅볼·병살',1,4,'GB','땅볼 아웃'],
 deep:['뜬공 유도','flyOut','뜬공 아웃',1,4,'FO','뜬공 아웃'],
 hold:['빠른 견제','caught','도루 저지',1,2,'CS','도루 저지']
};
function career(id,side,stats={}){
 const base=G.base(side?G.PAIRS[id]:id);
 if(!careers[base])return null;
 const [name,key,goal,rare,signature,target,label]=careers[base];
 const count=stats[key]||0,level=stats.grades?.[side]??(count>=signature?2:count>=rare?1:0);
 return {name,key,goal,rare,signature,target,label,count,level,points:level*2};
}
const situations=['주자 없을 때','동점','만루','주자 있을 때','무사','득점권','열세','8회 이후','2아웃','리드','1점 차','체력 40 이하'];
const training=[['1B','단타'],['HR','홈런'],['K','탈삼진'],['GB','땅볼 유도']];
function training87(stats,i){
 return Math.round(stats[i]*40*Math.min(1,22/Math.max(1,stats.reduce((a,b)=>a+b,0))))/100;
}
function school87(season,episode,club){
 const level=Math.min(10,1+Math.floor((season-1)*(1.06+club%3*.14)));
 const tier=episode===7?4:episode===6?3:episode===5||episode===4?2:club%3;
 const label=['지역 도전자','전통 강호','우승 후보','전국 4강','결승 라이벌'][tier];
 const points=5+level+tier-(episode>=5?Math.min(4,Math.floor((season-1)/2)):0);
 return {level,label,points};
}
function train(hero,buckets,side){
 const hits=[];
 if(!hero)return hits;
 for(const i of [side*2,side*2+1]){
  const [target,label]=training[i],dest=buckets.find(x=>x.type===target&&x.weight>0);
  if(!dest||!hero.stats[i])continue;
  let moved=0;
  const src=buckets.filter(x=>(side?['1B','2B','HR','BB']:['K','GB','FO','DP']).includes(x.type)&&x.weight>1).sort((a,b)=>b.weight-a.weight);
  for(const x of src){const amount=Math.min(x.weight-1,Math.round(training87(hero.stats,i)*100)-moved);x.weight-=amount;dest.weight+=amount;moved+=amount}
  if(moved)hits.push({ours:true,side,name:hero.name,target,trait:label+' 훈련',label,points:moved/100,text:'팀 훈련 · '+label+' +'+moved/100+'%p'});
 }
 return hits;
}
function tactic(id,side,g){
 const i=G.DECK.indexOf(G.source(id));if(i<0)return null;
 const c=career(id,side),base=G.base(side?G.PAIRS[id]:id);
 let n=(i+side*5)%12;
 if(id==='two_strike'&&side)n=8;
 if(G.source(id)==='grand_cannon'&&!side)n=2;
 if(['bunt','sf','steal','hold','clutch'].includes(base)){
  if(n===0||n===8&&['bunt','sf'].includes(base)||n===2&&['steal','bunt','hold'].includes(base))n=3;
 }
 const points=g?.demo&&!g.demo.career?.coinRules?(n===2?18:n===6||n===8?10:7):
  (g?.demo&&side===g.attack?career(id,side,g.demo.career?.[id]).level:0);
 const b=g?.bases||[],p=side?1-(g?.attack||0):(g?.attack||0),d=g?g.score[p]-g.score[1-p]:0;
 const active=points>0&&!!g&&!![!b.some(Boolean),d===0,b.filter(Boolean).length===3,b.some(Boolean),g.outs===0,b[1]||b[2],d<0,g.inning>=8,g.outs===2,d>0,Math.abs(d)===1,g.stamina[p]<=40][n];
 const partner=({power:0,contact:1,push:7,bunt:7,steal:5,sf:6,clutch:2,wait:3,fast:2,strikeout:0,breaking:7,bait:7,infield:6,deep:1,hold:5})[base];
 return {name:info(id,side).name,partner,pair:STYLES[partner][side][0],trait:c.name,target:c.target,label:c.label,active,points,condition:situations[n],text:points?situations[n]+' · '+c.label+' +'+points+'%p':c.label+' · 기본 확률'};
}
function talents(g,att,def,buckets,running=false){
 const hits=[];
 if(!g.demo||g.practice)return hits;
 for(const side of [0,1]){
  const pick=side?def:att,t=tactic(pick.id,side,g);
  if(t&&!running&&['SB','CS'].includes(t.target)){t.target=side?'GB':'1B';t.label=side?'땅볼':'단타'}
  if(!t||pick.wildMain||running!==['SB','CS'].includes(t.target))continue;
  const paired=!pick.wildAssist&&style(pick.help)===t.partner;
  if(!t.active&&!paired)continue;
  const dest=buckets.find(x=>x.type===t.target&&x.weight>0);
  if(!dest)continue;
  const from=buckets.filter(x=>(side?['1B','2B','HR','BB','SB']:['K','GB','FO','DP','CS']).includes(x.type)&&x.weight>0);
  const total=from.reduce((v,x)=>v+x.weight,0),amount=Math.min(((t.active?t.points:0)+(paired?3:0))*100,total-from.length);
  if(amount<=0)continue;
  let left=amount;
  for(const x of from.sort((a,b)=>b.weight-a.weight)){
   const take=Math.min(x.weight-1,left);x.weight-=take;left-=take;
  }
  dest.weight+=amount;
  hits.push({...t,paired,side,ours:side===g.attack,points:amount/100,text:t.name+(paired?' 콤보':'')+' · '+t.label+' +'+amount/100+'%p'});
 }
 return hits;
}
function applyCareer(g,att,def,buckets,running=false){
 const own=g.attack===0?att:def;
 const book=g.demo?.career||g.cardBook;if(!book||g.practice||own.wildMain||own.basicMain)return null;
 const c=career(own.id,g.attack,book[own.id]);
 if(c&&!running&&['SB','CS'].includes(c.target)){c.target=g.attack?'GB':'1B';c.label=g.attack?'땅볼':'단타'}
 if(!c?.points||running!==['SB','CS'].includes(c.target))return null;
 const dest=buckets.find(x=>x.type===c.target&&x.weight>0);
 if(!dest)return null;
 const sources=g.attack===0?['GB','FO','K','DP','CS']:['1B','2B','HR','BB','SB'];
 let moved=0;
 for(const t of sources){
  const from=buckets.find(x=>x.type===t);
  if(!from)continue;
  const n=Math.min(c.points*100-moved,from.weight);
  from.weight-=n;dest.weight+=n;moved+=n;
  if(moved===c.points*100)break;
 }
 return moved?{name:c.name,label:c.label,points:moved/100,level:c.level,text:c.name+' · '+c.label+' +'+(moved/100)+'%p'}:null;
}
function sequence(g,id,player=0){
 const face=g.attack^player;
 if(!g.demo||!G.META[id])return '';
 const prev=g.history?.[0];
 if(!prev||prev.rest||prev.attack!==g.attack||prev.inning!==g.inning||!prev.picks?.[player]||prev.picks[player].wildMain)return '';
 const a=G.base(prev.picks[player].action),b=G.base(face?G.PAIRS[id]:id);
 if(!face){
  if(['contact','push','wait'].includes(a)&&g.bases.some(Boolean)&&['power','clutch','sf'].includes(b))return '출루 후 한 방';
  if(['contact','push','wait'].includes(a)&&g.bases.some(Boolean)&&['steal','bunt'].includes(b))return '기동 야구';
  if(['steal','bunt'].includes(a)&&g.bases.some(Boolean)&&['contact','push','clutch','power'].includes(b))return '작전 후 적시타';
  if(a==='power'&&['contact','wait','push'].includes(b))return '짧게 끊어 치기';
 }else{
  if(['fast','strikeout'].includes(a)&&['bait','breaking','infield'].includes(b))return '완급 조절';
  if(['bait','breaking','hold'].includes(a)&&['fast','strikeout'].includes(b))return '허를 찌르는 직구';
  if(['infield','deep'].includes(a)&&['strikeout','bait','breaking'].includes(b))return '맞혀 잡고 삼진';
 }
 return '';
}
function planFor(g,id,player=0){
 const face=g.attack^player;
 if(!g.demo?.saturday||g.suddenDeath||!G.META[id])return null;
 const a=G.base(face?G.PAIRS[id]:id),[first,second,third]=g.bases,live=g.outs<2;
 if(face){
  if(first&&live&&a==='infield')return ['병살 유도','DP',10];
  if(third&&live&&['strikeout','fast'].includes(a))return ['태그업 차단','K',8];
  if(g.outs===2&&['bait','breaking'].includes(a))return ['결정구','K',7];
  if(!first&&!second&&!third&&a==='deep')return ['장타 경계','FO',6];
 }else{
  if(third&&live&&a==='sf')return ['태그업','SF',12];
  if(first&&!second&&live&&a==='push')return ['병살 회피','1B',8];
  if(!g.outs&&(first||second)&&!third&&a==='bunt')return ['진루 번트','SAC',12];
  if((second||third)&&['contact','clutch'].includes(a))return ['적시타','1B',8];
  if((first||second)&&g.outs===2&&a==='power')return ['주자 일소','2B',8];
  if(!first&&!second&&!third&&a==='contact')return ['출루 우선','1B',6];
 }
 return null;
}
function playPlan(g,pick,buckets,player=0){
 const face=g.attack^player;
 const plan=!pick.wildMain&&planFor(g,pick.id,player);
 if(!plan)return;
 const [trait,target,max]=plan,to=buckets.find(x=>x.type===target&&x.weight);
 if(!to)return;
 const from=buckets.filter(x=>(face?['1B','2B','HR','BB','SF','SAC']:['K','GB','FO','DP']).includes(x.type)&&x.weight>1).sort((a,b)=>b.weight-a.weight);
 let moved=0;
 for(const x of from){const n=Math.min(x.weight-1,max*100-moved);x.weight-=n;to.weight+=n;moved+=n;}
 if(moved)return {ours:!player,side:face,trait,target,points:moved/100,text:(player?'상대 ':'')+trait+' · '+G.N[target]+' +'+moved/100+'%p'};
}
function linkPlay(g,own,buckets,player=0){
 if(!g.demo||own.wildMain)return null;
 const face=g.attack^player,mate=tactic(own.id,face,g),combo=!own.wildAssist&&style(own.help)===mate.partner;
 const chain=sequence(g,own.id,player);
 if(!chain)return null;
 const good=['1B','2B','HR','BB','SF','SAC'];
 const to=buckets.filter(x=>x.weight&&good.includes(x.type)!==!!face);
 const from=buckets.filter(x=>x.weight>1&&good.includes(x.type)===!!face);
 if(!to.length||!from.length)return null;
 const amount=Math.min(g.demo.saturday?(combo?1500:800):combo?700:400,from.reduce((v,x)=>v+x.weight-1,0));
 const target=to.find(x=>x.type===mate.target)||to.reduce((a,b)=>a.weight>=b.weight?a:b);
 let left=amount;
 for(const x of from.sort((a,b)=>b.weight-a.weight)){
  const n=Math.min(left,x.weight-1);x.weight-=n;left-=n;
 }
 target.weight+=amount;
 return {name:mate.name,ours:!player,side:face,trait:chain,target:target.type,points:amount/100,text:(player?'상대 ':'')+chain+' · '+G.N[target.type]+' +'+amount/100+'%p'};
}
const systems={
 mix:['균형','기본 구성 그대로',[]],
 line:['연결','컨택·밀어치기 시 단타 +3%p',['contact','push']],
 slug:['장타','강타·집중타격 시 단타를 장타로 최대 6%p 전환',['power','clutch']],
 run:['기동','도루 +5%p · 전력 질주 시 단타 +3%p',['steal','bunt']],
 arm:['투수','직구·강속구·변화구 시 삼진 +3%p',['fast','strikeout','breaking']]
};
function counterStyle(face,foe,styleId){
 const choices=face?{wait:[2,3],power:[0,6],contact:[1,7],push:[0,1],steal:[1,5],clutch:[0,7],bunt:[1,7],sf:[0,6]}:
 {fast:[0,1],strikeout:[1,7],breaking:[1,2],bait:[3,7],deep:[1,5],hold:[0,2],infield:[5,6]};
 return !!choices[G.base(foe)]?.includes(styleId);
}
// Source card | batting approach | pitching/fielding plan | attack +/− | defense +/−
// EX follows its printed card. The same vocabulary is used for scouting, signs and resolution.
const profiles84={};
for(const line of `
contact 컨택 직구 직구 슬라이더 선구 장타
wait 선구 유인구 유인구 직구 장타 선구
power 장타 강속구 직구 포크 커트 직구공략
push 밀어치기 슬라이더 슬라이더 몸쪽 컨택 밀어치기
bunt 번트 전진수비 후진수비 전진수비 번트 적시타
steal 주루 퀵모션 후진수비 퀵모션 주루 강공
clutch 적시타 후진수비 전진수비 포크 장타 컨택
sf 띄우기 커브 높은공 낮은공 초구공략 변화구공략
first_pitch 초구공략 직구 직구 유인구 선구 초구공략
cut_foul 커트 커터 강속구 완급조절 밀어치기 커트
two_strike 커트 강속구 슬라이더 높은공 컨택 직구공략
leadoff 컨택 직구 커터 체인지업 끈질긴승부 당겨치기
relaxed 컨택 후진수비 정면승부 병살유도 띄우기 진루타
comeback 컨택 체인지업 체인지업 강속구 초구승부 역방향
balance 컨택 시프트 커브 몸쪽 당겨치기 태그업
count_work 선구 몸쪽 피치아웃 제구승부 밀어치기 당겨치기
eye_level 선구 높은공 높은공 커브 띄우기 연결타
calm_risp 선구 커브 포크 정면승부 초구공략 끈질긴승부
late_eye 선구 유인구 유인구 강속구 추격타 선구
first_wait 선구 직구 체인지업 직구 기습번트 초구공략
twoout_wait 선구 몸쪽 바깥쪽 퀵모션 낮은타구 초구승부
tie_wait 선구 슬라이더 주자경계 제구승부 당겨치기 변화구공략
fast_hunter 직구공략 몸쪽 직구 체인지업 주자스타트 강공
curve_hunter 변화구공략 포크 커브 직구 득점권공략 연결타
first_cannon 당겨치기 높은공 몸쪽 장타경계 연결타 추격타
late_cannon 장타 후진수비 번트경계 후진수비 적시타 번트
rally_cannon 장타 강속구 뜬공유도 시프트 변화구공략 직구공략
last_cannon 변화구공략 유인구 뜬공유도 바깥쪽 강공 끈질긴승부
grand_cannon 당겨치기 병살수비 몸쪽 시프트 히트앤런 득점권공략
outside 밀어치기 슬라이더 바깥쪽 뜬공유도 직구공략 밀어치기
inside_out 밀어치기 몸쪽 몸쪽 커터 장타 적시타
gap_drive 밀어치기 후진수비 전진수비 후진수비 적시타 기습번트
shift_break 밀어치기 시프트 시프트 장타경계 진루타 태그업
reverse 밀어치기 커터 병살유도 정면승부 밀어치기 컨택
line_drive 밀어치기 후진수비 낮은공 뜬공유도 띄우기 낮은타구
late_oppo 밀어치기 체인지업 낮은공 높은공 초구공략 역방향
drag_bunt 번트 전진수비 병살수비 홈승부 번트 득점권공략
safe_bunt 번트 병살수비 장타경계 번트경계 주루 번트
advance_plan 번트 커브 커브 피치아웃 초구승부 번트
bunt_feint 번트 퀵모션 전진수비 피치아웃 주루 적시타
bunt_rally 번트 전진수비 시프트 퀵모션 히트앤런 장타
bunt_pressure 번트 병살수비 병살수비 전진수비 기습번트 역방향
jump_start 주루 퀵모션 완급조절 주자경계 주자스타트 추격타
read_pitcher 주루 직구 체인지업 주자경계 주루 직구공략
slide 주루 퀵모션 포크 번트경계 진루타 초구승부
run_hit 히트앤런 피치아웃 병살수비 피치아웃 히트앤런 변화구공략
lead_step 히트앤런 퀵모션 제구승부 완급조절 히트앤런 강공
late_run 주루 퀵모션 후진수비 주자경계 주자스타트 초구공략
rbi_line 적시타 후진수비 홈승부 유인구 태그업 낮은타구
third_focus 적시타 전진수비 홈승부 포크 번트 컨택
twoout_rbi 적시타 강속구 강속구 슬라이더 커트 추격타
chase_rbi 적시타 후진수비 병살유도 후진수비 태그업 주루
tie_rbi 적시타 시프트 시프트 제구승부 적시타 밀어치기
last_rbi 적시타 강속구 정면승부 높은공 선구 적시타
tag_up 띄우기 후진수비 번트경계 홈승부 띄우기 히트앤런
sac_safety 띄우기 체인지업 뜬공유도 낮은공 직구공략 띄우기
sky_gap 띄우기 후진수비 전진수비 병살유도 득점권공략 진루타
third_home 띄우기 전진수비 높은공 슬라이더 낮은타구 띄우기
late_tag 띄우기 후진수비 강속구 커브 강공 주루
sac_pressure 띄우기 커브 번트경계 유인구 초구승부 변화구공략
ex_leadoff 컨택 직구 장타경계 완급조절 연결타 강공
ex_relaxed 컨택 후진수비 제구승부 체인지업 추격타 기습번트
ex_comeback 컨택 체인지업 바깥쪽 몸쪽 당겨치기 끈질긴승부
ex_balance 컨택 시프트 장타경계 병살유도 기습번트 득점권공략
ex_eye_level 선구 높은공 완급조절 정면승부 추격타 커트
ex_calm_risp 선구 커브 피치아웃 강속구 강공 역방향
ex_late_eye 선구 유인구 낮은공 퀵모션 득점권공략 커트
ex_first_wait 선구 직구 주자경계 정면승부 끈질긴승부 장타
ex_twoout_wait 선구 몸쪽 완급조절 제구승부 변화구공략 선구
ex_tie_wait 선구 슬라이더 유인구 몸쪽 직구공략 끈질긴승부
ex_late_cannon 장타 후진수비 정면승부 바깥쪽 태그업 진루타
ex_rally_cannon 장타 강속구 번트경계 장타경계 연결타 초구승부
ex_last_cannon 변화구공략 유인구 높은공 시프트 추격타 연결타
ex_grand_cannon 당겨치기 병살수비 강속구 낮은공 낮은타구 태그업
ex_gap_drive 밀어치기 후진수비 슬라이더 뜬공유도 장타 낮은타구
ex_shift_break 밀어치기 시프트 병살유도 뜬공유도 기습번트 밀어치기
ex_reverse 밀어치기 커터 바깥쪽 후진수비 당겨치기 역방향
ex_line_drive 밀어치기 후진수비 슬라이더 장타경계 태그업 기습번트
ex_late_oppo 밀어치기 체인지업 시프트 강속구 강공 컨택
ex_drag_bunt 번트 전진수비 커브 전진수비 진루타 장타
ex_safe_bunt 번트 병살수비 병살유도 홈승부 진루타 득점권공략
ex_advance_plan 번트 커브 병살수비 퀵모션 초구공략 선구
ex_bunt_feint 번트 퀵모션 후진수비 번트경계 주자스타트 선구
ex_bunt_rally 번트 전진수비 장타경계 홈승부 번트 태그업
ex_bunt_pressure 번트 병살수비 시프트 피치아웃 낮은타구 장타
ex_read_pitcher 주루 직구 포크 전진수비 연결타 당겨치기
ex_slide 주루 퀵모션 병살수비 주자경계 히트앤런 추격타
ex_run_hit 히트앤런 피치아웃 바깥쪽 높은공 초구승부 끈질긴승부
ex_lead_step 히트앤런 퀵모션 정면승부 유인구 주루 초구승부
ex_late_run 주루 퀵모션 체인지업 번트경계 기습번트 적시타
ex_rbi_line 적시타 후진수비 병살유도 포크 득점권공략 주루
ex_third_focus 적시타 전진수비 전진수비 완급조절 당겨치기 밀어치기
ex_twoout_rbi 적시타 강속구 홈승부 제구승부 컨택 강공
ex_chase_rbi 적시타 후진수비 홈승부 슬라이더 띄우기 번트
ex_tie_rbi 적시타 시프트 홈승부 완급조절 낮은타구 역방향
ex_last_rbi 적시타 강속구 번트경계 포크 커트 초구승부
ex_tag_up 띄우기 후진수비 뜬공유도 커브 적시타 진루타
ex_sac_safety 띄우기 체인지업 몸쪽 커브 당겨치기 컨택
ex_sky_gap 띄우기 후진수비 직구 낮은공 태그업 연결타
ex_third_home 띄우기 전진수비 뜬공유도 체인지업 히트앤런 태그업
ex_late_tag 띄우기 후진수비 높은공 병살유도 추격타 낮은타구
ex_sac_pressure 띄우기 커브 몸쪽 낮은공 직구공략 역방향
`.trim().split('\n')){
 const [id,bat,arm,w,l,u,v]=line.split(' ');
 profiles84[id]=[{kind:bat,strong:w,weak:l},{kind:arm,strong:u,weak:v}];
}
function profile(id,face){return (profiles84[id]||profiles84[G.source(id)])?.[face]}
const extra86=[{},{}];
for(const [face,groups] of [
 {연결타:'contact leadoff relaxed balance rally_cannon bunt_rally',진루타:'push outside advance_plan bunt late_oppo run_hit',초구승부:'first_pitch first_cannon first_wait lead_step',끈질긴승부:'two_strike cut_foul count_work twoout_wait late_eye',기습번트:'drag_bunt safe_bunt bunt_feint bunt_rally',강공:'power first_cannon last_cannon grand_cannon fast_hunter',역방향:'reverse inside_out late_oppo shift_break gap_drive',태그업:'sf tag_up late_tag third_home',주자스타트:'jump_start read_pitcher lead_step run_hit slide',득점권공략:'calm_risp third_focus rbi_line chase_rbi sac_pressure',추격타:'comeback late_cannon last_rbi chase_rbi late_run',낮은타구:'line_drive tie_rbi rbi_line contact safe_bunt'},
 {정면승부:'contact power first_pitch two_strike rally_cannon twoout_rbi',완급조절:'comeback late_oppo calm_risp advance_plan jump_start sac_safety',제구승부:'leadoff first_wait count_work eye_level outside tie_wait',바깥쪽:'push reverse tie_wait late_oppo tie_rbi',낮은공:'curve_hunter last_cannon late_eye third_focus',병살유도:'grand_cannon safe_bunt bunt_pressure balance tie_rbi',홈승부:'third_home third_focus bunt_feint sac_pressure tag_up',번트경계:'bunt drag_bunt bunt_rally safe_bunt slide',장타경계:'late_cannon gap_drive chase_rbi sky_gap late_tag',주자경계:'steal lead_step read_pitcher run_hit late_run',뜬공유도:'first_cannon eye_level last_rbi two_strike line_drive',몸쪽:'power last_rbi'}
].entries())for(const [t,ids] of Object.entries(groups))for(const id of ids.split(' '))(extra86[face][id]??=[]).push(t);
function traits84(id,face){return [...new Set([...core86(id,face),...extra86[face][G.source(id)]||[]])]}
function core86(id,face){
 const p=profile(id,face);
 if(!p)return [];
 const b=G.base(face?G.PAIRS[id]:id);
 const source=G.source(id);
 if(face&&source==='fast_hunter')return ['몸쪽','강속구'];
 if(face&&source==='outside')return ['슬라이더','바깥쪽'];
 if(face&&['bunt','clutch','sac_safety'].includes(source))return [p.kind,'낮은공'];
 const group=face?({fast:'직구',strikeout:'강속구',bait:'유인구',deep:'후진수비',hold:'퀵모션'}[b]):({power:'장타',push:'밀어치기',contact:'컨택',wait:'선구',clutch:'적시타',steal:'주루',bunt:'번트',sf:'띄우기'}[b]);
 return group&&group!==p.kind?[p.kind,group]:[p.kind];
}
// EX changes the outcome mix only when the matching play is available.
function special86(id,face,g){
 if(!profiles84[id]||id===G.source(id))return null;
 const src=G.source(id),base=G.base(face?G.PAIRS[id]:id);
 const [first,second,third]=g?.bases||[],live=g?.outs<2;
 const late=g?.inning===9,risp=second||third,on=first||risp;
 const [when,ok,target]=face?({
   deep:['주자 있을 때',on,'FO'],hold:['1루 주자',first,'GB'],
   infield:['1루 주자 · 2아웃 전',first&&live,'DP'],
   strikeout:['2아웃',g?.outs===2,'K'],fast:['주자 없을 때',!on,'K'],
   bait:['득점권',risp,'K'],breaking:['9회',late,'GB']
 }[base]):({
   contact:src==='leadoff'?['주자 없을 때',!on,'1B']:src==='lead_step'?['1루 주자',first,'1B']:['9회',late,'1B'],
   wait:src==='twoout_wait'?['2아웃',g?.outs===2,'BB']:src==='calm_risp'?['득점권',risp,'BB']:['주자 없을 때',!on,'BB'],
   power:src==='grand_cannon'?['득점권',risp,'HR']:['9회',late,'2B'],
   push:['주자 있을 때',on,'1B'],steal:['주자 없을 때',!on,'1B'],
   clutch:src==='twoout_rbi'?['2아웃',g?.outs===2,'1B']:['득점권',risp,'2B'],
   sf:['3루 주자 · 2아웃 전',third&&live,'SF'],
   bunt:['주자 있을 때 · 2아웃 전',on&&live,['drag_bunt','safe_bunt','bunt_feint'].includes(src)?'1B':'SAC']
 }[base]);
 return {when,active:!!(g&&ok&&!g.practice&&!g.suddenDeath),target,name:G.N[target],points:5};
}
function read84(g,own,other){
 if(g.rules!==20||g.practice||own.basicMain||other.basicMain||own.fallback||other.fallback)return null;
 const face=g.attack,p=profile(own.id,face),tags=traits84(other.id,1-face),foe=tags.find(k=>k===p?.strong||k===p?.weak)||tags[0];
 if(!p||!foe)return null;
 const result=p.strong===foe?1:p.weak===foe?-1:0;
 const runners=g.bases.some(Boolean),close=Math.abs(g.score[0]-g.score[1])<=1;
 const live=g.outs<2,kind=p.kind;
 const spot=face?(kind==='병살수비'&&live&&g.bases[0]?'병살 기회':kind==='전진수비'&&live&&g.bases[2]?'홈 승부':kind==='퀵모션'&&runners?'주자 경계':kind==='후진수비'&&g.inning===9&&g.score[0]>g.score[1]?'리드 수비':''):
 (kind==='커트'&&g.outs===2?'2아웃 버티기':kind==='적시타'&&(g.bases[1]||g.bases[2])?'득점권':kind==='히트앤런'&&live&&g.bases[0]&&!g.bases[1]?'주자 스타트':kind==='번트'&&live&&close&&runners?'한 점 승부':kind==='장타'&&g.inning===9&&g.score[0]<g.score[1]?'추격 기회':'');
 return {...p,foe,result,spot};
}
const labels82={fast:'직구',breaking:'변화구',bait:'유인구',strikeout:'강속구',infield:'내야 수비',deep:'외야 수비',hold:'퀵 투구',power:'강타',contact:'노려치기',push:'밀어치기',clutch:'적시타',wait:'기다리기',sf:'희생플라이',bunt:'번트',steal:'전력 질주'};
const edge82={
 contact:['fast','breaking'],power:['fast','bait'],push:['infield','strikeout'],wait:['bait','fast'],clutch:['fast','bait'],bunt:['deep','infield'],sf:['fast','deep'],steal:['deep','hold'],
 fast:['wait','power'],breaking:['contact','push'],bait:['power','wait'],strikeout:['clutch','wait'],infield:['bunt','push'],deep:['sf','contact'],hold:['steal','power']
};
function edge(action){const [win,lose]=edge82[G.base(action)]||[];return win?{win,lose,strong:labels82[win],weak:labels82[lose]}:null}
function lateEffects(g,att,def,buckets,stars,remainingA,remainingD,mark){
 const face=g.attack,own=face?def:att,other=face?att:def;
 const us=G.base(own.action),them=G.base(other.action),system=g.demo?.system;
 const good=['1B','2B','HR','BB','SF','SAC'],bad=['K','GB','FO','DP'];
 function move(label,points,to,from,ours=true){
  const dest=to.map(t=>buckets.find(b=>b.type===t&&b.weight>0)).find(Boolean);
  if(!dest)return 0;
  // Leave room for the manager's call and an uncertain finish.
  if(ours&&from.length>=4)points=Math.min(points,Math.max(0,buckets.filter(b=>from.includes(b.type)).reduce((s,b)=>s+b.weight,0)-1100)/100);
  let n=0;
  for(const b of buckets.filter(b=>from.includes(b.type)&&b.weight>1).sort((a,b)=>b.weight-a.weight)){
   const part=Math.min(b.weight-1,Math.round(points*100)-n);b.weight-=part;n+=part;
   if(n===points*100)break;
  }
  if(n){dest.weight+=n;stars.unshift({ours,trait:label,target:dest.type,points:n/100,text:label+' · '+G.N[dest.type]+' +'+n/100+'%p'})}
  return n/100;
 }
 if(g.practice||g.rules!==20)return {};
 const gain=(label,points)=>move(label,points,face?bad:good,face?good:bad);
 if(!g.suddenDeath&&g.inning===9){
  if(remainingA>=50&&remainingD<50)move((face?'상대 ':'')+'9회 여력',3,good,bad,!face);
  if(remainingD>=50&&remainingA<50)move((face?'':'상대 ')+'9회 여력',3,bad,good,!!face);
 }
 if(g.demo?.saturday&&!g.suddenDeath){
  const last=g.history?.find(e=>!e.rest&&e.attack===face)?.picks?.[0];
  const repeat=last&&!last.wildMain&&!own.wildMain&&G.base(last.action)===us&&profile(last.id,face)?.strong===profile(own.id,face)?.strong;
  const school=school87(g.demo.season||1,g.demo.episode,g.clubs[1]);
  const pressure=school.points+(g.inning===9?4:0)+(repeat?5:0);
  move(repeat?'상대의 반복 작전 공략':g.inning===9?'상대 9회 집중력':school.label+' Lv.'+school.level,pressure,face?good:bad,face?bad:good,false);
 }
 mark?.('pressure');
 const duel84=read84(g,own,other);
 if(duel84){
  const {result,foe,spot,kind}=duel84;
  const pair=!own.wildAssist&&style(own.help)===tactic(own.id,face).partner;
  const targets=face?({병살수비:['DP','GB'],전진수비:['GB'],후진수비:['FO'],시프트:['GB'],퀵모션:['GB']}[kind]||['K']):
    ({power:['2B','HR'],wait:['BB'],bunt:['SAC'],sf:['SF']}[us]||['1B']);
  duel84.paired=pair;
  const positive=face?bad:good,negative=face?good:bad;
  const before=buckets.filter(b=>positive.includes(b.type)).reduce((n,b)=>n+b.weight,0);
  if(result>0){
   const precise=face&&g.bases[0]&&g.outs<2&&['병살수비','시프트','전진수비'].includes(kind)?['DP']:!face&&['contact','push','clutch'].includes(us)&&kind!=='히트앤런'?['2B']:[];
   move(foe+' 간파',pair?30:21,[...precise,...targets,...positive],negative);
  }
  if(result<0)move(foe+'에 차단',12,negative,positive,false);
  if(spot&&result>=0)move(spot,4,[...targets,...positive],negative);
  const skill=special86(own.id,face,g);
  if(skill?.active&&result>=0&&!own.wildMain){
   const points=move('EX '+skill.when,skill.points,[skill.target],negative);
   if(points){duel84.exPoints=points;duel84.exName=skill.name;duel84.spot||='EX '+skill.name}
  }
  duel84.before=before/100;
  duel84.after=buckets.filter(b=>positive.includes(b.type)).reduce((n,b)=>n+b.weight,0)/100;
  duel84.delta=+((duel84.after-duel84.before).toFixed(2));
 }
 mark?.('edge');
 if(g.momentum83&&g.momentum83.turn===g.turn&&!g.suddenDeath){
  gain('팀 사기',g.momentum83.points);
 }
 if(own.wildMain)return {signFit:0,trap:0,...(duel84&&(duel84.result||duel84.spot)?{duel84}:{})};
 if(!g.suddenDeath){
  if(!face&&system==='line'&&['contact','push'].includes(us))move('연결 야구',3,['1B'],bad);
  if(!face&&system==='slug'&&['power','clutch'].includes(us))move('장타 야구',6,['2B','HR'],['1B']);
  if(!face&&system==='run'&&us==='steal')move('기동 야구',3,['1B'],bad);
  if(face&&system==='arm'&&systems.arm[2].includes(us))move('투수 야구',3,['K'],good);
 }
 const signFit=g.signal&&!own.wildAssist&&counterStyle(face,other.action,style(own.help))?gain('맞춤 사인',8):0;
 const set=g.counterTargets||[];
 const trap=!g.timeout&&!g.suddenDeath&&!other.wildMain&&set.includes(them)&&
  (face?(them==='wait'&&us==='fast'||them==='power'&&us==='bait'||['contact','push'].includes(them)&&us==='breaking'):
  (them==='bait'&&us==='wait'||['fast','strikeout'].includes(them)&&us==='power'||them==='breaking'&&us==='push'||them==='infield'&&us==='push'))?gain('역작전',5):0;
 return {signFit,trap,...(duel84&&(duel84.result||duel84.spot)?{duel84}:{})};
}
// Only public information is used by the bench. Calls apply symmetrically.
function fieldCall(g,action,face,s){
 if(g.rules!==20||g.practice||g.suddenDeath)return null;
 const a=G.base(action),[one,two,three]=g.bases,live=g.outs<2;
 const pick=(name,hint)=>({name,hint});
 if(!face){
  if(live&&three&&a==='bunt')return pick('스퀴즈','3루 주자 홈 쇄도 · 유인구와 전진 수비 주의');
  if(live&&one&&!two&&!three&&['contact','push'].includes(a)&&s===5)return pick('히트앤드런','단타에 1→3루 · 유인구에 병살 위험');
  if(live&&two&&!three&&a==='push'&&s===7)return pick('우측 진루타','땅볼에 한 루 전진 · 병살은 제외');
  if(live&&three&&a==='sf'&&s===6)return pick('외야 깊숙이','태그업 노리기 · 낮은 공에 약함');
  if(a==='power'&&s===0){
   const p=profile(action,0);
   return pick(p.strong+' 노려 장타',p.strong+'에 홈런 비중 ↑ · '+p.weak+'에 삼진 위험');
  }
  if(a==='wait'&&s===3)return pick('끝까지 보기',profile(action,0).strong+'에 볼넷 ↑ · '+profile(action,0).weak+' 주의');
  if(a==='push'&&s===1)return pick('빈틈 공략',profile(action,0).strong+'에 단타 ↑ · '+profile(action,0).weak+' 주의');
 }else{
  if(live&&three&&a==='infield')return pick('전진 수비','스퀴즈 차단 · 밀어치기에 취약');
  if(live&&one&&a==='infield')return pick('병살 유도','땅볼 유도 · 주자가 먼저 뛰면 불리');
  if(live&&one&&!two&&!three&&(a==='hold'||s===5))return pick('주자 묶기','히트앤드런 추가 진루 차단');
  if(live&&three&&(a==='deep'||s===6))return pick('낮게 승부','희생플라이 억제 · 짧은 안타 주의');
  if(a==='deep')return pick('장타 경계','장타를 단타로 · 짧은 안타 주의');
  if(a==='bait')return pick('헛스윙 유도','강타에 유리 · 기다리면 볼넷 위험');
  if(a==='fast'&&s===3)return pick('스트라이크 승부','볼넷 억제 · 강타 주의');
 }
 return null;
}
function fieldDuel(g,att,def,o){
 if(g.rules!==20||g.suddenDeath||g.practice)return null;
 const a=G.base(att.action),d=G.base(def.action),s=style(att.help),ds=style(def.help);
 const [one,two,three]=g.bases,live=g.outs<2,low=d==='deep'||ds===6;
 const shift=(from,to,rate)=>transfer(o,from,to,rate);
 const report=(name,detail,flags={})=>({name,detail,...flags});
 if(a==='bunt'&&live){
  const squeeze=!!three;
  const read=d==='infield'||d==='bait'||ds===5&&squeeze;
  if(read)shift(['SAC'],d==='bait'?'K':'GB',squeeze?.48:.31);
  else if(squeeze)shift(['SAC'],'GB',.16);
  else if(d==='deep')shift(['GB'],'SAC',.28);
  return report(squeeze?'스퀴즈':'보내기 번트',read?(d==='bait'?'유인구에 번트 삼진 위험 ↑':'번트를 읽은 수비 · 땅볼 위험 ↑'):squeeze?'성공하면 3루 주자가 홈으로':'타자 아웃과 주자 진루를 교환',{squeeze});
 }
 if(live&&one&&!two&&!three&&['contact','push'].includes(a)&&s===5){
  const cut=d==='hold'||ds===5||G.source(def.id)==='run_hit',miss=d==='bait'||d==='strikeout';
  if(cut||miss)shift(['K'],'DP',cut?.38:.32);
  else shift(['DP'],'GB',.8);
  return report('히트앤드런',cut?'주자 견제 · 추가 진루 차단, 병살 ↑':miss?'헛스윙 땐 병살 위험 · 단타면 3루':'병살 위험 ↓ · 단타면 1루에서 3루로',{hitRun:true,go:!cut});
 }
 if(live&&two&&!three&&a==='push'&&s===7)
  return report('우측 진루타','땅볼 아웃에도 주자가 한 루 전진',{ground:true});
 if(live&&three&&a==='sf'){
  if(low||d==='bait'){shift(['SF'],d==='bait'?'K':'GB',.37);return report('태그업 차단','낮은 공으로 외야 뜬공 억제')}
  if(s===6){shift(['FO'],'SF',.36);return report('외야 깊숙이','뜬공 일부를 희생플라이로 전환')}
 }
 if(a==='power'&&s===0){
  const p=profile(att.id,0),tags=traits84(def.id,1);
  if(tags.includes(p.strong)){shift(['1B','2B'],'HR',.23);return report(p.strong+' 공략',p.strong+'을 노려 홈런 비중 ↑')}
  if(tags.includes(p.weak)||d==='bait'){shift(['HR','2B'],'K',d==='bait'?.31:.17);return report('타이밍 뺏기','큰 스윙을 유도해 장타 억제')}
 }
 if(a==='push'&&d==='infield'){
  shift(['GB'],'1B',s===1?.38:.23);return report('내야 뒤 빈틈','낮은 직구를 밀어쳐 단타 ↑');
 }
 if(d==='deep'&&['power','contact','clutch','push'].includes(a)){
  shift(['2B'],'1B',.32);shift(['FO'],'1B',.16);
  return report('장타 경계','2루타 억제 · 외야 앞 단타 ↑');
 }
 if(a==='wait')return report('볼 고르기',d==='bait'?'유인구를 참아 볼넷 ↑':['fast','strikeout','infield'].includes(d)?'존 안 승부에 삼진 위험 ↑':'볼넷과 삼진 승부');
 return null;
}
function distribution(g,att,def,{trace=false,boost=false}={}){let ai=info(att.id,0),di=info(def.id,1),a=G.base(att.action)==='steal'?'contact':G.base(att.action),d=G.base(def.action),notes=[],o={K:24,GB:21,FO:13,'1B':23,'2B':10,HR:5,BB:4},rush=false,advance=false;
if(a==='power')o={K:29,GB:17,FO:14,'1B':12,'2B':12,HR:13,BB:3};if(a==='wait')o={K:76,BB:24};if(a==='clutch')o={K:21,GB:20,FO:14,'1B':26,'2B':10,HR:5,BB:4};
if(a==='steal')o={SB:d==='hold'?37:70,CS:d==='hold'?63:30};else if(a==='bunt')o={SAC:57,'1B':13,K:15,GB:15};else if(a==='sf')o={SF:38,FO:22,K:17,'1B':15,'2B':6,HR:2};
let stages=[];function capture(key,label){if(trace)stages.push({key,label,buckets:projectBuckets(o,g,a)})}capture('base','타격 기본 확률');
let baseHit=hitTotal(o),baseWalk=o.BB||0,read=matchup(att,def);read.detail+=' · '+situation(g);
if(!['steal','bunt','sf'].includes(a)){if(G.base(att.action)!=='steal'&&!att.fallback&&!def.fallback&&!att.basicMain&&!def.basicMain&&!['wait','clutch'].includes(a)&&d!=='hold'){let match=ai.zone===di.zone,delta=g.rules===20&&!g.practice?(match?11:-5):(match?18:-9);shift(o,delta);notes.push(read.title+': 안타 '+(delta>0?'+':'')+delta+'%p')}let pitch=0;if(d==='fast'&&['power','contact'].includes(a))pitch=4;if(d==='bait'&&['power','clutch'].includes(a))pitch=-9;if(d==='breaking'&&a==='contact')pitch=-6;if(d==='strikeout')pitch=-8;if(g.rules===20&&!g.practice)pitch=Math.round(pitch*.45);if(pitch){shift(o,pitch);notes.push(di.name+': 안타 '+(pitch>0?'+':'')+pitch+'%p')}
if(a==='wait'){if(d==='bait'){let moved=transfer(o,['K','GB','FO'],'BB',.65);notes.push('유인구를 참음: 볼넷 +'+moved.toFixed(1)+'%p')}else if(['fast','strikeout','infield'].includes(d)){let moved=transfer(o,['BB'],'K',.35);notes.push('존 안 승부를 지켜봄: 볼넷 −'+moved.toFixed(1)+'%p')}}}
function apply(id,side,primary){let action=side===0?att.action:def.action,key=primary?G.C[action].effect:G.LINKS[id][side];if(!key)return;let e=G.SET.E[key],label=primary?info(id,side).name+' 고유':info(id,side,'assist').name;let condition=e.when==='vsFast'?['fast','infield','strikeout'].includes(d):e.when==='vsCurve'?['breaking','deep'].includes(d):G.condition(g,e.when,att.action,def.action);if(!condition||(e.to==='SF'&&G.legalAction(g,'sf'))){notes.push(label+': 조건 미충족');return}let fraction=primary?.28:.5,moved=0;if(e.to==='rush'){rush=true;notes.push(label+': 안타 때 추가 진루');return}if(e.to==='advance'){advance=true;notes.push(label+': 아웃 타구 진루');return}for(let t of e.from){let to=e.to==='up'?(t==='1B'?'2B':'HR'):e.to==='down'?(t==='HR'?'2B':'1B'):e.to==='hold'?'CS':e.to==='relay'?(t==='SB'?'CS':'1B'):e.to;if(to===t)continue;let n=transfer(o,[t],to,fraction);moved+=n}notes.push(label+': 확률 '+moved.toFixed(1)+'%p 이동')}
function basicPenalty(attackBasic,defenseBasic,fraction){if(attackBasic===defenseBasic)return;let moved=attackBasic?transfer(o,['1B','2B','HR','BB','SB','SAC','SF'],'K',fraction):transfer(o,['K','GB','FO','DP','CS'],a==='wait'?'BB':a==='steal'?'SB':a==='bunt'?'SAC':a==='sf'?'SF':'1B',fraction);notes.push((attackBasic?'공격':'수비')+' 기본 카드: 상성 패배 · 확률 '+moved.toFixed(1)+'%p 불리');}
if(G.base(att.action)!=='steal')apply(att.id,0,true);else notes.push('타자 전력 질주 · 내야안타 +'+transfer(o,['GB'],'1B',.20).toFixed(1)+'%p');if(d==='hold')transfer(o,['1B'],'GB',.10);else apply(def.id,1,true);basicPenalty(!!att.basicMain,!!def.basicMain,.65);capture('main',read.title);
let attackStyle=style(att.help),defStyle=style(def.help),stealing=a==='steal',metric=o=>a==='wait'?(o.BB||0):a==='bunt'?(o.SAC||0):stealing?(o.SB||0):hitTotal(o),metricLabel=a==='wait'?'볼넷':a==='bunt'?'번트':stealing?'도루':'안타',supportBefore=metric(o),supportAttack=supportBefore;
if(a==='wait'){switch(attackStyle){case 2:transfer(o,['BB'],'K',.3);break;case 3:transfer(o,['K'],'BB',.15);break}if(att.basicAssist&&!def.basicAssist)basicPenalty(true,false,.45);supportAttack=metric(o);capture('attack',supportInfo(att.help,0).name+' · 공격 보조');switch(defStyle){case 0:transfer(o,['BB'],'K',.08);break;case 2:transfer(o,['BB'],'K',.35);break;case 3:transfer(o,['BB'],'K',.5);break;case 4:transfer(o,['K'],'BB',.08);break;case 7:transfer(o,['BB'],'K',.15);break}}else if(a==='bunt'){switch(attackStyle){case 0:transfer(o,['SAC'],'GB',.18);break;case 1:transfer(o,['GB','K'],'SAC',.3);break;case 2:transfer(o,['SAC'],'1B',.18);break;case 3:transfer(o,['GB'],'SAC',.1);break;case 4:transfer(o,['SAC'],'GB',.1);break;case 5:transfer(o,['GB'],'1B',.2);break;case 6:transfer(o,['SAC'],'FO',.2);break;case 7:transfer(o,['GB','K'],'SAC',.25);break}if(att.basicAssist&&!def.basicAssist)basicPenalty(true,false,.45);supportAttack=metric(o);capture('attack',supportInfo(att.help,0).name+' · 공격 보조');switch(defStyle){case 0:transfer(o,['SAC'],'K',.2);break;case 1:transfer(o,['1B'],'GB',.25);break;case 2:transfer(o,['SAC'],'GB',.1);break;case 3:transfer(o,['SAC'],'GB',.08);break;case 4:transfer(o,['K'],'SAC',.1);break;case 5:transfer(o,['1B'],'GB',.15);break;case 6:transfer(o,['SAC'],'GB',.12);break;case 7:transfer(o,['SAC'],'K',.1);break}}else if(stealing){let boost=([-8,5,9,-4,-5,15,0,3][attackStyle]??0),stop=([-10,-2,-6,-3,8,-20,-2,-7][defStyle]??0);if(boost>=0)transfer(o,['CS'],'SB',boost/100);else transfer(o,['SB'],'CS',-boost/100);if(att.basicAssist&&!def.basicAssist)basicPenalty(true,false,.45);supportAttack=o.SB||0;capture('attack',supportInfo(att.help,0).name+' · 공격 보조');if(stop>=0)transfer(o,['CS'],'SB',stop/100);else transfer(o,['SB'],'CS',-stop/100)}else{
switch(attackStyle){case 0:shift(o,-5);transfer(o,['2B'],'HR',.35);transfer(o,['1B'],'2B',.40);break;case 1:shift(o,8);transfer(o,['HR'],'1B',.5);break;case 2:shift(o,5);transfer(o,['BB'],'1B',.5);transfer(o,['GB'],'K',.1);break;case 3:transfer(o,['K'],'BB',.15);transfer(o,['HR'],'1B',.3);break;case 4:shift(o,-4);break;case 5:{let moved=transfer(o,['GB'],'1B',.18);notes.push('전력 질주: 내야안타 +'+moved.toFixed(1)+'%p')}break;case 6:transfer(o,['GB'],'FO',.3);transfer(o,['1B'],'2B',.25);break;case 7:transfer(o,['K'],'1B',.22);transfer(o,['HR'],'1B',.5);break}
if(att.basicAssist&&!def.basicAssist)basicPenalty(true,false,.45);supportAttack=metric(o);capture('attack',supportInfo(att.help,0).name+' · 공격 보조');switch(defStyle){case 0:shift(o,-9);transfer(o,['GB'],'BB',.08);break;case 1:transfer(o,['K'],'GB',.3);transfer(o,['1B'],'GB',.15);transfer(o,['2B'],'GB',.2);transfer(o,['HR'],'FO',.4);break;case 2:shift(o,-5);transfer(o,['BB'],'K',.35);break;case 3:transfer(o,['BB'],'GB',.5);shift(o,-3);break;case 4:shift(o,6);break;case 5:rush=false;transfer(o,['1B'],'GB',.1);break;case 6:transfer(o,['2B'],'GB',.25);transfer(o,['HR'],'GB',.4);break;case 7:transfer(o,['1B'],'K',.18);transfer(o,['BB'],'K',.15);break}
}
if(def.basicAssist&&!att.basicAssist)basicPenalty(false,true,.45);
capture('defense',supportInfo(def.help,1).name+' · 수비 보조');
let teamResult=T.apply(o,g,a);notes.push(...teamResult.notes);capture('teams','공격·수비 팀 특성 반영');
if(a==='wait'&&[0,1,2,5,6,7].includes(attackStyle)||a==='bunt'&&[0,6].includes(attackStyle))read.detail=read.detail.split(' · ')[0]+' · '+supportContext(att.action,0,attackStyle);
notes.push(supportInfo(att.help,0).name+' ('+metricLabel+' '+(supportAttack-supportBefore>=0?'+':'')+(supportAttack-supportBefore).toFixed(1)+'%p): '+supportContext(att.action,0,attackStyle));let supportAfter=metric(o);notes.push(supportInfo(def.help,1).name+' (상대 '+metricLabel+' '+(supportAfter-supportAttack>=0?'+':'')+(supportAfter-supportAttack).toFixed(1)+'%p): '+(stealing?'도루 저지율 보정':supportInfo(def.help,1).text));
let costA=att.cost,costD=def.cost,remainingA=afterStamina(g.stamina[g.attack],costA),remainingD=afterStamina(g.stamina[1-g.attack],costD);if(!['steal','bunt','sf','wait'].includes(a)){if(remainingA<30){shift(o,-8);notes.push('공격 체력 30 미만: 안타 -8%p')}if(remainingD<30){shift(o,8);notes.push('수비 체력 30 미만: 안타 +8%p')}}
// Baseball situations are applied to the final distribution, after card modifiers.
if(a==='steal'){if(remainingA<30){let moved=transfer(o,['SB'],'CS',.18);notes.push('주루 체력 저하: 도루 성공 −'+moved.toFixed(1)+'%p')}if(remainingD<30){let moved=transfer(o,['CS'],'SB',.12);notes.push('수비 체력 저하: 도루 저지 −'+moved.toFixed(1)+'%p')}}
if(['bunt','sf'].includes(a)&&remainingA<30){let moved=transfer(o,a==='bunt'?['SAC','1B']:['SF','1B'],'K',.15);notes.push('작전 체력 저하: 성공 확률 −'+moved.toFixed(1)+'%p')}
if(a==='clutch'&&g.outs===2){shift(o,4);notes.push('2아웃 적시타 집중: 안타 확률 보정')}
if(g.bases[0]&&g.outs<2&&!['steal','wait'].includes(a)){let fraction=a==='bunt'?(d==='infield'?.5:.18):d==='infield'||defStyle===1?.45:attackStyle===7||a==='push'?.12:.25,moved=transfer(o,['GB'],'DP',fraction);if(moved)notes.push('1루 주자 땅볼 병살 위험: '+moved.toFixed(1)+'%p')}
if(g.bases[2]&&g.outs<2&&!['steal','wait','bunt','sf'].includes(a)){let moved=transfer(o,['FO'],'SF',attackStyle===6?.4:.18);if(moved)notes.push('3루 주자 태그업 기회: '+moved.toFixed(1)+'%p')}
const duel=fieldDuel(g,att,def,o);
if(duel?.hitRun&&!duel.go)rush=false;
const lastBase=g.baseLog?.[0];
if(lastBase&&!lastBase.pickoff&&lastBase.ok&&lastBase.turn===g.turn&&lastBase.attack===g.attack&&lastBase.inning===g.inning&&g.bases[lastBase.i+1]&&['contact','push','clutch'].includes(a)){
 const moved=transfer(o,['GB'],'1B',.4);
 if(moved)notes.push('도루 후 내야 빈틈 · 단타 +'+moved.toFixed(1)+'%p')
}
if(lastBase?.pickoff&&!lastBase.ok&&!lastBase.wildThrow&&lastBase.turn===g.turn&&lastBase.attack===g.attack&&lastBase.inning===g.inning&&lastBase.i===0&&g.bases[0]){
 rush=false;
 if(duel?.hitRun){duel.go=false;duel.detail='견제로 추가 진루 차단'}
 if(g.outs<2&&a!=='wait'){
  const moved=transfer(o,['GB'],'DP',.22);
  if(moved)notes.push('1루 견제 후 출발 지연 · 병살 +'+moved.toFixed(1)+'%p')
 }
}
if(duel)notes.push(duel.name+' · '+duel.detail);
// A card effect cannot create an impossible event in the current baseball situation.
if(a==='wait'){for(let key of Object.keys(o))if(!['K','BB'].includes(key)){o.K=(o.K||0)+o[key];delete o[key]}rush=false;advance=false}
if(a==='bunt'){for(let key of ['2B','HR']){o['1B']=(o['1B']||0)+(o[key]||0);delete o[key]}rush=false}
if(!g.bases[0]||g.outs>=2){o.GB=(o.GB||0)+(o.DP||0);delete o.DP}
if(!g.bases[2]||g.outs>=2){o.FO=(o.FO||0)+(o.SF||0);delete o.SF}
if(a==='steal'){for(let key of Object.keys(o))if(!['SB','CS'].includes(key)){o.CS=(o.CS||0)+o[key];delete o[key]}}
if(boost){
 for(const key of Object.keys(o)){
  const success=['1B','2B','HR','BB','SF','SAC','SB'].includes(key);
  if(success===(g.attack===0))o[key]*=1.6;
 }
 notes.push('감독 승부수 · '+(g.attack===0?'출루·희생':'아웃')+' 가중치 ×1.6');
}
// Quantize once: displayed percentages, roulette segment sizes and sampling use identical weights.
let buckets=projectBuckets(o,g,a);
// Integer weights come from the live calculation. No resampling in playback.
const replay90=trace?{}:null,counts90=trace?{}:null;
const mark=trace?key=>{if(key!=='situation')counts90[key]=stars.length;replay90[key]=Object.fromEntries(buckets.map(x=>[x.type,x.weight]))}:null;
mark?.('situation');
let growth=applyCareer(g,att,def,buckets);if(growth)notes.push(growth.text);const stars=talents(g,att,def,buckets),myPick=g.attack?def:att;
if(!myPick.wildMain&&g.demo?.hero)stars.unshift(...train(g.demo.hero,buckets,g.attack));if(g.demo?.cup||g.demo?.defend){
 const rival=g.attack?att:def;
 const response=playPlan(g,rival,buckets,1);
 const follow=(g.demo.defend||g.demo.cup?.round>0)&&linkPlay(g,rival,buckets,1);
 if(response)stars.push(response);
 if(follow)stars.push(follow);
}
const plan=playPlan(g,myPick,buckets);if(plan)stars.unshift(plan);const link=linkPlay(g,myPick,buckets);if(link)stars.unshift(link);mark?.('combo');
const extra=lateEffects(g,att,def,buckets,stars,remainingA,remainingD,mark);
mark?.('bench');notes.push(...stars.map(t=>t.text));if(trace)stages.push({key:'final',replay90,counts90,label:'체력·주자 상황 반영 · 최종 확률',buckets:buckets.map(x=>({...x}))});let target=({wait:'BB',bunt:'SAC',sf:'SF',steal:'SB'})[a],objective={label:({wait:'볼넷',bunt:'번트 성공',sf:'희생플라이',steal:'도루 성공'})[a]||'안타 합계',chance:target?(buckets.find(x=>x.type===target)?.weight||0)/100:buckets.filter(x=>['1B','2B','HR'].includes(x.type)).reduce((s,x)=>s+x.weight,0)/100};return{duel,...extra,...(trace?{stages}:{}),buckets,notes,growth,stars,link,...(plan?{plan}:{}),teamEffects:teamResult.effects,rush,advance,read,objective,baseHit,baseWalk,hit:buckets.filter(x=>['1B','2B','HR'].includes(x.type)).reduce((s,x)=>s+x.weight,0)/100,remaining:[remainingA,remainingD]}}
// Totals stay grouped for the legend. Only the carved-out intervals change outcome.
function sectors(buckets){
 if(!buckets.some(x=>x.goldCut))return buckets;
 const parts=[];
 for(const x of buckets){
  const weight=x.weight-(x.goldGain||0);
  if(weight)parts.push({type:x.type,weight,color:x.color});
  if(x.goldCut)parts.push({type:x.goldTo,weight:x.goldCut,gold:true,from:x.type,color:'#ffcc33'});
 }
 return parts;
}
function sample(buckets,roll){let cursor=0;for(let x of sectors(buckets)){cursor+=x.weight;if(roll<cursor)return x.type}return buckets[buckets.length-1].type}
const API={school87,training87,special86,traits84,profile,read84,edge,labels82,sectors,fieldCall,systems,counterStyle,planFor,sequence,linkPlay,training,train,tactic,talents,career,applyCareer,teamTraits:T,BASIC_ID,BASIC_RECOVERY,isBasic,info,distribution,sample,ZONES,COLORS,effectText,STYLES,SUPPORT_IDS,style,staminaSign,staminaLabel,afterStamina,matchup,supportContext,situation};if(typeof module!=='undefined')module.exports=API;else root.DuelOdds=API;
})(typeof window!=='undefined'?window:globalThis);
