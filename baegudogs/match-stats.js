(function(root){
'use strict';
function fresh(late=false){return {v:1,late,serve:{attempts:0,success:0,aces:0,errors:0},attack:{attempts:0,success:0,errors:0,blocked:0},receive:{attempts:0,success:0,excellent:0,errors:0},block:{attempts:0,success:0},dig:{attempts:0,success:0},orders:{attempts:0,success:0},directedPoints:{attempts:0,success:0}};}
function init(s){if(!s.matchStats||s.matchStats.v!==1)s.matchStats=fresh(!!s.started);return s.matchStats;}
function reset(s){s.matchStats=fresh(false);return s.matchStats;}
function record(s,event,p={}){const m=init(s),count=(key,success)=>{m[key].attempts++;if(success)m[key].success++};
 if(event==='serve'){count('serve',p.success);if(p.ace&&p.success)m.serve.aces++;if(!p.success)m.serve.errors++;}
 if(event==='attack'){count('attack',p.outcome==='kill');if(p.outcome==='error')m.attack.errors++;if(p.outcome==='block')m.attack.blocked++;}
 if(event==='receive'){count('receive',!p.error&&p.quality>=70);if(!p.error&&p.quality>=85)m.receive.excellent++;if(p.error)m.receive.errors++;}
 if(event==='block')count('block',p.outcome==='block');
 if(event==='dig')count('dig',p.success);
 if(event==='order'&&p.order&&p.feasible!==false)count('orders',p.performed===true);
 if(event==='point'){const e=p.events?.at(-1);if(e?.order&&e.feasible!==false)count('directedPoints',p.won);}
 return m;
}
function rate(item){return item.attempts?Math.round(item.success/item.attempts*100):null;}
const api={fresh,init,reset,record,rate};root.MatchStats=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
