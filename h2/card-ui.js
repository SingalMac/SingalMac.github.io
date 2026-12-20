(function(root){
'use strict';
const G=typeof module!=='undefined'?require('./card-battle.js'):root.CardBattle;
const IDS=G.DECK.slice(),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SHORT={contact:['짧은 스윙으로 출루','땅볼을 안타로'],wait:['참아서 볼넷을 노려요','유인구 삼진을 볼넷으로'],power:['직구를 담장 밖으로','안타·2루타 한 단계 강화'],push:['전진 수비 뒤를 노려요','전진 수비를 안타로 돌파'],bunt:['타자를 희생해 진루','아웃 타구에도 주자 진루'],steal:['주자가 한 루를 훔쳐요','안타 때 주자 추가 진루'],clutch:['득점권에서 짧고 정확히','득점권 아웃 타구를 안타로'],sf:['외야로 띄워 한 점','뜬공에 3루 주자 태그업'],fast:['기다리는 타자를 잡아요','볼 고르기의 볼넷을 삼진으로'],bait:['큰 스윙의 약점을 노려요','풀스윙 장타를 삼진으로'],strikeout:['삼진으로 흐름을 끊어요','안타를 땅볼로'],breaking:['타이밍을 빼앗는 변화구','볼넷을 땅볼로'],infield:['내야에서 아웃을 연결','땅볼을 병살로'],hold:['뛰려는 주자를 묶어요','도루·추가 진루 저지'],deep:['큰 타구를 잡아내요','장타를 한 단계 약화']};
function data(id,side){let index=G.ALL.indexOf(id),action=side===0?id:G.PAIRS[id],c=G.C[action],support=G.SUPPORT[id][side],family=G.META[id].family,baseIndex=Object.keys(G.SET.GROUPS).indexOf(family),art=side===0?baseIndex:G.C[action].base?({fast:8,bait:9,strikeout:10,breaking:11,infield:12,hold:13,deep:14}[G.base(action)]):baseIndex+8;return{id,index,side,action,c,support,art,family,group:G.SET.GROUPS[family],serial:'MD-'+(side===0?'A':'D')+String(index+1).padStart(2,'0'),short:[c.short||(side===1&&id==='sf'?'타이밍을 빼앗는 변화구':SHORT[G.base(action)][0]),support[1]]}}
// Each pair indexes the batting and fielding faces of one tactic.
const editions={
 ex_leadoff:[0,8],
 ex_relaxed:[16,14],
 ex_comeback:[17,11],
 ex_balance:[18,12],
 ex_eye_level:[1,9],
 ex_calm_risp:[19,20],
 ex_late_eye:[21,22],
 ex_first_wait:[23,24],
 ex_twoout_wait:[25,15],
 ex_tie_wait:[26,27],
 ex_late_cannon:[2,28],
 ex_rally_cannon:[29,10],
 ex_last_cannon:[30,31],
 ex_grand_cannon:[32,33],
 ex_gap_drive:[3,34],
 ex_shift_break:[35,36],
 ex_reverse:[37,38],
 ex_line_drive:[39,40],
 ex_late_oppo:[41,42],
 ex_drag_bunt:[4,43],
 ex_safe_bunt:[44,45],
 ex_advance_plan:[46,47],
 ex_bunt_feint:[48,13],
 ex_bunt_rally:[49,50],
 ex_bunt_pressure:[51,52],
 ex_read_pitcher:[5,53],
 ex_slide:[54,55],
 ex_run_hit:[56,57],
 ex_lead_step:[58,59],
 ex_late_run:[60,61],
 ex_rbi_line:[6,62],
 ex_third_focus:[63,64],
 ex_twoout_rbi:[65,66],
 ex_chase_rbi:[67,68],
 ex_tie_rbi:[69,70],
 ex_last_rbi:[71,72],
 ex_tag_up:[7,73],
 ex_sac_safety:[74,75],
 ex_sky_gap:[76,77],
 ex_third_home:[78,79],
 ex_late_tag:[80,81],
 ex_sac_pressure:[82,83]
};
function artwork(id,side){
 if(G.SPECIAL?.includes(id)){
  const tile=editions[id][side];
  const image='assets/ex/'+tile+'.webp';
  return {image,sheet:image,tile:0,key:(side?'D':'A')+'-'+id};
 }
 id=G.source(id);const index=IDS.indexOf(id);if(index<0)throw Error('Unknown card art: '+id);return{image:'assets/card-images-v11/'+(side===0?'attack':'defense')+'-'+id+'.webp',sheet:'assets/motion-art-v6/'+(side===0?'attack':'defense')+'-'+(Math.floor(index/16)+1)+'.webp',tile:index%16,key:(side===0?'A':'D')+'-'+id}}
function supportArtwork(style,side){return{image:'assets/card-images-v11/support-'+side+'-'+style+'.webp',tile:style+side*8,sheet:'assets/cards-v3/support.webp'}}
function card(id,side,{large=false,order=-1,condition=false,selected=false}={}){let d=data(id,side),c=d.c,col=d.art%4,row=Math.floor(d.art/4),cost=order>0?1:c.cost;return `<div class="tcg-card ${side===0?'attack-card':'defend-card'} ${large?'large-card':''} ${selected?'is-chosen':''} ${order===0?'is-main':''}"><span class="mana-gem" aria-label="${order>0?'연계':'주력'} 비용 ${cost}">${cost}</span><div class="card-kind">${side===0?'공격':'수비'}<span> · ${c.tag}</span></div><div class="card-illustration" role="img" aria-label="${c.name} 야구 일러스트" style="--art-x:${col*100/3}%;--art-y:${row*100/3}%"></div><div class="name-scroll"><b>${c.name}</b></div><div class="card-rules"><div class="main-rule"><strong>주력</strong><span>${large?esc(c.desc):d.short[0]}</span></div><div class="link-rule"><strong>연계 <i>1</i></strong><b>${d.support[0]}</b>${large?'<span>'+esc(d.support[1])+'</span>':'<span>'+d.short[1]+'</span>'}</div></div><div class="card-edition"><span>${d.serial}</span><span>DUAL PLAY</span></div>${order>=0?`<div class="card-ribbon">${order===0?'주력':'연계 '+order}</div>`:''}${condition?'<span class="requires-runner">'+esc(typeof condition==='string'?condition:'조건 확인')+'</span>':''}</div>`}
function hand(g,selected){let side=g.attack===0?0:1;return g.hand[0].map((id,i)=>{let order=selected.indexOf(i),c=G.C[G.face(g,id)],error=G.selection(g,[i]).error,condition=error?(error.includes('작전력')?'비용 부족':'주자 조건'):'';return `<div class="hand-slot ${order>=0?'picked':''} ${order===0?'lead-slot':''} ${g.drawn[0]&&i>=g.hand[0].length-g.drawn[0]?'just-drawn':''}" style="--tilt:${(i-(g.hand[0].length-1)/2)*1.5}deg;--stack:${i+1}"><button class="card-play" data-slot="${i}" aria-pressed="${order>=0}" aria-label="${c.name} ${order===0?'주력 선택됨':order>0?'연계 '+order+' 선택됨':'선택'}">${card(id,side,{order,condition:order<0?condition:false,selected:order>=0})}</button><button class="card-zoom" data-inspect-slot="${i}" aria-label="${c.name} 카드 확대">⌕</button></div>`}).join('')}
function catalog(side=0,group='all',query=''){let term=query.trim().toLowerCase();return IDS.filter(id=>(group==='all'||G.META[id].family===group)&&(!term||[G.C[id].name,G.C[G.PAIRS[id]].name,...G.SUPPORT[id].flat()].join(' ').toLowerCase().includes(term))).map(id=>{let d=data(id,side);return `<button class="catalog-card" data-inspect-id="${id}" data-side="${side}" aria-label="${d.c.name} 카드 자세히 보기">${card(id,side)}</button>`}).join('')}
function matchupRows(){return Object.keys(G.SET.GROUPS).map(id=>{let game=G.create(1);game.bases=id==='bunt'?[{id:'r1'},null,null]:id==='sf'?[null,null,{id:'r3'}]:[{id:'r1'},{id:'r2'},null];return{id,name:G.C[id].name,cells:['fast','breaking','bait','infield','deep','strikeout','hold'].map(def=>({def,type:G.outcome(game,id,def)[0]}))}})}
function matchupTable(){return `<div class="matchup-scroll"><table class="matchup-table"><thead><tr><th>공격 / 수비</th>${['fast','breaking','bait','infield','deep','strikeout','hold'].map(id=>'<th>'+G.C[id].name+'</th>').join('')}</tr></thead><tbody>${matchupRows().map(row=>'<tr><th>'+row.name+'</th>'+row.cells.map(x=>'<td class="outcome-'+x.type+'">'+G.N[x.type]+'</td>').join('')+'</tr>').join('')}</tbody></table></div><p class="rule-note">기본 8계열끼리의 결과입니다. 60종 카드의 고유 효과·연계 적용 전 기준이에요. 병살은 1루 주자·2아웃 전 기준. 희생번트는 1루 주자, 희생플라이는 3루 주자 기준이에요. 두 수비 카드의 이름이 모두 변화구여도, 뒷면 연계는 제구 보강·외야 집중으로 서로 달라요.</p>`}
const API={IDS,data,artwork,supportArtwork,card,hand,catalog,matchupRows,matchupTable};if(typeof module!=='undefined')module.exports=API;else root.CardUI=API;
})(typeof window!=='undefined'?window:globalThis);
