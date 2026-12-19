(function(root){
'use strict';
const title='첫 연습경기';
const opening=[
 {who:'narrator',where:'프롤로그 이후 · 첫 예선',text:'첫 훈련이 끝났다. 복도에 쌓인 이삿짐 상자는 아직 치워지지 않았다. 주장 강다온은 후배들에게 등을 보이지 않으려 일부러 가장 늦게 체육관을 나섰다.'},
 {who:'coach',where:'감독의 약속',text:'여섯 명으로 충분하다고 말하진 않을게. 대신 한 경기씩 바꾸자. 네가 졸업할 때 이 코트에 새 이름이 들어오게 하자.'},
 {who:'player',portrait:1,where:'주장 강다온',text:'그럼 마지막까지 주장 할게요. 후배들한테 보여줄 경기가 남았으니까.'},
 {who:'narrator',where:'지역 예선 · 7경기 중 4승',text:'첫 상대는 블루웨이브. 예선의 시작이다. 승패와 상관없이 경기마다 팀의 관계와 작전은 다음 장면으로 이어진다.'},
 {who:'narrator',where:'방과 후 · 원더고 체육관',text:'수업을 마친 아이들이 하나둘 체육관에 들어왔다.'},
 {who:'narrator',where:'첫 소집',text:'가방 옆에 빈 상자가 쌓여 있다. 누군가 짐을 싸다 만 모양이다.'},
 {who:'coach',where:'첫 소집',text:'왜 다 앉아 있어? 몸 안 풀고.'},
 {who:'player',portrait:4,where:'첫 소집',text:'먼저 설명하시는 줄 알고요.'},
 {who:'coach',where:'첫 소집',text:'공 받는 거 보면 알아. 코트 들어가.'},
 {who:'narrator',where:'첫 훈련',text:'두 선수 사이로 공이 떨어졌다. 둘 다 한 발씩 들어오다 멈췄다.'},
 {who:'player',portrait:1,where:'첫 훈련',text:'네가 받는 줄 알았어…'},
 {who:'coach',where:'첫 훈련',text:'둘 다 보고 있었네. 공 떨어지는 거. 네 공이면 불러. 잘못 받아도 되니까.'},
 {who:'player',portrait:0,where:'훈련이 끝날 무렵',text:'한 번 더 주세요.'},
 {who:'coach',where:'첫 훈련 종료',text:'내일 연습경기 잡았어. 여섯 명 다 늦지 마.'}
];
const briefing=[
 {who:'narrator',where:'첫 연습경기 · 블루웨이브전',text:'첫 상대가 정해졌다. 블로킹이 강한 초청팀 블루웨이브. 오늘 경기는 승패와 관계없이 팀의 첫 기록으로 남는다.'},
 {who:'player',portrait:4,where:'경기 전 벤치',text:'저 또 실수하면요?'},
 {who:'coach',where:'경기 전 벤치',text:'그럼 다음 공 받아. 빼달라는 소리 말고.'},
 {who:'coach',where:'경기 시작 전',text:'한쪽만 때리면 거기 붙어. 상대 미들 보고, 다른 쪽도 써.'}
];
const endings={
 win:[{who:'player',portrait:4,where:'첫 연습경기 종료',text:'우리 이겼어요.'},{who:'coach',where:'첫 연습경기 종료',text:'점수판 봤어.'},{who:'player',portrait:1,where:'첫 연습경기 종료',text:'감독님은 안 좋으세요?'},{who:'coach',where:'첫 연습경기 종료',text:'좋으니까 정리하고 밥 먹자고.'}],
 loss:[{who:'player',portrait:4,where:'첫 연습경기 종료',text:'역시 아직 안 되나 봐요.'},{who:'coach',where:'첫 연습경기 종료',text:'오늘 안 된 거랑, 안 되는 건 달라.'},{who:'coach',where:'첫 연습경기 종료',text:'어디서 놓쳤는지 봤지? 내일 그거부터 해.'}]
};
const closing=[{who:'narrator',where:'불을 끄기 전',text:'장비를 정리하던 선수가 체육관 문 앞에서 돌아섰다.'},{who:'player',portrait:0,where:'불을 끄기 전',text:'다음 훈련도 여기예요?'},{who:'coach',where:'불을 끄기 전',text:'왜. 안 오려고?'},{who:'player',portrait:0,where:'불을 끄기 전',text:'아뇨. 먼저 와 있으려고요.'},{who:'narrator',where:'첫날의 끝',text:'감독은 파란 고리가 달린 열쇠를 건넸다. “잃어버리지 마. 우리 학교에 그거 딱 하나야.”'}];
function init(s){if(!s.chapterOne||s.chapterOne.v!==1)s.chapterOne={v:1,stage:'opening',cursor:0,serial:null,result:null,personal:{}};return s.chapterOne;}
function frames(s){const c=init(s);return c.stage==='opening'?opening:c.stage==='briefing'?briefing:c.stage==='ending'?[...endings[c.result?.won?'win':'loss'],...closing]:[];}
function current(s){const c=init(s),list=frames(s);c.cursor=Math.min(Math.max(0,c.cursor||0),Math.max(0,list.length-1));return list[c.cursor]||null;}
function advance(s){const c=init(s),list=frames(s);if(!list.length)return false;if(c.cursor<list.length-1){c.cursor++;return true}c.stage={opening:'prepare',briefing:'ready',ending:'complete'}[c.stage];c.cursor=0;return true;}
function skip(s){const c=init(s),list=frames(s);if(!list.length)return false;c.cursor=list.length-1;return advance(s);}
function back(s){const c=init(s);if(c.cursor>0)c.cursor--;}
function brief(s){const c=init(s);if(c.stage!=='prepare')return false;c.stage='briefing';c.cursor=0;return true;}
function begin(s){const c=init(s);if(c.stage!=='ready'||s.started)return false;c.stage='playing';c.serial=s.matches;c.personal={};return true;}
function record(s,event,p={}){
 const c=init(s);if(c.stage!=='playing'||!s.players.some(x=>x.id===p.playerId))return;
 const a=c.personal[p.playerId]??={attack:0,kills:0,serve:0,aces:0,serveErrors:0,receive:0,goodReceive:0,dig:0,digs:0};
 if(event==='attack'){a.attack++;if(p.outcome==='kill')a.kills++;}
 if(event==='serve'){a.serve++;if(p.ace&&p.success)a.aces++;if(!p.success)a.serveErrors++;}
 if(event==='receive'){a.receive++;if(!p.error&&p.quality>=70)a.goodReceive++;}
 if(event==='dig'){a.dig++;if(p.success)a.digs++;}
}
function finish(s){const c=init(s);if(c.stage!=='playing'||!s.finished||s.matches!==c.serial+1)return false;
 const reward=s.club?.lastGrowthReward?.players||[];
 c.result={won:s.sets[0]>s.sets[1],sets:[...s.sets],setScores:s.setScores.map(x=>[...x]),team:JSON.parse(JSON.stringify(s.matchStats||{})),players:s.players.map(p=>{const g=reward.find(x=>x.id===p.id);return {id:p.id,name:p.name,pos:p.pos,participant:!!g?.participant,xp:g?.xp||0,stats:{...(c.personal[p.id]||{})}}})};
 c.stage='ending';c.cursor=0;return true;
}
const api={title,init,frames,current,advance,skip,back,brief,begin,record,finish};root.ChapterOne=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
