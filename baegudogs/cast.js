// Original miniature court cast. A look follows a roster ID, not a rotation slot.
const CourtCast=(()=>{
 const ink='#181729',cream='#ffe0bb',tan='#d88956',heads=new Map();
 // hair silhouette, base, highlight, trim, height, stance width, skin
 const looks=[
 ['pony','#302435','#63445d','#8ef2c8',.96,.96],
 ['crop','#993a27','#eb8045','#fff2b2',1.01,1.12],
 ['bob','#1a2034','#445177','#eda5ee',1.085,.97],
 ['flare','#cc1e24','#ff6341','#ffb33c',1.035,1],
 ['twins','#502927','#a85332','#ff7651',1,1.04,tan],
 ['braid','#30384a','#8795b4','#e1e8f4',1.10,.94],
 ['wave','#7b4633','#c5824e','#fee598',.98,1],
 ['buns','#22284f','#4f5a99','#ffbe7c',1.04,1],
 ['sweep','#21243a','#515879','#ffdb74',.94,.97],
 ['knot','#733925','#bd6638','#ffc936',.98,1,'#f1a568'],
 ['spike','#202030','#4a4965','#ff6849',1.02,1.08],
 ['curl','#3c222c','#844535','#fff0be',1.045,1,'#b76440'],
 ['crop','#e76988','#ffafae','#4be4bc',.90,1.04],
 ['lob','#202748','#485a92','#ffba25',.92,.96]
 ];
 const homeLooks=[
 ['crop','#863222','#dc7146','#ffbd76'],
 ['pony','#211a23','#51404a','#c6ebcb'],
 ['braid','#261d24','#634947','#bacfbf'],
 ['flare','#9d2828','#ef5949','#ffc133'],
 ['bob','#191822','#473947','#bee9c5'],
 ['knot','#292639','#77758d','#ece5e2']
 ];
 const kits=[['#488cf0','#183d90'],['#fa5a56','#aa2442'],['#a0cc42','#386f45'],['#ffae33','#af511d'],['#9666d7','#53338d'],['#ef5590','#942b57'],['#239cad','#14425c'],['#4c5371','#19243b']];
 const away=[[8,3,9,1,10,4],[7,4,6,5,13,8],[10,2,3,11,1,12],[6,8,5,4,9,2],[4,9,2,7,6,3],[8,10,1,6,9,4],[3,5,8,1,4,7],[1,13,4,10,2,6]];
 function identity(p,slot,team){
  const id=p?(p.lookId||p.id):away[team][slot],look=[...(looks[id-1]||looks[0])];if(p&&homeLooks[id-1])look.splice(0,4,...homeLooks[id-1]);if(p?.pin)look[3]=School.colors[p.pin];
  const role=p?p.pos:['OH','OH','MB','OP','S','L'][slot],libero=role==='L';
  const kit=p?(libero?['#ffba48','#c95932']:School.kits[s.club.school?.kit||0].slice(1)):libero?['#fff8ec',kits[team][0]]:kits[team];
  return {id,look,role,kit,home:!!p,front:!p,no:p?p.no:[12,8,5,17,10,2][slot]};
 }
 // These original poses share a 320px baseline and already contain the face.
 const poses=Array.from({length:16},(_,i)=>{const im=new Image();im.src=__bdA('assets/characters/athlete-'+String(i).padStart(2,'0')+'.png');return im});
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
 const pins=[[160,84],[148,77],[160,78],[145,86],[162,97],[139,56],[159,83],[160,86],[155,64],[145,66],[160,68],[157,72],[157,78],[137,66],[164,83],[156,74]];
 // Anchors follow each whole-body drawing. Numbers move with the jersey.
 const shirts=[[164,178,0],[141,171,-.35],[173,173,.35],[139,191,.51],[164,181,0],[160,165,-.12],[163,174,0],[158,176,0],[151,188,0],[141,173,-.32],[175,180,.32],[129,197,.48],[159,177,0],[151,158,-.24],[171,173,0],[156,174,0]];
 function trim97(c,cast,k){
  const [x,y,angle]=shirts[k],guest=cast.front&&!cast.home;
  const [base]=cast.kit;
  c.save();c.translate(x,y);c.rotate(angle);
  const narrow=[3,6,11,14].includes(k),w=narrow?23:27;
  if(cast.home&&base==='#322e49'){
    c.strokeStyle='#c6e5ce';c.lineCap='round';c.lineWidth=8;
    for(const side of [-1,1]){c.beginPath();c.moveTo(side*(w-3),-16);c.lineTo(side*(w+4),-5);c.stroke()}
  }
  const pale=rgb(base).reduce((v,n)=>v+n,0)>405;
  c.lineWidth=5;c.lineJoin='round';c.strokeStyle=guest?'#ffffffbb':'#fff6cc';
  for(const side of [-1,1]){
   c.beginPath();c.moveTo(side*(w-3),-12);c.lineTo(side*(w-9),-6);c.lineTo(side*(w-4),-6);c.stroke();
   c.strokeStyle=guest?'#ffffffbb':'#fff6cc';
  }
  c.textAlign='center';c.textBaseline='middle';c.font='1000 '+(narrow?27:32)+'px Arial,sans-serif';
  c.lineWidth=3;c.strokeStyle=pale?'#ffffffb0':'#101b43';
  c.strokeText(cast.no,0,3,w*1.36);c.fillStyle=pale?'#101f3b':'#fffbe7';c.fillText(cast.no,0,3,w*1.36);
  c.restore()
 }
 function cheer97(c,cast){
  const [style,hair,shine,trim,,,skin=cream]=cast.look;
  const id=cast.id;
  c.save();c.translate(152,103);c.lineCap='round';c.lineJoin='round';
  function oval(x,y,w,h,fill,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,7);c.fillStyle=fill;c.fill()}
  function path(d,fill,stroke,width=3){
   const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  }
  oval(0,-1,46,22,skin);
  for(const i of [-1,1]){
   oval(i*36,13,11,6,'#ff785f77',i*.16);
   c.save();c.scale(i,1);
   if(id%3===0||id%3===1&&i===1){
    oval(18,-1,7,11,ink);oval(16,-5,2.8,3,'white');oval(20,4,2.2,2,shine);
   }else path('M9 1Q18 -12 28 0',null,ink,5);
   if(id%3===0)path('M9 -13L27 -19',null,hair,4);
   c.restore()
  }
  if(id%3===0)path('M-11 13 Q-2 22 12 10',null,ink,4);
  else{
   path('M-14 11Q0 14 14 11Q12 29 0 29Q-12 29 -14 11Z','#872440',ink,3);
   path('M-8 23 Q0 17 8 23 Q0 32 -8 23','#ff9988');
   path('M-11 13Q0 15 11 13L9 17H-9Z','#fffefa');
  }
  path('M-46 -29 Q-14 -32 1 -53 Q15 -27 47 -30 Q9 -36 0 -68 Q-23 -36 -46 -29',shine);
  c.restore()
 }
 function frame(cast,k){
  const {id,look,kit,front}=cast,key=[id,k,cast.no,cast.home,look[3],...kit].join('/');
  if(heads.has(key))return heads.get(key);
  const im=poses[k];if(!im.naturalWidth)return null;
  const tile=document.createElement('canvas');tile.width=tile.height=320;
  const c=tile.getContext('2d');c.drawImage(im,0,0);
  const px=c.getImageData(0,0,320,320),a=px.data;
  const [style,hair,shine,trim,,,skin=cream]=look;
  const dark=rgb(hair),light=rgb(shine),tone=rgb(skin),shirt=rgb(kit[0]),shorts=rgb(kit[1]);
  for(let j=0;j<a.length;j+=4){
   if(a[j+3]<30)continue;
   const r=a[j],g=a[j+1],b=a[j+2];
   if(r>23&&r<80&&Math.abs(g-r)<15&&Math.abs(b-r)<18){
    const f=Math.max(0,Math.min(1,(r-36)/31));
    for(let n=0;n<3;n++)a[j+n]=dark[n]*(1-f)+light[n]*f;
   }else if(front?r-g>42&&g-b<22&&r>110:g-r>35&&g>b&&b>65){
    const col=(front?r>214:g>174)?shirt:shorts;
    for(let n=0;n<3;n++)a[j+n]=col[n]*Math.min(1.1,(front?r/240:g/208)+.08);
   }else if(skin!==cream&&r>185&&g>135&&g-b>24&&r-g<65){
    for(let n=0;n<3;n++)a[j+n]=tone[n]*r/255;
   }
  }
  c.putImageData(px,0,0);
  const [x,y]=pins[k];c.save();c.translate(x,y);c.lineCap='round';
  function gem(x,y,w,h,angle,color){c.beginPath();c.ellipse(x,y,w,h,angle,0,7);c.fillStyle=color;c.fill();c.strokeStyle=ink;c.lineWidth=3;c.stroke()}
  if(cast.home&&id<=6){
   const side=front?-1:1;
   if(style==='pony'){
    c.save();c.globalCompositeOperation='destination-over';
    gem(side*54,2,25,49,-side*.52,hair);gem(side*64,8,8,27,-side*.5,shine);c.restore();
    gem(side*39,-22,12,6,side*.55,trim);
   }else if(style==='braid'){
    for(let j=0;j<6;j++)gem(side*(50+Math.sin(j*.7)*9),14+j*12,11-j*.75,13,j%2?.6:-.6,hair);
    gem(side*47,83,8,4,0,trim);
   }else if(style==='bob'){
    for(const sign of [-1,1]){c.save();c.globalCompositeOperation='destination-over';gem(sign*43,18,19,36,0,hair);c.restore()}
    gem(37,-4,12,5,.6,trim)
   }else if(style==='knot'){
    gem(0,-40,24,18,0,hair);gem(-24,-16,5,17,.6,trim);
   }else{
    for(let j=-2;j<=2;j++)gem(j*19,-26+Math.abs(j)*5,11,21,.65+j*.15,j%2?hair:shine);
    if(style==='flare'){c.beginPath();c.moveTo(-46,4);c.quadraticCurveTo(0,-25,46,4);c.strokeStyle=trim;c.lineWidth=10;c.stroke()}
   }
  }else if(['twins','buns','knot'].includes(style)){
   for(const side of style==='knot'?[1]:[-1,1]){gem(side*46,-17,21,20,0,hair);gem(side*46,-22,11,5,-.4,shine);gem(side*43,-1,12,4,0,trim)}
  }else if(['flare','spike','lob'].includes(style)){
   c.beginPath();c.moveTo(-46,8);c.quadraticCurveTo(0,-23,46,6);c.strokeStyle=trim;c.lineWidth=10;c.stroke();
  }else if(['wave','curl','pony'].includes(style)){
   for(let i of [-1,1])gem(29+i*10,0,13,8,-i*.48,trim);gem(29,0,6,6,0,'#fff4ce');
  }else{for(let i=0;i<2;i++)gem(-31+i*7,3+i*10,13,4,-.55,trim)}
  c.restore();
  if(front&&(id===8||id===9)&&k===8){for(const x of [129,169]){c.beginPath();c.arc(x,125,17,0,7);c.lineWidth=4;c.strokeStyle=ink;c.stroke()}c.fillStyle=ink;c.fillRect(146,123,6,4)}
  trim97(c,cast,k);
  if(k===15&&cast.home)cheer97(c,cast);
  if(heads.size>=112)heads.delete(heads.keys().next().value);
  heads.set(key,tile);return tile;
 }
 function draw(c,cast,h,pose,t,still=false,slump=0){
  if(pose===7&&cast.home&&!cast.front)cast={...cast,front:true};
  const offset=cast.front?8:0;
  const tile=frame(cast,offset+pose)||frame(cast,offset);if(!tile)return;
  const size=h/.96;
  c.drawImage(tile,-size/2,-size*.935+slump*h*.035,size,size);
 }
 return {identity,draw};
})();
