(function(root){
'use strict';
const labels=['최저','저하','보통','상승','최상'],icons=['↓↓','↓','–','↑','↑↑'];
function noise(seed,id,day){let n=(seed^Math.imul(id,374761393)^Math.imul(day,668265263))>>>0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
function ensure(s){if(!s.club)return;const c=s.club;c.conditionSeed??=Math.floor(Math.random()*4294967296);for(const p of s.players){if(p.condition?.day===c.day||s.started&&p.condition)continue;const r=noise(c.conditionSeed,p.id,c.day);let level=s.started?0:r<.1?-2:r<.3?-1:r<.7?0:r<.9?1:2,care='오늘의 리듬';if(!s.started&&c.day>1){const plan=c.dayPlans[p.id]||'rest',worked=c.worked[p.id]===c.day-1;if(!worked&&['rest','rehab','light'].includes(plan)&&level<0){
 level++;care='휴식·조율로 컨디션 회복'
}}p.condition={day:c.day,level,care}}}
function info(p){const level=Math.max(-2,Math.min(2,p.condition?.level||0));return {level,label:labels[level+2],icon:icons[level+2],delta:level*4,mental:level*3,day:p.condition?.day,care:p.condition?.care||'기본 상태'};}
function adjust(p){if(!p)return p;const c=info(p),copy={...p};for(const k of ['attack','receive','block','set','serve','mental'])copy[k]=Math.max(0,Math.min(110,p[k]+c.level*(k==='mental'||k==='serve'?3:4)));return copy;}
const api={ensure,info,adjust};root.PlayerCondition=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
