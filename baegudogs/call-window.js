(function(root){
'use strict';
const duration=2000;
function open(kind,now,extra={}){return {...extra,kind,start:now,end:now+duration,total:duration,remaining:duration,closed:false};}
function visible(d,now){return !!d&&!d.closed&&now>=d.start&&now<d.end;}
const api={duration,open,visible};root.CallWindow=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
