import {table as renderTable,walkthrough} from './sql-walk.js';
import {labExamples} from './sql-examples.js';
import {drills,tables,sessions} from './sql.js';

const editorMarkup=`<label for="ig-editor">Your query</label>
    <textarea id="ig-editor" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10000" rows="5" placeholder="SELECT \u2026"></textarea>
    <div class="ig-tools"><button class="btn dark" id="ig-run" title="Ctrl or Cmd + Enter">Run &amp; check</button><button class="btn" id="ig-target">Expected output</button>
    <span class="small">Runs in this browser</span></div>
    <div id="ig-result" role="status"></div>`;

export function starter(root,index,q,tools,pass){
  const schema=tools.esc(q.schema[0]);
  root.innerHTML=`<div class="ig-schema"><code>${schema}</code>
    <small>${index===4?'This editor accepts SQLite LENGTH(content) and the MySQL spelling CHAR_LENGTH(content).':'Use the example rows above. The checker also tries a second dataset.'}</small></div>
    <div id="ig-lab">${editorMarkup}</div>`;
  const prompt=index===0?"SELECT product_id\nFROM Products\nWHERE low_fats = 'Y'":"";
  if(index===0)root.querySelector('label').textContent='Your turn \u00b7 Add the recycling test to the query';
  return connect(root,index,{ordered:index===3},tools,pass,q.key,prompt);
}
export function lab(root,index,tools,pass){
  const {esc}=tools;
  const task=drills[index];
  const table=(result,title)=>renderTable(result,title,esc);
  root.innerHTML=`
    <p class="ig-prompt">${esc(task.question)}</p>
    <div id="sq-lab-steps"></div>
    <details class="ig-ref"><summary>Six-session plan &amp; query checklist</summary>
      <p>Budget 25\u201335 minutes per session. If time is tight, do the first two problems from each of sessions 1\u20134, then the mixed mock. Retry any misses from a blank editor tomorrow.</p>
      <p>${sessions.map((s,i)=>`<a href="#sql/${i*4+1}">${i+1}. ${esc(s)}</a>`).join(' \u00b7 ')}</p>
      <p><b>Before typing</b> \u00b7 Say what one output row represents. Choose the starting table. Decide whether unmatched rows, ties, NULLs and duplicates must survive.</p>
      <p><b>Build in stages</b> \u00b7 FROM / JOIN \u2192 WHERE \u2192 GROUP BY \u2192 HAVING \u2192 window calculations \u2192 output columns \u2192 ORDER BY \u2192 LIMIT. Use a CTE if you need to filter a window result.</p>
      <p><b>Five-minute rule</b> \u00b7 Try without help first. If stuck, open the hint, then explain the solution and rewrite it from memory. For the mock, allow 30 minutes for four questions without hints.</p>
      <p>Use SQLite syntax. Keep the requested column order. Aliases are flexible. Row order matters only when requested. Two datasets help catch mistakes but cannot prove every edge case. For extra practice, try the linked SQL 50 set below.</p>
    </details>
    <div class="ig-schema"><code>customers (id, name, city, joined)</code><code>orders (id, customer_id, day, amount, status)</code>
      <small>orders.customer_id \u2192 customers.id \u00b7 Dates use YYYY-MM-DD \u00b7 Status is paid or cancelled.</small></div>
    <details><summary>View sample rows</summary>${Object.entries(tables).map(([name,t])=>table({columns:t.schema.split(', ').map(s=>s.split(' ')[0]),rows:t.rows},name)).join('')}</details>
    ${editorMarkup}
    <details class="ig-ref"><summary>Hint</summary><p>${esc(task.hint)}</p></details>
    <details class="ig-ref"><summary>Worked solution</summary><pre>${esc(task.solution)}</pre><p>${esc(task.reason)}</p></details>`;
  const example=labExamples[index];
  const stopWalk=walkthrough(root.querySelector('#sq-lab-steps'),example,esc);
  const stop=connect(root,index,task,tools,pass);
  return ()=>{stopWalk();stop()};
}

function connect(root,index,task,{esc,safeRead,persist,notice},pass,starter,initial=''){
  const $=s=>root.querySelector(s);
  const storageKey='hub-sql-draft-v1-'+(starter||index);
  const table=(result,title)=>renderTable(result,title,esc);
  const editor=$('#ig-editor'),run=$('#ig-run'),target=$('#ig-target'),result=$('#ig-result');
  const draft=safeRead(storageKey,initial);
  editor.value=starter ? draft.value??initial : draft;
  let worker,timeout;
  function stop(){
    clearTimeout(timeout);
    worker?.terminate();
    worker=null;
    run.disabled=target.disabled=false;
  }
  function fail(message){
    stop();
    result.innerHTML='<p class="ig-warn">'+esc(message)+'</p>';
  }
  editor.oninput=()=>{
    stop();
    result.textContent='';
    if(!persist(storageKey,starter?{value:editor.value}:editor.value))notice('Cannot save the draft in this browser.');
  };
  function execute(source){
    if(worker)return;
    if(source!==null && !source.trim()){editor.focus();return fail('Enter a SELECT or WITH query first.')}
    run.disabled=target.disabled=true;
    result.textContent='Running SQLite\u2026';
    try{
      worker=new Worker(new URL('./worker.js',import.meta.url));
      timeout=setTimeout(()=>fail('Query timed out. Check your joins and any recursive steps.'),8000);
      worker.onerror=()=>fail('SQLite could not start. Reload the page and try again.');
      worker.onmessage=({data})=>{
        stop();
        if(data.error)return fail(data.error);
        const {first,expected,actual,passed}=data;
        if(!actual){result.innerHTML=table(expected,'Expected output');return}
        if(passed)pass();
        const message=passed?'Correct on both datasets. Explain why your query works.':
          first?'Sample matched. The second dataset differed. Check the boundaries and avoid hard-coded answers.':
          starter&&index===0?'Check both flags. Row 7 is low fat but cannot be recycled. Use AND to require both conditions.':
          'Results differ. Check the columns, row count'+(task.ordered?', sorting':'')+' and values below.';
        result.innerHTML=`<p class="${passed?'ig-good':'ig-warn'}">${message}</p>
          <div class="ig-compare">${table(actual,'Your output')}${passed?'':table(expected,'Expected output')}</div>`;
      };
      worker.postMessage({index,source,starter:!!starter});
    }catch(error){fail(error.message)}
  }
  run.onclick=()=>execute(editor.value);
  target.onclick=()=>execute(null);
  editor.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();execute(editor.value)}
  };
  return stop;
}
