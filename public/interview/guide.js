import {python,java} from './languages.js';
import {spring} from './spring.js';
import {aws,azure} from './cloud.js';
import {design,dbms} from './data.js';
import {networking,os} from './systems.js';
import {ai} from './ai.js';
import {sql,sessions} from './sql.js';
import {lab} from './lab.js';
import {course,problems,concepts} from './sql-course.js';
import {recaps} from './recap.js';

export const guides={python,java,'spring-boot':spring,sql,dbms,'system-design':design,networking,os,aws,azure,ai};
const groups=[
  ['Languages & frameworks','python','java','spring-boot'],
  ['Data & architecture','sql','dbms','system-design'],
  ['Computer science','networking','os'],
  ['Cloud & AI','aws','azure','ai']
];
const paths={
  'Java backend':['java','spring-boot','dbms','sql','system-design'],
  'Python backend':['python','sql','dbms','networking','system-design'],
  'AI engineering':['ai','python','system-design','sql'],
  'Cloud services':['networking','aws','azure','system-design']
};
const all=Object.keys(guides);
const tasks=all.flatMap(id=>guides[id].items.map((item,i)=>({id,i,item,key:id+'/'+(i+1)})));
for(const q of problems)tasks.push({id:'sql',key:'sql/'+q.key,item:{topic:q.title,question:q.goal,pattern:q.pattern,company:q.company,source:q.source}});
const stateKey='hub-interviews-v1';
const num=i=>String(i+1).padStart(2,'0');

export function mount(root,tools){
  const {safeRead,persist,esc,notice}=tools;
  const saved=safeRead(stateKey,{});
  const marks=saved.marks??={};
  const [route,part,origin]=location.hash.slice(1).split('/');
  const id=route==='ml'?'ai':route;
  const guide=Object.hasOwn(guides,id)?guides[id]:null;
  const index=guide?.items[Number(part)-1]?Number(part)-1:route==='ml'?15:0;
  const key=id+'/'+(index+1);
  const isSQL=id==='sql';
  const $=s=>root.querySelector(s);
  const count=id=>tasks.filter(t=>(!id||id===t.id)&&marks[t.key]==='known').length;
  const save=()=>{if(!persist(stateKey,saved))notice('Browser storage is unavailable. Changes may not persist.')};
  const badge=k=>marks[k]==='known'?'✓':marks[k]==='review'?'↻':'';
  const progress=(title,n,total)=>`<div id="summary"><div class="line"><strong>${title}</strong><b>${n} / ${total}</b></div>
    <div class="bar"><span style="width:${100*n/total}%"></span></div>
    <div class="line small"><span>${Math.round(100*n/total)}% complete</span><span>Saved in this browser</span></div></div>`;
  const link=(t)=>`<a class="ig-hit" href="#${t.key}"><strong>${guides[t.id].name} · ${esc(t.item.topic)}</strong><span>${esc(t.item.question)}</span></a>`;
  if(isSQL && !sql.items[Number(part)-1]){
    return course(root,part,tools,{saved,marks,save,progress,dbms});
  }
  if(!guide){
    document.title='Interview prep · Study Hub';
    const last=tasks.find(t=>t.key===saved.last);
    const review=tasks.filter(t=>marks[t.key]==='review'||saved.bookmarks?.[t.key]);
    root.innerHTML=`<div class="ig">
      <div class="hero"><div><div class="eyebrow">Study hub &nbsp; / &nbsp; 11 subjects</div><h1>Interview prep</h1>
      <p class="sub">Start with six core questions per subject. Say each answer aloud, then try the follow-up.</p></div>
      ${progress('Interview progress',count(),tasks.length)}</div>
      <div class="ig-tools"><input id="ig-find" type="search" aria-label="Search all interview notes and SQL" placeholder="Search all subjects, e.g. GIL, RAG, joins">
        <button class="btn" id="ig-review" aria-pressed="false">Review again (${review.length})</button>
        ${last?`<a class="btn dark" href="#${last.key}">Resume ${guides[last.id].name} →</a>`:''}</div>
      <div id="ig-hits" aria-live="polite"></div>
      <div id="ig-home">
        <div class="ig-path"><select id="ig-role" aria-label="Choose interview focus">${Object.keys(paths).map(r=>`<option>${r}</option>`).join('')}</select><nav id="ig-route" aria-label="Suggested study order"></nav></div>
        <div class="ig-grid">${groups.map(([category,...ids])=>`<section><h2>${category}</h2>${ids.map(s=>{
          const g=guides[s];
          return `<a class="ig-subject" href="#${s}"><div><h3>${g.name}</h3><p>${g.intro}</p></div><span>${count(s)} / ${tasks.filter(t=>t.id===s).length} &nbsp; →</span></a>`;
        }).join('')}</section>`).join('')}</div>
        <details class="ig-ref"><summary>How to revise when time is short</summary>
          <p><b>30 minutes left</b> · Pick the two subjects closest to the job description. Spend one minute per core prompt, then use the remaining time on missed follow-ups and one project story.</p>
          <p><b>One evening</b> · Follow a suggested order above. Stop after the core six if you can explain the idea, give an example and name a failure mode. For SQL start with sessions 2 and 4 if filtering is already easy.</p>
          <p><b>Tomorrow</b> · Use Review again without opening the answers. Repeat hard questions three days later. For an unfamiliar prompt, clarify the constraint, trace a small example, then explain what breaks at scale.</p>
        </details>
        <details class="ig-ref"><summary>How these questions were chosen</summary>
          <p>Core questions target reusable concepts in software interviews. Later questions cover deeper scenarios and role-specific topics such as virtual threads and agent evaluation. The order is a study recommendation, not a frequency ranking.</p>
          <p>Selection draws on <a href="https://www.amazon.jobs/content/en-gb/how-we-hire/interview-prep/software-development-topics">Amazon’s preparation topics</a>, <a href="https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing">Microsoft technical interviews</a> and candidate reports such as <a href="https://www.geeksforgeeks.org/interview-experiences/barclays-interview-experience-for-technology-graduate-developer-2025/">this graduate interview</a>. Individual reports are anecdotal. Open each subject’s sources for technical references and practice.</p>
        </details>
      </div></div>`;
    const role=$('#ig-role');
    if(Object.hasOwn(paths,saved.role))role.value=saved.role;
    const showPath=()=>$('#ig-route').innerHTML=paths[role.value].map(s=>`<a href="#${s}">${guides[s].name}</a>`).join('<span>→</span>');
    role.onchange=()=>{saved.role=role.value;save();showPath()};
    showPath();
    const find=$('#ig-find'),button=$('#ig-review');
    function search(){
      const words=find.value.toLowerCase().trim();
      const only=button.getAttribute('aria-pressed')==='true';
      $('#ig-home').hidden=!!(words||only);
      const hits=(only?review:tasks).filter(t=>[guides[t.id].name,...Object.values(t.item),recaps[t.id]?.[t.i]].join(' ').toLowerCase().includes(words));
      $('#ig-hits').innerHTML=words||only?(hits.map(link).join('')||`<p class="empty">${only&&!words?'No questions marked for review yet.':'No matches. Try another keyword.'}</p>`):'';
    }
    find.oninput=search;
    button.onclick=()=>{button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');search()};
    if(id==='cloud'){role.value='Cloud services';showPath()}
    return;
  }

  const {name,intro,items,sources}=guide;
  const item=items[index];
  const recap=recaps[id];
  const label=i=>isSQL?('Session '+(1+items[i].session)+' · '+sessions[items[i].session]):i<6?'Core six':'Go deeper';
  const inPlan=id==='dbms'&&origin==='sql'&&concepts.flat().includes(index+1);
  const linkTo=i=>'#'+id+'/'+(i+1)+(inPlan?'/sql':'');
  const sequence=inPlan?concepts.flat().map(n=>n-1):items.map((_,i)=>i);
  const position=sequence.indexOf(index);
  document.title=item.topic+' · '+name+' · Study Hub';
  saved.last=key;save();
  root.innerHTML=`<div class="ig">
    <div class="hero"><div><a class="eyebrow" href="#interview">← All subjects</a>
    ${isSQL||id==='dbms'?'<a class="eyebrow" href="#sql/'+(isSQL?'lab':'concepts')+'"> &nbsp; / &nbsp; SQL sheet</a>':''}
    <h1>${isSQL?'SQL practice lab':name}</h1><p class="sub">${isSQL?'Practice on customers and orders. Your drafts stay in this browser.':intro}</p></div>
    <div id="ig-meter"></div></div>
    <div class="ig-layout">
      <nav class="ig-list" aria-label="${name} questions">${items.map((q,i)=>`
        ${!i||label(i)!==label(i-1)?'<h3>'+label(i)+'</h3>':''}
        <a href="${linkTo(i)}" ${i===index?'aria-current="page"':''}><small>${num(i)}</small>${esc(q.topic)}<b>${badge(id+'/'+(i+1))}</b></a>`).join('')}
      </nav>
      <section class="ig-main">
        <select id="ig-jump" aria-label="Jump to a question">${items.map((q,i)=>`<option value="${i}" ${index===i?'selected':''}>${num(i)} · ${esc(q.topic)}</option>`).join('')}</select>
        ${isSQL?'':`<details class="ig-recap">
          <summary>One-minute review &amp; mock interview</summary>
          <dl>${items.slice(0,6).map((q,i)=>`<div><dt><a href="${linkTo(i)}">${esc(q.topic)} ↗</a></dt><dd>${esc(recap[i])}</dd></div>`).join('')}</dl>
          <p><b>Try it aloud</b> · ${esc(recap[6])}</p>
          <details><summary>Compare your answer</summary><p>${esc(recap[7])}</p></details>
        </details>`}
        <article class="ig-card">
          <div class="ig-strip"><span class="eyebrow">${label(index)} &nbsp; / &nbsp; ${num(index)}</span>
            ${isSQL?'<span class="small">SQLite</span>':'<label><input type="checkbox" id="ig-recall" '+(saved.recall?'checked':'')+'> Quiz mode</label>'}</div>
          <h2>${esc(isSQL?item.topic:item.question)}</h2>
          ${isSQL?'<div id="ig-lab"></div>':`
            <button class="btn dark" id="ig-show" ${saved.recall?'':'hidden'}>Reveal answer</button>
            <div id="ig-answer" ${saved.recall?'hidden':''}>
              <p class="ig-answer">${esc(item.answer)}</p>
              ${item.flow?`<ol class="ig-flow" aria-label="How it works">${item.flow.map(step=>`<li>${esc(step)}</li>`).join('')}</ol>`:''}
              <div class="ig-example"><h3>Example</h3><p>${esc(item.example)}</p></div>
              <details class="ig-follow"><summary>Follow-up &nbsp;·&nbsp; ${esc(item.follow)}</summary><p>${esc(item.explanation)}</p></details>
            </div>`}
          <div class="ig-actions"><button class="btn" id="ig-again">↻ Review again</button><button class="btn" id="ig-known">${isSQL?'Solved':'I know this'} ✓</button>
            <div>${position?`<a class="btn" href="${linkTo(sequence[position-1])}" aria-label="Previous question">←</a>`:''}
            ${position+1<sequence.length?`<a class="btn dark" href="${linkTo(sequence[position+1])}">Next →</a>`:inPlan?'<a class="btn dark" href="#sql/concepts">SQL sheet</a>':'<a class="btn dark" href="#interview">All subjects →</a>'}</div>
          </div>
        </article>
        ${!isSQL&&index===5?'<p class="ig-stop">Core six complete? If you can answer the follow-ups, <a href="#interview">switch subjects</a> or continue for deeper questions.</p>':''}
        <details class="ig-ref"><summary>Sources &amp; further practice</summary><p>${sources.map(([title,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`).join(' &nbsp; · &nbsp; ')}</p></details>
      </section>
    </div></div>`;

  $('#ig-jump').onchange=e=>location.hash=linkTo(+e.target.value);
  const nav=$('.ig-list'),here=$('.ig-list [aria-current]');
  nav.scrollTop=here.offsetTop-nav.clientHeight/2;
  function refresh(){
    $('#ig-meter').innerHTML=progress(isSQL?'Queries solved':'Questions mastered',items.filter((_,i)=>marks[id+'/'+(i+1)]==='known').length,items.length);
    here.querySelector('b').textContent=badge(key);
    $('#ig-again').setAttribute('aria-pressed',marks[key]==='review');
    $('#ig-known').setAttribute('aria-pressed',marks[key]==='known');
  }
  function mark(value){
    if(value)marks[key]=value;else delete marks[key];
    save();refresh();
  }
  refresh();
  $('#ig-again').onclick=()=>mark(marks[key]==='review'?null:'review');
  $('#ig-known').onclick=()=>mark(marks[key]==='known'?null:'known');
  if(isSQL)return lab($('#ig-lab'),index,tools,()=>mark('known'));
  const reveal=hide=>{$('#ig-show').hidden=!hide;$('#ig-answer').hidden=hide};
  $('#ig-show').onclick=()=>reveal(false);
  $('#ig-recall').onchange=e=>{saved.recall=e.target.checked;save();reveal(saved.recall)};
}
