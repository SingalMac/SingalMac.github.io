(function(root){
'use strict';
const keys=['attack','receive','serve','set','block','mental','bond'];
function init(s){if(s.tacticalPower?.v!==1)s.tacticalPower={v:1,charge:0,successes:0,rally:0,seen:[],active:null};const p=s.tacticalPower;if(p.ruleVersion!==2){p.ruleVersion=2;p.streak=0;p.lastChange=null;p.lastPoint=null}p.charge=Math.max(0,Math.min(100,Number(p.charge)||0));return p;}
function reset(s){delete s.tacticalPower;return init(s)}
function begin(s){const p=init(s);p.rally++;p.seen=[];return p.rally}
function point(s,won){const p=init(s);if(!s.started||s.finished)return null;const token=[s.matches,s.setNo,...s.score].join(':');if(p.lastPoint===token)return null;p.lastPoint=token;p.streak=won?p.streak+1:0;const amount=won?(p.streak>=2?30:20):-10,before=p.charge;p.charge=Math.max(0,Math.min(100,before+amount));p.lastChange={gain:p.charge-before,amount,charge:p.charge,ready:before<100&&p.charge===100,streak:p.streak,won};return p.lastChange;}
function activate(s,line='우리 배구로 가자!'){const p=init(s);if(!s.started||s.finished||p.charge<100||p.active)return null;p.charge=0;p.active={skill:'team',remaining:3,mods:Object.fromEntries(keys.map(k=>[k,10])),targetId:null,bad:false,event:'원팀 각성! 전체 능력 +10',line};return p.active;}
function advance(s){const p=init(s);if(p.active&&--p.active.remaining<=0)p.active=null;}
function adjust(s,player){const f=s.tacticalPower?.active;if(!player||!f||f.remaining<=0)return player;const p={...player};for(const k of keys)p[k]=Math.max(0,Math.min(110,p[k]+f.mods[k]));return p;}
const api={keys,init,reset,begin,point,activate,advance,adjust};root.TacticalPower=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
