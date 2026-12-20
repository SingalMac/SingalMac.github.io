(function(root){
'use strict';
const B=typeof module!=='undefined'?require('./baseball.js'):root.Baseball;
const TRAITS=[
 {name:'연결 야구',plus:'단타 +4%p',minus:'홈런 −2%p',attack:[['1B',4,['K','GB','FO']],['HR',-2,['FO']]]},
 {name:'장타 억제',plus:'상대 홈런 −2%p',minus:'내 도루 −6%p',defense:[['HR',-2,['FO']]],running:-6},
 {name:'선구안',plus:'볼넷 +4%p',minus:'단타 −3%p',attack:[['BB',4,['K']],['1B',-3,['GB']]]},
 {name:'발야구',plus:'도루 +8%p',minus:'상대 단타 +3%p',defense:[['1B',3,['GB']]],running:8},
 {name:'삼진 사냥',plus:'상대 삼진 +4%p',minus:'상대 볼넷 +3%p',defense:[['K',4,['1B','GB','FO']],['BB',3,['GB']]]},
 {name:'거포 야구',plus:'홈런 +2%p',minus:'삼진 +4%p',attack:[['HR',2,['FO']],['K',4,['1B']]]},
 {name:'장타 난타전',plus:'2루타 +4%p',minus:'상대 2루타 +3%p',attack:[['2B',4,['1B']]],defense:[['2B',3,['GB']]]},
 {name:'땅볼 유도',plus:'상대 땅볼 아웃 +4%p',minus:'상대 볼넷 +3%p',defense:[['GB',4,['1B']],['BB',3,['FO']]]},
 {name:'역전 야구',plus:'열세 때 단타 +6%p',minus:'상대 단타 +2%p',attack:[['1B',6,['K','GB','FO'],'behind']],defense:[['1B',2,['GB']]]},
 {name:'적극적인 강공',plus:'2루타 +3 · 홈런 +1%p',minus:'볼넷 −3%p',attack:[['2B',3,['1B']],['HR',1,['FO']],['BB',-3,['K']]]}
];
function get(index){return Number.isInteger(index)&&B.TEAMS[index]?TRAITS[index]:null}
function team(g,p){let index=g.clubs?.[p],trait=get(index);return trait?{...B.TEAMS[index],trait,index,player:p}:null}
function allowed(a,type){return a==='wait'?['K','BB'].includes(type):a==='bunt'?!['HR','2B','SB','CS','SF'].includes(type):!['SB','CS','SAC'].includes(type)}
// Move probability mass rather than adding to an already-normalized distribution.
function apply(raw,g,action){let effects=[],notes=[];for(let p of [g.attack,1-g.attack]){let t=team(g,p);if(!t)continue;let role=p===g.attack?'attack':'defense';for(let [event,points,counter,when] of t.trait[role]||[]){if(when==='behind'&&!(g.score[g.attack]<g.score[1-g.attack]))continue;if(!allowed(action,event))continue;let mass=Object.values(raw).reduce((s,n)=>s+n,0),from=points>0?counter.filter(x=>x!==event&&allowed(action,x)&&raw[x]>0):[event],to=points>0?event:counter.find(x=>allowed(action,x));if(!to)continue;let available=from.reduce((s,k)=>s+(raw[k]||0),0),moved=Math.min(Math.abs(points)*mass/100,available);if(moved<=0)continue;for(let k of from){let n=moved*(raw[k]||0)/available;raw[k]-=n;raw[to]=(raw[to]||0)+n;}let actual=(points>0?1:-1)*moved/mass*100,effect={player:p,region:t.region,mascot:t.mascot,name:t.trait.name,event,points:actual,requested:points,role};effects.push(effect);notes.push(t.region+' '+t.mascot+' 팀 특성: '+event+' '+(actual>0?'+':'')+actual.toFixed(2)+'%p');}}
 return{effects,notes};}
function running(g){let t=team(g,g.attack),points=t?.trait.running||0;return{points,notes:points?[t.region+' '+t.mascot+' 팀 특성: 도루 '+(points>0?'+':'')+points+'%p']:[]};}
const API={TRAITS,get,team,allowed,apply,running};if(typeof module!=='undefined')module.exports=API;else root.TeamTraits=API;
})(typeof window!=='undefined'?window:globalThis);
