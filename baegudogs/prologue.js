(function(root){
'use strict';
const title='원더고 배구부';
// Character links are reserved for a later feature; current play is director/team focused.
const routes={},candidates=[];
const opening=[
 {who:'narrator',where:'프롤로그 · 마지막 학기',text:'원더고 배구부에는 선수 여섯 명이 남았다. 주장 강다온은 3학년. 이번 대회가 끝나면 졸업한다. 다온은 자기 기록보다 후배들이 뛸 다음 시즌을 걱정했다.'},
 {who:'player',portrait:1,where:'주장 강다온',text:'저희가 잘해서 남는 건 아니어도 괜찮아요. 후배들이 들어올 자리는 남겨주세요.'},
 {who:'narrator',where:'이사장실 · 해체 통보',text:'이사장은 약속했다. 지역 예선 7경기에서 4승을 거두면 해체를 철회한다. 실패하면 체육관 열쇠를 반납하고 배구부를 정리한다.'},
 {who:'narrator',where:'감독의 목표',text:'당신은 이 여섯 명의 감독이다. 예선에서 팀을 지키고, 전국대회 본선 3경기 중 2승을 거둬 결승에 올라라. 다온이 졸업하기 전에, 이 팀이 이어질 이유를 함께 만들어야 한다.'},
 {who:'narrator',where:'0챕터 · 감독의 첫날',text:'감독으로 부임한 첫날, 체육관 복도에는 치우지 못한 상자들이 쌓여 있었다. 여섯 명뿐인 선수단과 비어가는 사물함. 이번 시즌은 남은 사람들의 마지막이 될 수도 있었다.'},
 {who:'coach',where:'훈련장 문 앞',text:'왜 다들 복도에 앉아 있어? 문 잠겼어?'},
 {who:'player',portrait:4,where:'첫 소집',text:'경비 아저씨가 상자를 주셨어요. 오늘 안에 사물함 비우라고요.'},
 {who:'coach',where:'첫 소집',text:'그 상자 하나만 줘 봐. 공 담게. …주장, 오늘 몇 명 왔어?'},
 {who:'player',portrait:1,where:'강다온 · 3학년 주장',text:'여섯이요. 잠깐만요, 한 번만 더 세어 볼게요.'},
 {who:'narrator',where:'출석부',text:'여섯 명뿐인 팀에서 주장은 세 번이나 이름을 불렀다. 왜 그렇게까지 세는지, 나는 첫 원정 버스 안에서야 알았다.'},
 {who:'coach',where:'팀 훈련 시작',text:'내가 문 열게. 다온아, 애들 데리고 들어와. 여섯 시에 보자.'}
];
function init(s){if(!s.prologue){const legacy=!!s.started||s.matches>0||s.chapterOne&&s.chapterOne.stage!=='opening';s.prologue={v:1,stage:legacy?'complete':'opening',legacy,focusId:null,cursor:0,learned:{},baseline:null};}const p=s.prologue;if(p.directorVersion!==2){p.characterArchive??={focusId:p.focusId??null,evidence:p.evidence||null};p.focusId=null;if(['select','pact'].includes(p.stage)){p.stage='ready';p.cursor=0;}p.directorVersion=2;}p.learned??={};return p;}
function focus(){return null;}
function route(){return null;}
function pending(s){return init(s).stage!=='complete';}
function training(s){return init(s).stage==='training';}
function choose(){return false;}
function frames(s){const p=init(s);if(p.stage==='opening')return opening;if(p.stage==='recap')return [{who:'coach',where:'기본 훈련 종료',text:'조작은 됐고. 이제 여섯 명한테 맞는 전술을 정하자.'},{who:'coach',where:'첫 연습경기 준비',text:'오늘 안 된 건 훈련하면 돼. 다음 경기에서 줄여보자.'}];return [];}
function current(s){const p=init(s),list=frames(s);p.cursor=Math.min(Math.max(0,p.cursor||0),Math.max(0,list.length-1));return list[p.cursor]||null;}
function advance(s){const p=init(s),list=frames(s);if(!list.length)return false;if(p.cursor<list.length-1)p.cursor++;else{p.stage={opening:'ready',recap:'complete'}[p.stage];p.cursor=0;if(p.stage==='complete'&&s.chapterOne?.stage==='opening')s.chapterOne.stage='prepare';}return true;}
function skip(s){const list=frames(s);if(!list.length)return false;init(s).cursor=list.length-1;return advance(s);}
function teamEffect(){return {};}
function mark(s,kind){const p=init(s);if(!training(s)||!['serve','attack','block'].includes(kind))return false;p.learned[kind]=true;return true;}
function learned(s){return ['serve','attack','block'].every(k=>init(s).learned[k]);}
function beginTraining(s){const p=init(s);if(p.stage!=='ready')return false;p.baseline=JSON.stringify(s);p.stage='training';p.learned={};return true;}
function restore(s,complete){const p=init(s);if(!p.baseline)return null;const restored=JSON.parse(p.baseline);restored.prologue={...p,stage:complete?'recap':'ready',cursor:0,baseline:null,learned:complete?{serve:true,attack:true,block:true,shout:true}:{}};return restored;}
function record(){}
function goal(){return null;}
const api={title,routes,candidates,init,focus,route,pending,training,choose,frames,current,advance,skip,teamEffect,mark,learned,beginTraining,restore,record,goal};root.Prologue=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
