(function(root){
'use strict';
function create({ImageType=root.Image,limit=40,concurrency=4,timeout=12000}={}){
 const entries=new Map(),queue=[];let active=0;
 function trim(){for(let [src,e] of entries){if(entries.size<=limit)break;if(e.done)entries.delete(src);}}
 function pump(){while(active<concurrency&&queue.length){let job=queue.shift();active++;job();}}
 function load(src){if(!src||!ImageType)return Promise.resolve(true);let old=entries.get(src);if(old){entries.delete(src);entries.set(src,old);return old.promise;}
  let resolve,e={done:false,image:null,promise:new Promise(r=>resolve=r)};entries.set(src,e);
  queue.push(()=>{let img=e.image=new ImageType(),finished=false,timer;
   const finish=ok=>{if(finished)return;finished=true;clearTimeout(timer);img.onload=img.onerror=null;e.done=true;if(!ok)entries.delete(src);resolve(ok);active--;trim();pump();};
   img.onload=()=>{if(img.decode)img.decode().then(()=>finish(true),()=>finish(false));else finish(true);};img.onerror=()=>finish(false);timer=setTimeout(()=>finish(false),timeout);img.src=src;
  });pump();return e.promise;
 }
 function warm(paths){return Promise.all([...new Set(paths)].map(load));}
 return{warm,load,has:src=>!!entries.get(src)?.done,size:()=>entries.size};
}
const api=create();api.create=create;if(typeof module!=='undefined')module.exports=api;else root.ImageCache=api;
})(typeof window!=='undefined'?window:globalThis);
