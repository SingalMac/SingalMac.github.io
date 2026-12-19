(function(root){
'use strict';
const keys={attack:'공격',serve:'서브',receive:'리시브',block:'블로킹',set:'토스',mental:'멘탈',bond:'호흡'};
const number=(v,f=0)=>Number.isFinite(v)?Math.max(0,Math.floor(v)):f;
function initPlayer(p){if(!p.growth||p.growth.v!==1){const earned=number(p.matchesPlayed)*45;p.growth={v:1,xp:earned,earned,upgrades:0};}else{p.growth.xp=number(p.growth.xp);p.growth.earned=Math.max(number(p.growth.earned),p.growth.xp);p.growth.upgrades=number(p.growth.upgrades);}p.growth.totalGain??=p.growth.upgrades;return p.growth;}
function init(s){s.players.forEach(initPlayer);return s;}
function level(p){let rest=initPlayer(p).earned,lv=1,need=100;while(rest>=need&&lv<99){rest-=need;lv++;need=100+(lv-1)*35;}return {level:lv,current:rest,next:need,progress:Math.min(1,rest/need)};}
function cost(p,key){return Object.hasOwn(keys,key)&&Number.isFinite(p[key])&&p[key]<95?75+Math.floor(Math.max(0,p[key]-60)/5)*15:null;}
function add(p,amount){const g=initPlayer(p),before=level(p).level;amount=number(amount);g.xp+=amount;g.earned+=amount;return {amount,before,after:level(p).level};}
function upgrade(s,id,key){const p=s.players.find(x=>x.id===id);if(s.started||!p)return {ok:false,reason:'경기 사이에 성장시킬 수 있어요.'};const price=cost(p,key),g=initPlayer(p);if(price===null)return {ok:false,reason:'최고 능력치에 도달했어요.'};if(g.xp<price)return {ok:false,reason:'경험치가 더 필요해요.'};const before=p[key],after=Math.min(95,before+1),delta=after-before;g.xp-=price;p[key]=after;g.upgrades++;g.totalGain+=delta;g.lastUpgrade={key,name:keys[key],before,after,delta};return {ok:true,id,key,name:keys[key],before,after,delta,spent:price};}
function reward(s,ids,contributions={}){const participants=new Set(ids),won=s.sets[0]>s.sets[1],mult=s.short?1:1.3;return s.players.map(p=>{const active=participants.has(p.id),amount=Math.round((active?(won?75:50)+3*(s.club?.school?.levels[1]||0)+Math.min(25,number(contributions[p.id])*5):p.injury?0:won?12:8)*mult*(1+(p.potential||0)/100)),gain=add(p,amount);return {id:p.id,name:p.name,xp:amount,participant:active,levelBefore:gain.before,levelAfter:gain.after};});}
const api={keys,init,initPlayer,level,cost,add,upgrade,reward};root.Growth=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
