(function(root){
'use strict';
function next(s,grow=0){const c=s.club,starters=c.starters.map(id=>s.players.find(p=>p.id===id)).filter(Boolean);if(s.started)return {page:'match',title:'진행 중인 경기를 이어가세요',text:'운영 메뉴를 보는 동안 경기는 멈춰 있어요.',button:'경기로 돌아가기'};if(starters.some(p=>p.injury))return {page:'tactics',title:'선발의 빈자리를 먼저 채워주세요',text:'부상 선수를 눌러 같은 포지션 후보로 바꿀 수 있어요.',button:'선발 확인'};if(starters.some(p=>p.stamina<65||p.fatigue>50))return {page:'medical',title:'지친 선발을 확인해보세요',text:'후보와 교체하거나 휴식 계획으로 다음 경기를 준비해요.',button:'체력 · 휴식 확인'};if(grow>0)return {page:'training',title:grow+'명이 경험치로 성장할 수 있어요',text:'선수 카드를 누르고 올리고 싶은 능력을 선택하세요.',button:'선수 키우기'};if(c.day>=c.nextMatchDay)return {page:'tactics',title:'오늘은 경기일이에요',text:'컨디션과 선발을 확인한 뒤 경기를 시작하세요.',button:'선발 확인 · 경기 준비'};return {page:'training',title:'다음 경기까지 '+(c.nextMatchDay-c.day)+'일 남았어요',text:'일일 훈련이나 휴식을 정하고 하루를 진행하세요.',button:'오늘의 계획 정하기'};}
function dayPlans(s){return s.players.map(p=>({id:p.id,name:p.name,plan:p.injury?'rehab':s.club.worked[p.id]===s.club.day?'rest':s.club.dayPlans[p.id]||'rest'}));}
function suggested(p,worked){return p.injury?'rehab':worked||p.stamina<70||p.fatigue>40?'rest':'bond';}
root.ClubGuide={next,dayPlans,suggested};if(typeof module!=='undefined')module.exports=root.ClubGuide;
})(typeof window!=='undefined'?window:globalThis);
