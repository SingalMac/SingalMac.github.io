// v92 saved automatic first-game assistance as a preference. Only resume explicit choices.
let slowCall=false;
try{slowCall=localStorage.getItem('wd-call-assist-93')==='yes'}catch{}
function paintPace(){
 const btn=$('paceChoice');btn.textContent=slowCall?'작전 4초':'작전 2초';
 btn.setAttribute('aria-pressed',String(slowCall));
 btn.setAttribute('aria-label',slowCall?'작전 선택 4초, 누르면 2초로 변경':'작전 선택 2초, 누르면 4초로 변경');
}
function noteRally(event,p){
 const m=s.matchStats;
 if(!m)return;
 const book=m.scout??={partial:!!(s.score[0]+s.score[1]||s.setNo>1),side:[0,0],breaks:[0,0],routes:{},points:[]};
 if(event==='attack'&&p.tactic){
  const row=book.routes[p.tactic]??=[0,0];row[1]++;if(p.outcome==='kill')row[0]++;
 }
 if(event!=='point')return;
 const item=s.serve?book.breaks:book.side;
 item[1]++;if(p.won)item[0]++;
 book.points.push({set:s.setNo,won:p.won,serve:s.serve});
}
function readBench(){
 const b=s.matchStats?.scout,attacks=PatternBook.summary(s.enemyHistory||[]),blocks=PatternBook.blocks(s);
 const lanes=['왼쪽','중앙','오른쪽'];
 function lean(info,mode){
  const counts=PatternBook.lanes.map(k=>info.counts[k]);
  const pick=mode==='block'?Math.max(...counts):Math.min(...counts);
  if(info.total<3||counts.filter(v=>v===pick).length!==1)return '';
  const name=lanes[counts.indexOf(pick)];
  return mode==='block'?('상대 공격 '+info.total+'회 중 '+pick+'회가 '+name+'이에요. 그쪽에 블록을 모아 보세요.'):(name+'에 뜬 상대 블로커가 가장 적어요. 연결이 좋으면 그쪽을 노려 보세요.');
 }
 const advice=[lean(attacks,'block'),lean(blocks,'attack')].filter(Boolean);
 return '<section class="rally-book"><h2 tabindex="-1" autofocus>원더고 작전판</h2>'+(b?.partial||(!b&&(s.score[0]+s.score[1]||s.setNo>1))?'<small>새 기록은 업데이트 이후 랠리부터 집계해요.</small>':'')+'<p>'+(advice.join(' ')||'서브는 위쪽 세 칸이 후위, 아래쪽이 전위예요. 수비할 때는 같은 방향을 두 번 누르면 짧은 공까지 대비해요.')+'</p>'+rallyRates92(b)+
 '<p>기본은 실시간 2초예요. 코트 위 작전 버튼으로 4초를 선택하면 지시 시간에만 반속도로 진행돼요.</p></section>';
}
$('paceChoice').onclick=()=>{slowCall=!slowCall;paintPace();try{localStorage.setItem('wd-call-assist-93',slowCall?'yes':'no')}catch{}};
$('benchRead').onclick=()=>showPatternRead();
paintPace();

function rallyRates92(b){
 const rates=(name,pair,label)=>{const [w,n]=pair||[0,0];return '<div><b>'+name+'</b><strong>'+(n?Math.round(100*w/n)+'%':'—')+'</strong><small>'+label+' '+n+'회 중 '+w+'점</small></div>'};
 const pts=(b?.points||[]).filter(p=>p.set===s.setNo);
 const routes=E.tactics.filter(t=>b?.routes[t.id]).sort((a,c)=>b.routes[c.id][1]-b.routes[a.id][1]);
 return '<div class="rally-rates">'+rates('사이드아웃',b?.side,'리시브')+rates('브레이크',b?.breaks,'우리 서브')+'</div>'+
 (pts.length?'<h3>'+s.setNo+'세트 득점 흐름</h3><div class="run-chart">'+pts.map(p=>'<span class="'+(p.won?'won':'lost')+'">'+(p.won?'우리':'상대')+'</span>').join('')+'</div>':'')+
 (routes.length?'<h3>우리 공격별 득점 / 시도</h3>'+routes.map(t=>{const [w,n]=b.routes[t.id];return '<div class="route-row"><span>'+t.name+'</span><meter min="0" max="'+n+'" value="'+w+'"></meter><b>'+w+' / '+n+'</b></div>'}).join(''):'');
}
function reviewStats92(){
 const b=s.matchStats?.scout;
 if(!b?.points?.length)return '';
 return '<details class="reviewStats92"><summary>전술 복기 · 서브와 공격별 득점</summary><section class="rally-book">'+(b.partial?'<small>기록 시작 이후 랠리만 집계했습니다.</small>':'')+rallyRates92(b)+'</section></details>';
}
