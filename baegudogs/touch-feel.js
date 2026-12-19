(function(root){
'use strict';
let available=typeof navigator!=='undefined'&&typeof navigator.vibrate==='function';
function tap(kind,enabled=true){if(!enabled||!available)return false;try{const ok=navigator.vibrate(kind==='skill'?[18,20,26]:kind==='cancel'?7:12);if(ok===false)available=false;return ok!==false}catch{available=false;return false}}
root.TouchFeel={tap,supported:()=>available};if(typeof module!=='undefined')module.exports=root.TouchFeel;
})(typeof window!=='undefined'?window:globalThis);
