import {leetcode} from './sql-leetcode.js';
import {datalemur} from './sql-datalemur.js';
import {advanced} from './sql-advanced.js';
import {drills,sessions} from './sql.js';
import {walkthrough} from './sql-walk.js';
import {starter} from './lab.js';

export const problems=[...leetcode,...datalemur,...advanced];
const phases=[
  ['leetcode','LeetCode SQL 50','Days 1–12','https://leetcode.com/studyplan/top-sql-50/'],
  ['datalemur','DataLemur','Days 13–20','https://datalemur.com/questions'],
  ['advanced','Advanced SQL','Days 21–25','https://leetcode.com/studyplan/premium-sql-50/'],
  ['concepts','Database concepts','Days 26–30'],
  ['lab','SQLite lab','Extra practice']
];
const topics=['Filter rows','Unique values & text','Join two tables','Missing matches & counts',
  'Averages & percentages','Dates & ratios','Group and filter','Counting & coverage',
  'Conditions & neighbors','Ordering & subqueries','Windows & ranking','Text & cleanup',
  'Order events & calculate rates','Rank and combine groups','Categories & positions',
  'Product trends & streaks','Count outcomes','Growth, capacity & distributions',
  'Streaks, combinations & time gaps','Time gaps & hierarchies','Common table expressions',
  'Rank with ties','Gaps and islands','Running totals','Multi-table joins',
  'Indexes','Transactions & ACID','Isolation & locking','Normalization','Execution plans & optimization'];
export const concepts=[[5],[3,9],[4,6],[1,2],[7,8]];
const filters={};
const external=(url,label)=>`<a class="btn" href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
const route=q=>q.route||'sql/'+q.key;
const href=q=>'#'+route(q)+(q.source==='DBMS'?'/sql':'');
const dialect=q=>['DataLemur','StrataScratch'].includes(q.source)?'PostgreSQL':'MySQL 8';
const phaseOf=q=>q.day<=12?0:q.day<=20?1:2;

export function course(root,part,tools,state){
  const {esc,notice,bookmark}=tools;
  const {saved,marks,save,progress,dbms}=state;
  const $=s=>root.querySelector(s);
  const current=problems.find(q=>q.key===part);
  const phase=current?phaseOf(current):Math.max(0,phases.findIndex(([slug])=>part===slug));
  const [slug,name,days,url]=phases[phase];
  const items=phase===4?drills.map((q,i)=>({
    route:'sql/'+(i+1),title:q.topic,goal:q.question,pattern:q.hint,group:q.session,source:'SQLite'
  })):phase===3?concepts.flatMap((ids,d)=>ids.map(id=>{
    const q=dbms.items[id-1];
    return {route:'dbms/'+id,day:d+26,title:q.topic,goal:q.question,pattern:q.question,source:'DBMS'};
  })):problems.filter(q=>phaseOf(q)===phase);
  const label=q=>q.day?`Day ${q.day} · ${topics[q.day-1]}`:`Session ${q.group+1} · ${sessions[q.group]}`;
  const done=q=>marks[route(q)]==='known';
  const bookmarks=saved.bookmarks??={};
  const reviewed=q=>!!bookmarks[route(q)]||marks[route(q)]==='review';
  const count=rows=>rows.filter(done).length;
  const number=q=>String(items.indexOf(q)+1).padStart(2,'0');
  const practice=q=>q.url?external(q.url,q.premium?'Premium':q.source):`<a class="btn" href="${href(q)}">${phase===4?'Run SQL':'Study'} →</a>`;
  function toggle(q,value){
    const key=route(q);
    if(value==='review'&&!q.route){
      if(marks[key]==='review')delete marks[key];
      else if(bookmarks[key])delete bookmarks[key];
      else bookmarks[key]=true;
    }else if(marks[key]===value)delete marks[key];
    else marks[key]=value;
    save();
  }
  const meter=()=>progress('Sheet progress',count(items),items.length);
  const header=`<div class="hero"><div><a class="eyebrow" href="#interview">← Interview prep</a>
   <h1>${name}</h1><p class="sub">${days} · ${items.length} ${phase===3?'lessons':'questions'}</p></div><div id="ig-meter">${meter()}</div></div>`;
  document.title=(current?current.title+' · ':'')+name+' · Study Hub';
  if(current){
    const q=current,i=items.indexOf(q);
    saved.last=route(q);save();
    const next=items[i+1];
    root.innerHTML=`<div class="ig sq-reader">
      <div class="ig-strip sq-top"><a class="btn" href="#sql/${slug}">← ${name}</a>
        <div class="ig-tools"><button class="btn" id="sq-save">${bookmark} Review</button>
        <button class="btn" id="ig-known">Mark solved</button></div></div>
      <article class="ig-card">
        <div class="ig-strip"><span class="eyebrow">${esc(label(q))} · ${number(q)} / ${items.length}</span>
        <div class="tags"><span class="tag ${q.level}">${q.level}</span>${q.company?esc(q.company):''}${practice(q)}</div></div>
        <h2>${esc(q.title)}</h2><p class="ig-prompt">${esc(q.goal)}</p>
        <details class="sq-columns"><summary>Tables &amp; columns used</summary>
          <div class="ig-schema">${q.schema.map(s=>'<code>'+esc(s)+'</code>').join('')}</div>
        </details>
        <div id="sq-trace"></div>
        <div class="ig-example"><h3>What to watch for</h3><p>${esc(q.trap)}</p></div>
        <div id="sq-try"></div>
        <details class="ig-ref sq-answer" ${i===0&&phase===0?'open':''}><summary>Worked solution · ${dialect(q)}</summary>
          <div class="codehead"><span>${esc(q.pattern)}</span><button id="sq-copy" class="btn">Copy SQL</button></div>
          <pre><code>${esc(q.sql)}</code></pre>
          ${q.key==='lc-1757'?'<p>Read it aloud. “From Products, keep the rows with Y in both columns, then show their IDs.” SQL writes SELECT first even though you can reason through FROM and WHERE first.</p>':''}
        </details>
        <div class="ig-actions">${i?`<a class="btn" href="#${route(items[i-1])}">← Previous</a>`:''}
          <div>${practice(q)}<a class="btn dark" href="#${next?route(next):'sql/'+phases[phase+1][0]}">${next?'Next question':phases[phase+1][1]} →</a></div>
        </div>
      </article>
    </div>`;
    const update=()=>{
      $('#ig-known').textContent=done(q)?'Solved ✓':'Mark solved';
      $('#ig-known').setAttribute('aria-pressed',done(q));
      $('#sq-save').setAttribute('aria-pressed',reviewed(q));
    };
    update();
    $('#ig-known').onclick=()=>{toggle(q,'known');update()};
    $('#sq-save').onclick=()=>{toggle(q,'review');update()};
    $('#sq-copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(q.sql);notice('SQL copied.')}
      catch{notice('Select the query and copy it manually.')}
    };
    const stop=walkthrough($('#sq-trace'),q.frames,esc);
    const cleanup=phase===0&&i<5?starter($('#sq-try'),i,q,tools,()=>{
      if(!done(q))toggle(q,'known');
      update();
    }):null;
    return ()=>{stop();cleanup?.()};
  }

  const f=filters[slug]??={text:'',group:'',level:'',status:''};
  const groups=[...new Set(items.map(label))];
  const options=vals=>vals.map(v=>`<option>${esc(v)}</option>`).join('');
  const original=phase===2?`${external(url,'Advanced SQL 50 · Premium')}${external('https://www.hackerrank.com/domains/sql','HackerRank')}${external('https://platform.stratascratch.com/coding','StrataScratch')}`:
    url?external(url,'Original sheet'):'';
  root.innerHTML=`<div class="ig sq-home">${header}
    <nav class="sq-phases" aria-label="SQL study plan">${phases.map(([key,title,time],i)=>`
      <a href="#sql/${key}" ${i===phase?'aria-current="page"':''}><small>${time}</small>${title}</a>`).join('')}</nav>
    <div class="sq-start ig-strip"><div><span class="eyebrow">${phase===4?'Practice in this browser':'30-day SQL plan'}</span>
      <p>${['Open a title for the visual walkthrough. The first five include a live editor.',
      '30 company questions with PostgreSQL examples. Open a title to work through the rows.',
      'One challenge per day. All walkthroughs are included here, even for Premium links.',
      'Practice explaining each concept aloud, then check the worked example and follow-up.',
      'Write a query against two tables. Run it on two datasets and compare your output.'][phase]}</p></div>
      <a class="btn dark"></a></div>
    <div class="ig-tools sq-filters">
      <input type="search" id="sq-search" aria-label="Search SQL sheet" placeholder="Search questions, patterns or companies">
      <select id="sq-group" aria-label="Topic"><option value="">All topics</option>${options(groups)}</select>
      ${phase<3?`<select id="sq-level" aria-label="Difficulty"><option value="">All levels</option>${options([...new Set(items.map(q=>q.level))])}</select>`:''}
      <select id="sq-status" aria-label="Progress"><option value="">All progress</option>${options(['Unsolved','Solved','Review'])}</select>
    </div>
    <div class="ig-strip"><span id="sq-count" class="small" aria-live="polite"></span><div class="ig-tools">${original}</div></div>
    <div id="sq-list"></div>
    ${phase<4?`<div class="ig-actions"><div><a class="btn dark" href="#sql/${phases[phase+1][0]}">${phases[phase+1][1]} →</a></div></div>`:''}
  </div>`;
  const folded=new Set();
  function render(){
    const words=f.text.trim().toLowerCase().split(/\s+/);
    const visible=items.filter(q=>(!f.group||label(q)===f.group)&&(!f.level||q.level===f.level)
      &&(!f.status||(f.status==='Review'?reviewed(q):done(q)===(f.status==='Solved')))
      && words.every(w=>[q.key,q.company,q.title,q.source,q.goal,q.pattern,...(q.schema||[]),label(q)].join(' ').toLowerCase().includes(w)));
    $('#ig-meter').innerHTML=meter();
    $('#sq-count').textContent=`${visible.length} of ${items.length} · ${items.filter(reviewed).length} for review`;
    const resume=items.find(q=>!done(q))||items[0];
    $('.sq-start a').href=href(resume);
    $('.sq-start a').textContent=(count(items)===items.length?'Review':count(items)?'Continue':'Start')+' · '+number(resume)+' →';
    $('#sq-list').innerHTML=groups.map((g,k)=>{
      const rows=visible.filter(q=>label(q)===g);
      if(!rows.length)return '';
      return `<section class="sq-group"><button class="sectionhead" data-sq-fold="${k}" aria-expanded="${!folded.has(k)}">${folded.has(k)?'▸':'▾'} ${esc(g)}<small>${count(rows)} / ${rows.length}</small></button>
      <div ${folded.has(k)?'hidden':''}>${rows.map(q=>`<div class="sq-row">
        <input type="checkbox" data-sq-done="${items.indexOf(q)}" aria-label="Solved ${esc(q.title)}" ${done(q)?'checked':''}>
        <span class="small">${number(q)}</span>
        <a class="sq-title" href="${href(q)}">${esc(q.title)}<small>${esc(q.company?q.company+' · '+q.pattern:q.pattern)}</small></a>
        ${q.level?`<span class="tag ${q.level}">${q.level}</span>`:'<span></span>'}
        ${practice(q)}
        <button class="icon ${reviewed(q)?'saved':''}" data-sq-review="${items.indexOf(q)}" aria-pressed="${reviewed(q)}" aria-label="Review ${esc(q.title)}">${bookmark}</button>
      </div>`).join('')}</div></section>`;
    }).join('')||'<p class="empty">No matching questions. <button class="link" id="sq-reset">Clear filters</button></p>';
  }
  const fields={text:$('#sq-search'),group:$('#sq-group'),status:$('#sq-status'),level:$('#sq-level')};
  for(const [key,el] of Object.entries(fields))if(el){
    el.value=f[key];
    el.oninput=()=>{f[key]=el.value;folded.clear();render()};
  }
  $('#sq-list').onclick=e=>{
    const b=e.target.closest('button,input');
    if(!b)return;
    const {sqDone,sqReview,sqFold}=b.dataset;
    if(b.id==='sq-reset'){
      for(const [key,el] of Object.entries(fields))if(el)el.value=f[key]='';
      folded.clear();
    }else if(sqFold!=null){
      const k=Number(sqFold);
      if(folded.has(k))folded.delete(k);else folded.add(k);
    }else toggle(items[sqDone??sqReview],sqDone!=null?'known':'review');
    render();
    if(b.id==='sq-reset')$('#sq-search').focus();
    else $(`[${sqFold!=null?'data-sq-fold':sqDone!=null?'data-sq-done':'data-sq-review'}="${sqFold??sqDone??sqReview}"]`)?.focus({preventScroll:true});
  };
  render();
}
