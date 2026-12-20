(function(root){
'use strict';
function phaseAt(t,e){let teams=e?.odds?.stages?.some(s=>s.key==='teams');if(e?.steal&&!e.steal.skipped&&t>=11.15){let u=t-11.15;return u<1.8?'batting-result':u<2.5?'steal-ready':u<7.4?'steal-rolling':u<8.25?'steal-stop':'result'}if(teams)return t<.4?'locked':t<1.3?'main':t<2.1?'attack-assist':t<2.95?'assist':t<3.7?'teams':t<4.3?'matchup':t<4.9?'wheel-ready':t<10.3?'rolling':t<11.15?'wheel-stop':'result';return t<.4?'locked':t<1.4?'main':t<2.4?'attack-assist':t<3.4?'assist':t<4.3?'matchup':t<4.9?'wheel-ready':t<10.3?'rolling':t<11.15?'wheel-stop':'result'}
function stepFor(phase,stages){return{main:1,'attack-assist':2,assist:3,teams:4,matchup:stages?.length?stages.length-1:4}[phase]??null}

function types(stages){return [...new Set([...stages[stages.length-1].buckets.map(x=>x.type),...stages.flatMap(s=>s.buckets.map(x=>x.type))])]}
function blend(stages,index,t){let from=stages[Math.max(0,index-1)].buckets,to=stages[index].buckets,ease=1-Math.pow(1-Math.max(0,Math.min(1,t)),3),rows=types(stages).map(type=>{let a=from.find(x=>x.type===type),b=to.find(x=>x.type===type);return{type,color:(a||b||stages.flatMap(s=>s.buckets).find(x=>x.type===type)).color,weight:Math.round((a?.weight||0)*(1-ease)+(b?.weight||0)*ease)}});let largest=rows.reduce((a,b)=>a.weight>b.weight?a:b);largest.weight+=10000-rows.reduce((s,x)=>s+x.weight,0);return rows}
function focus(buckets,action){let target=({wait:'BB',bunt:'SAC',sf:'SF'})[action],label=({wait:'볼넷',bunt:'번트 성공',sf:'희생플라이'})[action]||'안타';return{label,chance:buckets.filter(x=>target?x.type===target:['1B','2B','HR'].includes(x.type)).reduce((s,x)=>s+x.weight,0)/100}}
const API={phaseAt,stepFor,types,blend,focus};if(typeof module!=='undefined')module.exports=API;else root.LiveBattle=API;
})(typeof window!=='undefined'?window:globalThis);
