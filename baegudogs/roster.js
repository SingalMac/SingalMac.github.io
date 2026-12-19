(function(root){
'use strict';
// Original Wonder High squad. IDs stay stable across saved careers.
const names=[['한여울','S',6],['강다온','OH',19],['서이현','MB',7],['윤해솔','OP',9],['진나루','OH',3],['채은결','MB',15],['남소담','OH',8],['유가람','MB',5],['임시온','S',2],['오보민','S',14],['백지안','OH',1],['신단비','OH',10],['문바다','L',17],['최봄','L',23]];
const roles={S:'세터',OH:'아웃사이드 히터',MB:'미들 블로커',OP:'아포짓',L:'리베로'};
const strengths={S:'토스 +6 · 멘탈 +2',OH:'리시브 +4 · 레프트/백어택 +4',MB:'블로킹 +6 · 속공/이동공격 +7',OP:'공격 +4 · 라이트/백어택 +3',L:'리시브·디그 +10 · 보조 토스 +2'};
function apply(s){const c=s.club;
 if(!c.originalSquad){
  const former=['이나연', '표승주', '김나희', '윤영인', '인쿠시', '문명화', '백채림', '김현정', '이진', '구솔', '한송희', '타미라', '최수빈', '구혜인'];
  for(const p of [...s.players,...(c.school?.hall||[]),...(c.lastGrowthReward?.players||[])]){
   if(p.name===former[p.id-1]&&!p.lookId)p.name=names[p.id-1][0];
  }
  c.originalSquad=true;
 }
 if(c.realRosterVersion===1)return;const old=new Map(s.players.map(p=>[p.id,p.pos]));for(let i=0;i<names.length;i++){const id=i+1,[name,pos,no]=names[i];let p=s.players.find(p=>p.id===id);if(!p){p={id,serve:40,attack:35,receive:id===13?86:82,block:30,set:62,mental:82,bond:74,stamina:100,form:0,fatigue:0,injury:null,matchesPlayed:0};s.players.push(p)}Object.assign(p,{name,pos,no,role:roles[pos]});if(id===10)p.set=Math.max(p.set,76);if(id===12)p.receive=Math.max(p.receive,67)}
 const fix=(ids,expected)=>{const out=[...ids],used=new Set(out.filter((id,i)=>s.players.find(p=>p.id===id)?.pos===expected[i]));for(let i=0;i<out.length;i++)if(s.players.find(p=>p.id===out[i])?.pos!==expected[i]){const p=s.players.find(p=>p.pos===expected[i]&&!used.has(p.id)&&!p.injury)||s.players.find(p=>p.pos===expected[i]&&!used.has(p.id));if(p){out[i]=p.id;used.add(p.id)}}return out};
 c.starters=fix(c.starters||[1,2,3,4,5,6],['S','OH','MB','OP','OH','MB']);s.lineup=s.started?fix(s.lineup,s.lineup.map(id=>old.get(id)||s.players.find(p=>p.id===id)?.pos)):[...c.starters];c.liberoId??=13;c.realRosterVersion=1;
 if(s.newIntake){
  for(const p of s.players){
   for(const k of ['serve','attack','receive','block','set','mental','bond'])p[k]=Math.max(24,Math.round(p[k]*.79));
   const key={S:'set',MB:'block',OH:'attack',OP:'attack',L:'receive'}[p.pos];
   p[key]=Math.min(69,Math.max(p[key],58+p.id%6));
  }
  delete s.newIntake;
 }
}
function bonus(p){const base={S:{set:6,mental:2},OH:{receive:4},MB:{block:6},OP:{attack:4},L:{receive:10,set:2,mental:2}}[p.pos]||{};return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,v]));}
function adjust(p){const out={...p};for(const [k,v] of Object.entries(bonus(p)))out[k]=Math.min(110,out[k]+v);return out;}
function attack(p,t){const v=p.pos==='MB'&&['quick','backA','slide'].includes(t)?7:p.pos==='OH'&&['left','pipe'].includes(t)?4:p.pos==='OP'&&['right','pipe'].includes(t)?3:0;return {...p,attack:Math.min(110,p.attack+v)};}
const api={names,roles,strengths,apply,bonus,adjust,attack};root.WonderRoster=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
