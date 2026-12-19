// Store only completed rallies. The point simulation owns the score and all random draws.
const Moments=(()=>{
 const lanes={left:'왼쪽',middle:'중앙',right:'오른쪽',short:'짧은 공',deep:'깊은 공'};
 const who=id=>s.players.find(p=>p.id===id);
 const live=()=>s.club?.career?.live;
 const prev=(c,id)=>(c.history||[]).find(r=>r.opp===id&&r.round!=='연습경기');
 const rematch=(c,id)=>{
  const r=prev(c,id);
  if(!r||c.live?.practice)return '';
  return (r.win?'다시 만난 상대':'설욕전')+' · '+r.round+' '+r.sets.join('–')+(r.win?' 승':' 패')
 };
 function scout(c,id){
  const r=prev(c,id),v=c.rivals[id];if(!r||!v)return '';
  const tactic=(id>=4&&c.season>1?'올해는 '+Club.opponent(s).tag+'에 집중해. ':'')+(v.watch?'지난번엔 '+lanes[v.watch]+' 공격이 많았어. 첫 공은 다르게 가 보자.':Club.opponent(s).detail.split('·').at(-1).trim());
  const close=r.decider;
  return '<section class="film-room rival87"><div><b>'+rematch(c,id)+'</b><span>'+v.wins+'승 '+v.losses+'패</span></div><p>'+(close?'마지막 세트 '+close.join('–')+'. ':'')+tactic+'</p></section>'
 }
 function deciding(us){
  const i=us?0:1;
  return s.sets[i]===2&&s.score[i]+1>=(s.targetPoints||5)&&s.score[i]>s.score[1-i]&&!live()?.practice
 }
 let streak=0,shot=null,play={},headline='',tag='';
 function reset(){streak=0;shot=null;start()}
 function start(){play={};headline=tag=''}
 function link(id,source){
  play={pass:id,source};
  if(source==='dig')play.dig=id;
 }
 function touch(event,d){
  if(event==='dig'&&d.success)play.dig=d.playerId;
  if(event==='receive'&&!d.error)play.pass=d.playerId;
  if(event==='attack'&&d.outcome==='kill')Object.assign(play,{id:d.playerId,setter:d.setterId,key:'attack',verb:'공격 득점'});
  if(event==='serve'&&d.ace)Object.assign(play,{id:d.playerId,key:'serve',verb:'서브 에이스'});
  if(event==='block'&&d.outcome==='block')Object.assign(play,{id:d.playerId,key:'block',verb:'블로킹 득점'})
 }
 function rivalAttack(slot,outcome){
  const m=live();if(!m||m.practice)return;
  const no=[12,8,5,17,10,2][slot],kills=m.oppKills??={};
  if(outcome==='kill')kills[no]=(kills[no]||0)+1;
  if(outcome==='block'&&kills[no]>=2&&kills[no]===Math.max(...Object.values(kills)))play.ace=no
 }
 function settle(us,score){
  const m=live();if(!m||m.practice)return;
  const a=m.story??={miss:{},run:0};
  const called=s.coachEffect?.targetId;
  if(!us&&s.mistake)a.miss[s.mistake]=s.setNo;
  const p=who(play.id),helper=who(play.dig||play.pass),setter=who(play.setter);
  const lost=a.run,back=us&&lost>=3;
  a.run=us?0:a.run+1;streak=a.run;
  if(us&&p){
   const lifted=called&&[p.id,helper?.id,setter?.id].includes(called);
   headline=play.ace?'에이스 봉쇄':lifted?'호명에 응답!':back?'연속 실점 끝':play.key==='block'?'완벽 차단':play.key==='serve'?'서브 에이스':play.dig?'디그 후 역습':'';
   tag=lifted?who(called)?.name:p.name;
   const chain=[];
   if(play.key==='attack'){
    if(helper)chain.push(helper.name+(play.dig?' 디그':play.source==='cover'?' 커버':' 리시브'));
    if(setter&&setter!==p)chain.push(setter.name+' 토스')
   }
   chain.push(p.name+' '+play.verb);
   const text=chain.join(' → ');
   const key=play.key,old=prev(s.club.career,m.opp),prior=old?.skills?.[p.id];
   const gain=prior?.name===p.name?p[key]-prior[key]:0;
   const scorer=lifted?who(called):a.miss[p.id]?p:helper&&a.miss[helper.id]?helper:setter&&a.miss[setter.id]?setter:null;
   const final=deciding(true);
   const weight=(final?12:0)+(play.ace?6:0)+(lifted?7:scorer?5:0)+(gain>0?3:0)+(back?3:0)+(play.dig?2:0);
   const note=play.ace?'상대 최다 공격 득점자 '+play.ace+'번을 가로막았다. “봤지? 이번엔 손끝에 걸렸어.”':scorer&&a.miss[scorer.id]?a.miss[scorer.id]+'세트에 실수했던 '+scorer.name+'. '+(lifted?'“감독님이 제 이름 부르실 때, 또 혼날 줄 알았어요.”':'“아까 놓친 공, 계속 생각났거든요. 이제 이 공 생각할래요.”'):
     gain>0?p.name+'의 '+({attack:'공격',serve:'서브',block:'블로킹'})[key]+' '+prior[key]+' → '+p[key]+'. 지난 맞대결 이후 쌓아 온 훈련이 한 점이 됐다.':
     back?'연속 '+lost+'실점을 끊은 한 점.':'';
   if(!a.best||weight>=a.best.weight)a.best={weight,text,note,at:s.setNo+'세트 '+score.join('–')};
   if(scorer)delete a.miss[scorer.id];
   if(play.ace||lifted||back||scorer){
    const line=play.ace?play.ace+'번 잡았다! '+p.name+', 타이밍 딱 맞았어!':lifted?tag+'! 그래, 그거야!':back?'끊었다! 이제 우리 서브야.':scorer.name+'! 아까 그 공은 이제 잊어!';
    expressCoach({pose:'cheer',line,bad:false,symbol:'★'},2500);
   }
  }else if(!us&&streak>=2){
   headline=streak+'연속 실점';
   if(streak===2||streak===4)expressCoach({pose:'shout',line:streak===2?'서로 보고, 공 받을 사람부터 불러!':'한 점만 끊자. 첫 터치 높게!',bad:false,symbol:'!'},2400)
  }
  if(deciding(us)){
   a.decider=score;
   a.last=us&&p?p.name+' · '+play.verb:us?'상대 범실로 경기 종료':'';
  }
  if(score[us?0:1]>=(s.targetPoints||5)&&Math.abs(score[0]-score[1])>=2)a.run=0;
 }
 function finish(m,r){
  if(!m||m.practice||!r)return;
  const a=m.story||{},old=prev({history:s.club.career.history.slice(1)},m.opp);
  r.skills=Object.fromEntries(s.players.map(p=>[p.id,{name:p.name,serve:p.serve,block:p.block,attack:p.attack}]));
  r.decider=a.decider;r.lastPlay=a.last;
  const line=old?(old.win?r.win?'다시 지켜낸 승리':'지난 승리 뒤의 패배':r.win?'설욕 성공':'다시 만난 벽')+' · '+Club.opponents[m.opp].name+' '+old.sets.join('–')+' → '+r.sets.join('–'):'';
  const best=a.best;
  if(best&&!best.note){
   best.note=r.revenge?'“저번엔 쟤들 세리머니 끝날 때까지 여기 서 있었잖아.” 이번엔 우리가 먼저 서로에게 달려갔다.':
    !r.win&&a.decider&&Math.abs(a.decider[0]-a.decider[1])===2?'“감독님, 이 장면 지우지 마세요. 다음에 저 팀 만나면 여기서부터 볼래요.”':
    r.win&&r.title?'“내년에도 이 공 올려 줄 거죠?” 선배가 웃으며 후배의 손을 꼭 잡았다.':
    !r.win?'기록지 귀퉁이에 누군가 별을 그렸다. “내일은 이거 한 번 더 맞춰 보자.”':'';
  }
  r.memory={line,best};
 }
 function memory(x){
  if(!x)return '';
  const b=x.best;
  if(!x.line&&!b)return '';
  return '<aside class="memory87">'+(x.line?'<strong>'+x.line+'</strong>':'')+(b?'<small>'+b.at+'</small><b>'+b.text.split(' → ').map(v=>'<i>'+v+'</i>').join(' → ')+'</b>'+(b.note?'<span>'+b.note+'</span>':''):'')+'</aside>'
 }
 function cue(kind,point){
  if(!reduced)shot={kind,point,start:gameNow()};
  const note=CourtFX.note;
  if(kind==='dig'){note(360,.045,.105,0,720);note(690,.028,.12,.07,990)}
  if(kind==='wall'){note(178,.09,.14,0,68,'triangle');note(130,.06,.1,.05,55)}
  if(kind==='drive')note(112,.066,.17,0,43);
 }
 function paint(t){
  if(!shot||reduced)return;
  const {kind,point,start}=shot,wall=kind==='wall',dig=kind==='dig',u=(t-start)/(dig?760:wall?800:680);
  if(u>=1){shot=null;return}
  const p=project(point.x,point.y,point.z||0),r=Math.min(W,H)*.125;
  ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=.84*Math.min(1,(1-u)/.7);ctx.lineCap='round';
  if(wall){
   for(let i=-2;i<=2;i++){
    const x=i*r*.34,y=r*(.45+u*.55-.08*Math.abs(i));
    ctx.fillStyle='#35c9e35c';ctx.fillRect(x-r*.15,-y,r*.30,y*1.45);
    ctx.strokeStyle='#cbffff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-r*.14,-y+4);ctx.lineTo(x,-y);ctx.lineTo(x+r*.14,-y+4);ctx.stroke()
   }
  }else if(dig){
   ctx.strokeStyle='#88ffff';ctx.lineWidth=2.4;
   for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(0,4-i*7-u*12,r*(.28+u),r*(.1+.22*u),0,.15,Math.PI-.15);ctx.stroke()}
  }else{
   const dest=project(point.end.x,point.end.y,0);ctx.rotate(Math.atan2(dest.y-p.y,dest.x-p.x));
   for(const sign of [-1,1]){ctx.fillStyle='#ffdb67';ctx.beginPath();ctx.moveTo(r*u,sign*5);ctx.lineTo(r*(u+.84),sign*10);ctx.lineTo(r*u,sign*9);ctx.fill()}
  }
  ctx.restore()
 }
 function scale(a,t){
  if(!a?.dramatic||reduced)return 1;
  const f=(t-a.start)/a.duration;
  return f<.06||f>.9?1:.47+.36*Math.pow((f-.48)/.42,2)
 }
 return {link,rivalAttack,start,reset,settle,finish,touch,deciding,rematch,memory,scout,cue,paint,scale,
  get slump(){return streak>=2?.68:.43},get headline(){return headline},get tag(){return tag}}
})();
