(()=>{
 if(new URLSearchParams(location.search).get('mode')!=='test')return;
 const key='wd-trial-events-1';
 const day=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)};
 let t;
 try{t=JSON.parse(localStorage.getItem(key))}catch{}
 t??={id:crypto.randomUUID().slice(0,8),day:day(),seq:0,start:0,finish:0,grow:0,d1:0,answer:0};
 function persist(){t.seq++;try{localStorage.setItem(key,JSON.stringify(t))}catch{}}
 function mark(event){
  if(document.hidden&&!event)return;
  if(day()-t.day===1)t.d1=1;
  if(event==='start')t.start=Math.max(t.start,s.matches+1);
  if(event==='finish')t.finish=s.matches;
  if(event==='grow')t.grow=1;
  persist();
 }
 function code(){return ['WD1',t.id,t.seq,t.start,t.finish,t.grow,t.d1||Number(day()-t.day>=2)*2,t.answer].join('-')}
 window.Trial={mark,code};
 document.addEventListener('visibilitychange',()=>mark());window.addEventListener('pageshow',()=>mark());mark();
 document.addEventListener('click',e=>{
  if(!e.target.closest('[data-trial]'))return;
  openModal(`<section class="vb-settings"><header><small>배구독스 · 체험 후기</small><h2>전체 커리어가 3,900원이라면?</h2></header>
  <p>전국고교선수권부터 왕중왕전까지 한 번에 여는 가격이에요. 결제는 없어요.</p>
  <div class="vb-setting-rows">${['구매할래요','아직 모르겠어요','구매하지 않을래요'].map((x,i)=>`<button data-answer="${i+1}"><b>${x}</b><i></i></button>`).join('')}</div>
  <p>시작·완료 경기 수, 육성 여부, 다음 날 접속 여부와 답변은 이 브라우저에만 저장돼요. 아래 코드를 복사해 직접 전달해 주세요.</p>
  <input id="trialCode" aria-label="결과 코드" readonly style="width:100%;padding:10px;font-size:15px;background:white;color:#203752;border:1px solid #abc;border-radius:9px">
  <button class="primary" id="trialCopy">결과 코드 복사</button></section>`);
  const box=$('trialCode'),copy=$('trialCopy');
  function refresh(){
   box.value=code();copy.textContent='결과 코드 복사';
   document.querySelectorAll('[data-answer]').forEach(b=>{
    const on=Number(b.dataset.answer)===t.answer;b.setAttribute('aria-pressed',String(on));b.querySelector('i').textContent=on?'✓':'';
    b.onclick=()=>{t.answer=on?0:+b.dataset.answer;persist();refresh()};
   });
  }
  refresh();box.onclick=()=>box.select();
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(box.value);copy.textContent='복사했어요'}catch{box.select();copy.textContent='선택된 코드를 직접 복사해 주세요'}};
 });
})();
