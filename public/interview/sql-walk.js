export function table({columns,rows},title,esc){
  return `<div class="ig-table" tabindex="0"><table><caption>${esc(title)}</caption>
    <thead><tr>${columns.map(s=>'<th scope="col">'+esc(s)+'</th>').join('')}</tr></thead>
    <tbody>${rows.map(row=>'<tr>'+row.map(v=>'<td>'+(v===null||v==='NULL'?'<i>NULL</i>':esc(v))+'</td>').join('')+'</tr>').join('')}</tbody>
  </table>${rows.length?'':'<p>No rows</p>'}</div>`;
}

export function walkthrough(root,frames,esc){
  const $=s=>root.querySelector(s);
  const names=['Input','Work through it','Output'];
  root.innerHTML=`<section class="sq-walk" aria-label="Visual dry run" tabindex="0">
    <div class="ig-strip"><strong>Visual dry run</strong><span class="small"></span></div>
    <div class="sq-path">${names.map((name,i)=>`<button>${i+1}. ${name}</button>`).join('')}</div>
    <div class="sq-scene" aria-live="polite"></div>
    <div class="ig-strip"><button class="btn sq-back">\u2190 Back</button><button class="btn sq-play">Play</button><button class="btn dark sq-next">Next step \u2192</button></div>
  </section>`;
  const tabs=[...root.querySelectorAll('.sq-path button')];
  let step=0,timer;
  function stop(){
    clearInterval(timer);timer=null;
    $('.sq-play').textContent='Play';
  }
  function show(i){
    step=Math.min(2,Math.max(i,0));
    if(step===2)stop();
    const [text,[columns,...rows]]=frames[step];
    $('.sq-scene').innerHTML=`<p>${esc(text)}</p>${table({columns,rows},step===2?'Expected result':step===1?'Intermediate rows':'Example rows',esc)}`;
    $('.sq-walk .small').textContent=`Step ${step+1} of 3`;
    tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===step));
    $('.sq-back').disabled=!step;
    $('.sq-next').textContent=step===2?'Replay \u21ba':'Next step \u2192';
  }
  const select=i=>{stop();show(i)};
  tabs.forEach((b,k)=>b.onclick=()=>select(k));
  $('.sq-back').onclick=()=>select(step-1);
  $('.sq-next').onclick=()=>select((step+1)%3);
  $('.sq-play').onclick=()=>{
    if(timer)return stop();
    if(step===2)show(0);
    $('.sq-play').textContent='Pause';
    timer=setInterval(()=>show(step+1),6500);
  };
  $('.sq-walk').onkeydown=e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){
      e.preventDefault();
      select(step+(e.key==='ArrowRight'?1:-1));
    }
  };
  show(0);
  return stop;
}
