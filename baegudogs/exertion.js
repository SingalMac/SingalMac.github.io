(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),costs={serve:.55,receive:.35,set:.30,attack:.85,block:.55,dig:.45};
function state(){return {value:100,band:'ready',label:'양호',pace:1}}
function penalties(p){const v=state(p).value,loss=Math.max(0,70-v)*.30+Math.max(0,50-v)*.20;return {attack:loss,receive:loss,set:loss,block:loss,serve:loss*.8,mental:loss*.45};}
function adjust(p){if(!p)return p;const copy={...p};for(const [k,loss] of Object.entries(penalties(p)))if(Number.isFinite(p[k]))copy[k]=clamp(p[k]-loss,0,110);return copy;}
function spend(){return false}
function recoverBench(){}
const api={state,penalties,adjust,spend,recoverBench,costs};root.Exertion=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
