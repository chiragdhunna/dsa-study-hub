import {drills,tables,sessions} from './sql.js';

export function lab(root,index,{esc,safeRead,persist,notice},pass){
  const $=s=>root.querySelector(s);
  const task=drills[index];
  const storageKey='hub-sql-draft-v1-'+index;
  const table=({columns,rows},title)=>`<div class="ig-table"><table><caption>${title}</caption>
    <thead><tr>${columns.map(s=>'<th>'+esc(s)+'</th>').join('')}</tr></thead>
    <tbody>${rows.map(row=>'<tr>'+row.map(v=>'<td>'+(v===null?'<i>NULL</i>':esc(v))+'</td>').join('')+'</tr>').join('')}</tbody>
  </table>${rows.length?'':'<p>No rows</p>'}</div>`;
  root.innerHTML=`
    <p class="ig-prompt">${esc(task.question)}</p>
    <details class="ig-ref"><summary>Six-session plan &amp; query checklist</summary>
      <p>Budget 25–35 minutes per session. If time is tight, do the first two problems from each of sessions 1–4, then the mixed mock. Retry any misses from a blank editor tomorrow.</p>
      <p>${sessions.map((s,i)=>`<a href="#sql/${i*4+1}">${i+1}. ${esc(s)}</a>`).join(' · ')}</p>
      <p><b>Before typing</b> · Say what one output row represents. Choose the starting table. Decide whether unmatched rows, ties, NULLs and duplicates must survive.</p>
      <p><b>Build in stages</b> · FROM / JOIN → WHERE → GROUP BY → HAVING → window calculations → output columns → ORDER BY → LIMIT. Use a CTE if you need to filter a window result.</p>
      <p><b>Five-minute rule</b> · Try without help first. If stuck, open the hint, then explain the solution and rewrite it from memory. For the mock, allow 30 minutes for four questions without hints.</p>
      <p>Use SQLite syntax. Keep the requested column order. Aliases are flexible. Row order matters only when requested. Two datasets help catch mistakes but cannot prove every edge case. For extra practice, try the linked SQL 50 set below.</p>
    </details>
    <div class="ig-schema"><code>customers (id, name, city, joined)</code><code>orders (id, customer_id, day, amount, status)</code>
      <small>orders.customer_id → customers.id · Dates use YYYY-MM-DD · Status is paid or cancelled.</small></div>
    <details><summary>View sample rows</summary>${Object.entries(tables).map(([name,t])=>table({columns:t.schema.split(', ').map(s=>s.split(' ')[0]),rows:t.rows},name)).join('')}</details>
    <label for="ig-editor">Your query</label>
    <textarea id="ig-editor" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="10000" rows="5" placeholder="SELECT …"></textarea>
    <div class="ig-tools"><button class="btn dark" id="ig-run" title="Ctrl or Cmd + Enter">Run &amp; check</button><button class="btn" id="ig-target">Expected output</button>
    <span class="small">Runs in this browser</span></div>
    <div id="ig-result" role="status"></div>
    <details class="ig-ref"><summary>Hint</summary><p>${esc(task.hint)}</p></details>
    <details class="ig-ref"><summary>Worked solution</summary><pre>${esc(task.solution)}</pre><p>${esc(task.reason)}</p></details>`;
  const editor=$('#ig-editor'),run=$('#ig-run'),target=$('#ig-target'),result=$('#ig-result');
  editor.value=safeRead(storageKey,'');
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
    if(!persist(storageKey,editor.value))notice('Cannot save the draft in this browser.');
  };
  function execute(source){
    if(worker)return;
    if(source!==null && !source.trim()){editor.focus();return fail('Enter a SELECT or WITH query first.')}
    run.disabled=target.disabled=true;
    result.textContent='Running SQLite…';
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
          first?'Sample matched. The second dataset differed. Check ties, missing rows, date boundaries and repeated orders.':
          'Results differ. Check the columns, row count'+(task.ordered?', sorting':'')+' and values below.';
        result.innerHTML=`<p class="${passed?'ig-good':'ig-warn'}">${message}</p>
          <div class="ig-compare">${table(actual,'Your output')}${passed?'':table(expected,'Expected output')}</div>`;
      };
      worker.postMessage({index,source});
    }catch(error){fail(error.message)}
  }
  run.onclick=()=>execute(editor.value);
  target.onclick=()=>execute(null);
  editor.onkeydown=e=>{
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();execute(editor.value)}
  };
  return stop;
}
