
(function(){
 var M=window.__H2_ASSETS||{};
 function lookup(p){ if(!p||typeof p!=='string')return null; var k=p.replace(/^\.\//,'').split('?')[0]; return M[k]||null; }
 window.__h2A=function(p){return lookup(p)||p;};
 // img src interception (covers Image() preloads)
 try{
  var desc=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
  Object.defineProperty(HTMLImageElement.prototype,'src',{
   get:function(){return desc.get.call(this);},
   set:function(v){desc.set.call(this,lookup(v)||v);},
   configurable:true,enumerable:true});
 }catch(e){}
 function fixStyle(el){
  var s=el.getAttribute&&el.getAttribute('style'); if(!s||s.indexOf('assets/')<0)return;
  var ns=s.replace(/url\((['"]?)(assets\/[^'")]+)\1\)/g,function(m,q,p){var d=lookup(p);return d?'url("'+d+'")':m;});
  if(ns!==s)el.setAttribute('style',ns);
 }
 function scan(root){
  if(!root||root.nodeType!==1)return;
  if(root.tagName==='IMG'){var src=root.getAttribute('src');var d=lookup(src);if(d)root.setAttribute('src',d);}
  fixStyle(root);
  if(root.querySelectorAll){
   root.querySelectorAll('img[src]').forEach(function(img){var d=lookup(img.getAttribute('src'));if(d)img.setAttribute('src',d);});
   root.querySelectorAll('[style*="assets/"]').forEach(fixStyle);
  }
 }
 var mo=new MutationObserver(function(muts){
  muts.forEach(function(m){
   if(m.type==='attributes'){scan(m.target);}
   m.addedNodes&&m.addedNodes.forEach(scan);
  });
 });
 function start(){scan(document.documentElement);mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','style']});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
 // fetch interception (audio)
 if(window.fetch){var of=window.fetch;window.fetch=function(input,init){
   var url=typeof input==='string'?input:(input&&input.url);
   var d=lookup(url); if(d)return of.call(this,d,init);
   return of.apply(this,arguments);};}
})();
