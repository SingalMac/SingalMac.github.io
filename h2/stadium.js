'use strict';
// Timing is local to playback. No gameplay RNG is used.
window.Ballpark81=(()=>{
 const clips={"wood": [0.0, 0.665], "barrel": [0.695, 0.665], "bunt": [1.39, 0.665], "mitt": [2.085, 0.665], "step": [2.78, 0.34], "tick": [3.15, 0.34], "swing": [3.52, 0.65], "slide": [4.2, 0.92], "roar": [5.15, 3.625], "sigh": [8.805, 2.275]};
 let buffer,loading,variant=0;
 function warm(c){
  if(!c||loading||buffer||typeof fetch!=='function')return;
  loading=fetch('assets/stands81.wav').then(r=>r.arrayBuffer()).then(data=>c.decodeAudioData(data)).then(b=>buffer=b).catch(()=>{loading=null});
 }
 function play(c,name,gain=.5,delay=0,rate=1){
  if(!c||document.hidden||c.state!=='running')return;
  if(!buffer){warm(c);return}
  try{
   const src=c.createBufferSource(),vol=c.createGain(),[offset,duration]=clips[name];
   src.buffer=buffer;src.playbackRate.value=rate;
   vol.gain.value=gain;src.connect(vol).connect(c.destination);
   src.start(c.currentTime+delay,offset,duration);
  }catch{}
 }
 function call(c,type,ours,big=false,watch=false){
  const p=(...args)=>play(c,...args),pitch=[.97,1.03,1,.94,1.06][variant++%5];
  let reaction=.22;
  if(['SB','CS','HOME','TAG','RETURN','PICK','ERROR'].includes(type)){
   p('step',.37);p('step',.32,.112,1.12);p('slide',.34,.19,pitch);
   if(type!=='ERROR')p('mitt',.62,.29,type==='PICK'?.85:1.04);
   if(type==='RETURN')return;
   reaction=.38;
  }else if(type==='K'||type==='BB'){
   if(type==='K'&&!watch)p('swing',.35);
   p('mitt',type==='BB'?.48:.78,.122,pitch);
   if(type==='BB'&&!big)return;
  }else{
   const soft=type==='SAC'||type==='GB'||type==='DP';
   if(type!=='SAC')p('swing',.19,0,1.25);
   p(soft?'bunt':['HR','2B'].includes(type)?'barrel':'wood',type==='HR'?.88:soft?.51:.71,.087,pitch);
   if(['FO','SF','GB','DP','SAC'].includes(type)){
    p('mitt',.63,.49,.96);reaction=.56;
    if(type==='DP'){p('mitt',.71,.79,1.12);reaction=.84}
   }
  }
  const loud=big||['HR','HOME','TAG','DP'].includes(type);
  p(ours?'roar':'sigh',loud?.48:ours?.21:.13,reaction,loud?1:1.16);
 }
 return {warm,play,call};
})();
