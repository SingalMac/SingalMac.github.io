(function(root){
'use strict';
const growth=root.Growth||(typeof require==='function'?require('./growth.js'):null);
const rewards=[0,0,0,0,50,80,120,180];
const perks=['신입 부원 모집','전용 훈련 시간','전담 코치 합류','전지훈련 지원'];
function init(s){
 const c=s.club.career;
 // A regular season already in progress belongs to the old save.
 if(!c.founding&&!s.started&&!c.rounds.length&&c.season===1&&
   (s.matches===0||s.matches===1&&c.last?.round==='연습경기')){
  c.founding={attempt:1,games:[],founded:false,bonus:0,previous:null};
 }
 return c.founding;
}
const wins=f=>f.games.filter(g=>g.win).length;
function record(s,r){
 const f=s.club.career.founding;
 if(!f||f.founded||r.round==='연습경기'||r.founding)return false;
 const before=wins(f);
 f.games.push({win:r.win,opp:r.opp,sets:r.sets,mvp:r.mvp});
 const n=f.games.length,w=wins(f);
 const entry=r.founding={n,w,attempt:f.attempt,bonus:0,clinched:before===3&&w===4};
 if(n<7)return true;
 if(w>=4){
  f.founded=true;
  f.bonus=entry.bonus=rewards[w];
  for(const p of s.players)growth.add(p,f.bonus);
 }else{
  f.previous={attempt:f.attempt,games:f.games,wins:w};
  f.attempt++;f.games=[];
 }
 return true;
}
const api={init,wins,record,rewards,perks};
root.Founding=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
