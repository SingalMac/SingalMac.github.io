(function(root){
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const distance=(a,b)=>Math.hypot((b.x-a.x)*9,(b.y-a.y)*18,((b.z||0)-(a.z||0))*9);
// Game-scale timing: contact geometry and pass quality determine pace, not a beat timer.
function reception(a,b,q=75,source='receive',practice=1){
 const d=distance(a,b),broken=q<48,cover=source==='cover';
 const normal=cover?clamp(510+d*25,560,900):clamp(650+d*35+(85-q)*5+(broken?280:0),720,1500);
 const duration=Math.round(normal+(practice>1?650:0));
 return {duration,window:Math.min(practice*1000,duration),height:cover?.13:broken?.36:q<70?.28:.19,label:cover?'커버! 다시 연결':broken?'높게 살려!':q>=80?'빠른 전환!':'연결 준비'};
}
function set(t,q=75,manual=true){
 const quick=t==='quick'||t==='backA',high=!manual||q<55;
 const duration=quick?210:t==='slide'?390:t==='pipe'?480:(t==='tip'||t==='push')?430:high?980:q<75?730:540;
 return {duration:duration+(quick?Math.max(0,75-q)*2:Math.max(0,70-q)*3),height:quick?.025:high?.31:t==='pipe'?.16:.12,label:quick?'속공!':high?'높은 공, 준비!':'도움닫기!'};
}
function flight(kind,a,b,power=80){const d=distance(a,b),speed=kind==='tip'?6.2:kind==='push'?10.5:kind==='serve'?18+power*.045:19+power*.07;return Math.round(clamp(d/speed*1000,kind==='tip'?460:180,kind==='serve'?1050:kind==='tip'||kind==='push'?980:520))}
function breakTime(touches,clutch=false,roll=.5,highlight=false){
 const long=touches>=5;
 // The last 180 ms of the portrait fade over the existing regroup animation.
 const celebrate=highlight?(long?1920:clutch?1670:1420):(long?1050:clutch?950:650);
 const regroup=highlight?(long?340:240):(long?850:420);
 return {reaction:130,celebrate,regroup,ready:Math.round(650+roll*400+(clutch?300:0)),serve:Math.round(550+roll*650+(clutch?350:0))}}
function sample(anim,f){f=clamp(f,0,1);return {x:anim.from.x+(anim.to.x-anim.from.x)*f,y:anim.from.y+(anim.to.y-anim.from.y)*f,z:(anim.from.z||0)+((anim.to.z||0)-(anim.from.z||0))*f+4*f*(1-f)*anim.height}}
root.Rhythm={distance,reception,set,flight,breakTime,sample};if(typeof module!=='undefined')module.exports=root.Rhythm;
})(typeof window!=='undefined'?window:globalThis);
