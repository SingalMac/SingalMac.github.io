(function(root){
'use strict';
const lanes=['left','middle','right'],limit=12;
function summary(history=[],take=limit){const recent=history.filter(v=>lanes.includes(v)).slice(-take),counts=Object.fromEntries(lanes.map(l=>[l,0]));recent.forEach(l=>counts[l]++);const total=recent.length,percent=Object.fromEntries(lanes.map(l=>[l,null]));if(total){const raw=lanes.map(l=>counts[l]/total*100),ints=raw.map(Math.floor);let rest=100-ints.reduce((a,b)=>a+b,0);const order=[0,1,2].sort((a,b)=>(raw[b]-ints[b])-(raw[a]-ints[a])||a-b);for(let i=0;i<rest;i++)ints[order[i]]++;lanes.forEach((l,i)=>percent[l]=ints[i]);}return {counts,total,percent,recent};}
function recordBlocks(s,blockers=[]){const seen=blockers.filter(b=>b.ready>=.35&&Number.isFinite(b.x)).map(b=>b.x<.33?'left':b.x>.67?'right':'middle');s.opponentBlockHistory=[...(Array.isArray(s.opponentBlockHistory)?s.opponentBlockHistory:[]),seen].slice(-limit);}
function blocks(s){const attempts=(Array.isArray(s.opponentBlockHistory)?s.opponentBlockHistory:[]).slice(-limit),all=attempts.flatMap(a=>Array.isArray(a)?a:[]);return {...summary(all,Infinity),attempts:attempts.length,empty:attempts.filter(a=>Array.isArray(a)&&!a.length).length};}
// Infinity means every blocker within the recent twelve attack attempts.
root.PatternBook={lanes,limit,summary,recordBlocks,blocks};if(typeof module!=='undefined')module.exports=root.PatternBook;
})(typeof window!=='undefined'?window:globalThis);
