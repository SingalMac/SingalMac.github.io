// The simulation restarts at a serve. Keep its score and all counters at the same boundary.
function openCheckpoints(key,storage,notify){
 const backup=key+'-previous';
 let base=null,blocked=false,recovered=false,warning='';
 function parse(raw){
  try{
   const v=JSON.parse(raw);
   if(v?.v!==1||!Array.isArray(v.players)||v.players.length<6||!Array.isArray(v.lineup)||v.lineup.length!==6)return null;
   if(new Set(v.lineup).size!==6||!v.lineup.every(id=>v.players.some(p=>p?.id===id)))return null;
   return v;
  }catch{return null}
 }
 function message(t){if(t!==warning){warning=t;notify(t)}}
 function load(){
  try{
   const store=storage();base=store.getItem(key);
   const current=parse(base);if(current)return current;
   const previous=store.getItem(backup),prior=parse(previous);
   if(prior){recovered=true;message('이전 자동 저장 기록으로 복구했습니다.');return prior}
   if(base!==null||previous!==null){blocked=true;message('저장 기록을 읽지 못해 원본을 보존했습니다. 현재 진행은 저장되지 않습니다.')}
  }catch{blocked=true;message('기기 저장소에 접근할 수 없어 진행 상황이 저장되지 않습니다.')}
  return null;
 }
 function commit(state,settings,inFlight){
  if(blocked)return false;
  try{
   const store=storage();
   if(store.getItem(key)!==base){
    blocked=true;message('다른 창에서 기록이 바뀌어 저장을 멈췄습니다. 새로고침하면 최신 기록이 열립니다.');return false;
   }
   if(!inFlight){
    const raw=JSON.stringify(state);
    if(raw!==base){
     const prev=parse(base);
     if(prev&&(prev.matches!==state.matches||prev.club?.day!==state.club?.day||prev.club?.school?.year!==state.club?.school?.year||prev.started!==state.started||!store.getItem(backup))){
      try{store.setItem(backup,base)}catch{}
     }
     try{store.setItem(key,raw)}catch(err){
      if(err.name!=='QuotaExceededError'||!prev||!store.getItem(backup))throw err;
      store.removeItem(backup);store.setItem(key,raw);
     }
     base=raw;
    }
    if(!recovered)message('');
   }
   const opts=JSON.stringify(settings);
   if(store.getItem(key+'-settings')!==opts)store.setItem(key+'-settings',opts);
   return !inFlight;
  }catch{message('저장 실패 · 기기 저장 공간을 확인하세요. 화면을 닫으면 최근 진행이 사라질 수 있어요.');return false}
 }
 return {load,commit};
}
function checkpointNotice(message){
 let note=document.getElementById('saveNotice92');
 if(!message){note?.remove();return}
 if(!note){note=document.createElement('button');note.id='saveNotice92';note.type='button';note.setAttribute('aria-live','polite');document.body.append(note)}
 note.textContent=message+'　×';note.onclick=()=>note.remove();
}
