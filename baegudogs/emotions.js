(function(root){
'use strict';
// Original game dialogue: brief direction, earned praise, no personal put-downs.
const pools={
 followed_win:[['proud','그렇지. 방금 그 타이밍이야.','!'],['cheer','봐, 맞추니까 되잖아!','★'],['proud','잘했어. 그거 잊지 마.','!'],['cheer','바로 그거야! 한 번 더 가자.','★'],['proud','이렇게 할 줄 알면서. 잘했어.','!']],
 deviated_win:[['proud','오, 그걸 봤네. 판단 좋았어.','!'],['cheer','그래. 네가 봤으면 가는 거야!','★'],['proud','내 말이랑 달라도, 이건 인정.','!'],['proud','좋아. 다음에도 보고 해.','!'],['cheer','그걸 해내네! 잘했어.','★']],
 followed_loss:[['sad','선택은 맞았어. 타이밍만 맞추자.','…'],['shout','그대로 한 번 더. 내가 책임져.','!'],['sad','됐어. 방금 건 잊고 다음 공.','…'],['shout','잘 들어갔어. 끝까지 밀어.','!'],['sad','아깝네. 고개 들고 다시 해.','…']],
 deviated_loss:[['angry','약속한 플레이부터 맞춰!','!'],['shout','혼자 하지 마. 옆에 봐!','!'],['angry','서로 불러! 말 안 하면 몰라.','!'],['shout','봤으면 확실하게 해. 멈추지 말고!','!'],['sad','호흡 안 맞았잖아. 다시 맞춰.','…']],
 autonomous_win:[['cheer','나이스! 그 공을 살리네!','★'],['proud','잘했어. 방금 건 좋았다.','!'],['cheer','그래, 끝까지 하니까 되지!','★'],['proud','좋아. 이 흐름 놓치지 마.','!'],['proud','이 정도는 해야지. 잘했어.','!']],
 autonomous_loss:[['angry','공 끝까지 봐! 아직 안 끝났어.','!'],['shout','발 먼저 움직여! 보고만 있지 말고.','!'],['sad','고개 들어. 다음 공 받아야지.','…'],['shout','괜찮아. 대신 같은 실수는 줄여.','!'],['sad','지나간 공이야. 다음 거 보자.','…']],
 missed_defense:[['angry','니가 해야지! 네 공이잖아.','!'],['shout','어디 봐! 공 봐!','!'],['angry','서로 보지 말고, 먼저 받아!','!'],['shout','미루지 마! 네가 먼저 불러!','!'],['shout','발 움직여! 끝까지 따라가!','!']],
 obey:[['proud','그래. 타이밍 맞춰.','!'],['proud','좋아. 그대로 연결해.','!'],['shout','봤지? 끝까지 들어가!','!'],['proud','됐어. 자신 있게 해.','!']]
};
function choose(key,roll=.5,previous){const pool=pools[key]||pools.autonomous_win,available=pool.filter(x=>x[1]!==previous),options=available.length?available:pool,item=options[Math.min(options.length-1,Math.floor(Math.max(0,Math.min(.999999,roll))*options.length))];return {pose:item[0],line:item[1],symbol:item[2],key,bad:item[0]==='angry'||item[0]==='sad'};}
function point(us,events=[],roll=Math.random(),previous){const e=events.at(-1);if(!us&&e?.kind==='defense'&&e.outcome==='kill'&&e.correct===false)return choose('missed_defense',roll,previous);const directed=!!e?.order&&e.feasible!==false,kind=!directed?'autonomous':e.followed===true?'followed':'deviated';return choose(kind+'_'+(us?'win':'loss'),roll,previous);}
root.CoachEmotions={point,choose,pools};if(typeof module!=='undefined')module.exports=root.CoachEmotions;
})(typeof window!=='undefined'?window:globalThis);
