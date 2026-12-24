import {player} from './visuals.js';
import {lessons} from './lessons.js';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const escapeHTML=esc;
const svg=(path,size=18)=>'<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
const ico={bookmark:svg('<path d="M5 3h14v18l-7-4-7 4z"/>'),video:svg('<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/>',20),close:svg('<path d="m6 6 12 12M6 18 18 6"/>'),search:svg('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>'),account:svg('<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 5 0 0 1 16 0v2"/>'),code:svg('<path d="m6 7-5 5 5 5m12-10 5 5-5 5M14 4l-4 16"/>')};
const $study=$('#study'),panel=$('#panel');
const subjects={DSA:'DSA',interview:'Interview prep',sql:'SQL',ai:'AI & ML'};
const prepRoutes=['interview','python','java','spring-boot','sql','aws','azure','system-design','networking','os','dbms','ai','cloud','ml'];
let closeGuide,renderVersion=0;
const languages={python:'Python 3',cpp:'C++',java:'Java'};
let catalog=[],sheet,active=null,solution=null,step=0,lang='python',who=null,edits={},guest={},filters={},visible=[],last={NeetCode:'blind75',Striver:'s180'},folded=new Set(),pending=Promise.resolve(),runId=0;
const safeRead=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}};
const persist=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let wrapCode=safeRead('study-code-wrap',{})?.enabled===true;
const guestKey='dsa-hub-guest-v1';
guest=safeRead(guestKey,{});
lang=safeRead('study-lang','python');if(!Object.hasOwn(languages,lang))lang='python';
function link(url,html,cl='',attr=''){return '<a href="'+esc(url)+'" class="'+cl+'" target="_blank" rel="noopener noreferrer" '+attr+'>'+html+'</a>'}
const pick=(options,selected)=>options.map(([key,name])=>'<option value="'+esc(key)+'" '+(key===selected?'selected':'')+'>'+esc(name)+'</option>').join('');
const userState=()=>who?.name?who.progress:guest;
const check=(q,field='solved')=>userState()[q.key]?.[field]===true;
const stateCount=rows=>rows.filter(q=>check(q)).length;
const detailKey=q=>q.solution||q.key;
const topicList=()=>[...new Set(rows().map(q=>q.topic))];
const find=uid=>rows().find(q=>q.uid===uid);
function rows(){return sheet.rows.map(r=>({...r,...edits[r.uid]}))}
function video(q){return q.videoURL||'https://www.youtube.com/watch?v='+q.video}
function lc(q){return q.leetcode?'https://leetcode.com/problems/'+q.leetcode+'/':''}
function practice(q){return q.url||(!q.premium&&lc(q))||q.learn||'https://neetcode.io/solutions/'+q.leetcode}
function notice(text){
 const el=$('#notice');if(!el)return;
 (panel.open?panel:$study.open?$study:document.body).append(el);
 el.hidden=false;el.textContent=text;clearTimeout(notice.timer);notice.timer=setTimeout(hideNote,4100);
}
function hideNote(){const el=$('#notice');if(el){el.hidden=true;document.body.append(el)}}
async function api(action,data={}){
 const res=await fetch('/api/study',{signal:AbortSignal.timeout(action==='session'?7000:30000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,data})});
 const json=await res.json();
 if(!res.ok)throw Error(json.error||'Could not save your changes.');
 return json;
}
async function session(){
 try{const u=await api('session');who=u.name?u:null}
 catch{who=null}
 renderUser()
}
function renderUser(){
 $('#user').innerHTML='<button class="btn dark" data-account>'+ico.account+'<span>'+esc(who?.name?who.admin?'Admin':who.name:'Sign in')+'</span></button>'
}
function status(uid,field,value){
 const q=find(uid);if(!q)return;
 const account=who;
 const progress=userState();
 const key=q.key;
 const old=!!progress[key]?.[field];
 (progress[key]??={})[field]=value;
 if(!account&&!persist(guestKey,guest))notice('Progress will last only for this tab.');
 refreshStatus();
 if(!account)return;
 pending=pending.then(async()=>{
  try{await api('status',{key,field,value})}
  catch(e){if(account===who&&progress[key]?.[field]===value){progress[key][field]=old;refreshStatus()}notice(e.message)}
 });
}
function refreshStatus(){
 if(!$('#list'))return;
 renderResults();
 if($study.open&&active&&$('#mark'))$('#mark').textContent=check(active)?'Solved ✓':'Mark solved';
}
function fresh(){filters={q:'',topic:'',level:'',status:'',free:true};folded.clear()}
function changeSheet(id){
 if(location.hash==='#'+id){fresh();render();return}
 location.hash=id
}
function filterCount(){
 return [filters.topic,filters.level,filters.status,!filters.free].filter(Boolean).length
}
function render(){
 closeGuide?.();closeGuide=null;
 const version=++renderVersion;
 const id=location.hash.slice(1).split(/[/?]/)[0];
 const subject=prepRoutes.includes(id)?(id==='sql'?'sql':['ml','ai'].includes(id)?'ai':'interview'):'DSA';
 $('#subjects').innerHTML=Object.entries(subjects).map(([key,name])=>'<button class="'+(subject===key?'active':'')+'" aria-pressed="'+(subject===key)+'" data-subject="'+key+'">'+name+'</button>').join('');
 renderUser();
 if(subject!=='DSA'){
  $('#app').innerHTML='<p class="loading">Opening interview prep…</p>';
  import('./interview/guide.js').then(({mount})=>{
   if(version===renderVersion)closeGuide=mount($('#app'),{esc,notice,safeRead,persist,bookmark:ico.bookmark});
  }).catch(error=>{
   console.error(error);
   if(version===renderVersion)$('#app').innerHTML='<p class="empty">Could not load the guide. <a class="link" href="/">Return to DSA</a></p>';
  });
  return
 }
 document.title=sheet.title+' · DSA Study Hub';
 const topics=topicList();
 const sheets=catalog.filter(s=>s.creator===sheet.creator);
 const creatorTabs=Object.keys(last).map(x=>'<button aria-pressed="'+(sheet.creator===x)+'" class="'+(sheet.creator===x?'active':'')+'" data-sheet="'+last[x]+'">'+x+'</button>').join('');
 const choices=sheets.map(s=>'<button aria-pressed="'+(s.id===sheet.id)+'" class="'+(s.id===sheet.id?'active':'')+'" data-sheet="'+s.id+'">'+esc(s.title)+(s.title.endsWith(' '+s.rows.length)?'':' <small>('+s.rows.length+')</small>')+'</button>').join('');
 const filterIcon=svg('<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>');
 const intro=sheet.id==='blind75'?'75 questions with a visual dry run for every approach.':sheet.id==='s180'?'179 questions in the current Striver 180 sheet.':sheet.id==='s79'?'68 entries in the current Striver 79 sheet.':sheet.rows.length+' entries across '+topics.length+' topics.';
 $('#app').innerHTML='<div class="hero"><div><div class="eyebrow">DSA &nbsp; / &nbsp; '+sheet.creator+'</div><h1>'+esc(sheet.title)+'</h1><p class="sub">'+intro+' Python, C++ and Java.</p></div><div id="summary"></div></div>'+
 '<div class="cards"><div class="tabset">'+creatorTabs+'</div><div class="sheetChoices">'+choices+'</div>'+
 '<select id="sheetChoice" aria-label="Practice sheet">'+pick(sheets.map(s=>[s.id,s.title]),sheet.id)+'</select></div>'+
 '<div class="workspace"><aside><div class="eyebrow">Topics</div><div class="topics"></div></aside><section class="maincol"><div class="filters"><label class="search">'+ico.search+'<input placeholder="Search questions" aria-label="Search" type="search" id="query" value="'+esc(filters.q)+'"></label>'+
 '<button id="filterToggle" class="btn" aria-controls="filterOptions" aria-expanded="'+!!filterCount()+'">'+filterIcon+'Filters<span></span></button>'+
 '<div id="filterOptions"><select id="mobileTopic" aria-label="Topic">'+pick([['','All topics'],...topics.map(t=>[t,t])],filters.topic)+'</select><select id="level" aria-label="Difficulty">'+pick([['','All levels'],...['Easy','Medium','Hard',...(sheet.creator==='Striver'?['Lesson']:[])].map(x=>[x,x])],filters.level)+'</select><select id="status" aria-label="Status">'+pick([['','All progress'],['solved','Solved'],['unsolved','Unsolved'],['saved','Saved']],filters.status)+'</select><label class="field"><input id="free" type="checkbox" '+(filters.free?'checked':'')+'>Free links</label></div></div><div class="info"></div><div id="list"></div></section></div>';
 $('#sheetChoice').onchange=e=>changeSheet(e.target.value);
 $('#filterToggle').onclick=({currentTarget:b})=>b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true');
 $('#query').oninput=e=>{filters.q=e.target.value;folded.clear();renderResults()};
 for(const [id,name] of [['mobileTopic','topic'],['status','status'],['level','level'],['free','free']])$('#'+id).onchange=e=>{filters[name]=name==='free'?e.target.checked:e.target.value;folded.clear();renderResults()};
 renderResults();
}
function renderResults(){
 const all=rows(),topics=topicList(),done=stateCount(all),amount=all.length;
 $('#summary').innerHTML='<div class="line"><strong>Sheet progress</strong><b>'+done+' / '+amount+'</b></div><div class="bar"><span style="width:'+(done*100/amount)+'%"></span></div><div class="line small"><span>'+Math.round(done*100/amount)+'% complete</span><span>'+all.filter(q=>check(q,'saved')).length+' saved</span><span>'+(who?.name?'Account progress':'Guest · this device')+'</span></div>';
 $('.topics').innerHTML=['',...topics].map((t,i)=>{let a=all.filter(q=>!t||q.topic===t);return '<button data-topic="'+i+'" class="'+(filters.topic===t?'active':'')+'">'+esc(t||'All topics')+'<small>'+stateCount(a)+'/'+a.length+'</small></button>'}).join('');
 $('#mobileTopic').value=filters.topic;
 $('#filterToggle span').textContent=filterCount()||'';
 const text=filters.q.toLowerCase().trim().replace(/^#/,'');
 visible=all.filter(q=>(!filters.topic||filters.topic===q.topic)&&(!filters.level||filters.level===q.level)&&(!filters.status||(filters.status==='unsolved'?!check(q):check(q,filters.status)))&&(!text||(/^\d+$/.test(text)?q.number===Number(text):[q.name,q.pattern,q.topic,q.leetcode].join(' ').toLowerCase().includes(text))));
 $('.info').innerHTML='<span>'+visible.length+' of '+all.length+' entries '+(visible.length!==all.length?'<button data-clear>Clear filters</button>':'')+'</span>'+link(sheet.url,'Original sheet')+'<button data-info>How it works</button>';
 $('#list').innerHTML=topics.map((t,i)=>{
  const a=visible.filter(q=>q.topic===t);
  if(!a.length)return '';
  return '<section class="group"><button class="sectionhead" aria-expanded="'+!folded.has(t)+'" data-fold="'+i+'">'+esc(t)+'<small>'+stateCount(a)+' / '+a.length+'</small><span>'+(folded.has(t)?'+':'−')+'</span></button>'+(folded.has(t)?'':a.map(row).join(''))+'</section>';
 }).join('')||'<div class="empty">No matches in this sheet. <button class="link" data-clear>Clear filters</button></div>'
}
function row(q){
 const code=q.uid;
 const showPaid=!filters.free&&q.premium&&lc(q);
 const href=showPaid?lc(q):practice(q);
 const external=href===lc(q);
 return '<div class="row"><label class="complete"><input type="checkbox" data-done="'+code+'" aria-label="Completed '+esc(q.name)+'" '+(check(q)?'checked':'')+'></label><div class="qtitle">'+(q.number?'<small>#'+q.number+'</small>':'')+'<button data-read="'+code+'">'+esc(q.name)+'</button></div><span class="tag '+q.level+'">'+q.level+'</span>'+
 '<button class="icon bookmark '+(check(q,'saved')?'saved':'')+'" data-bookmark="'+code+'" aria-label="Bookmark '+esc(q.name)+'" aria-pressed="'+check(q,'saved')+'" title="Save for review">'+ico.bookmark+'</button>'+
 link(video(q),ico.video,'icon video','title="'+esc(q.videoURL?'Watch on YouTube':q.videoBy+' on YouTube')+'" aria-label="Watch video for '+esc(q.name)+'"')+
 (filters.free&&q.premium&&!q.url?'<span class="small center practice" title="Free solutions included">In guide</span>':link(href,showPaid?'Premium':external?(q.related?'Related':'LeetCode'):q.learn===href?'Article':'Practice','btn practice'))+
 '<button data-read="'+code+'" class="btn soft show">'+(q.theory?'Lesson':'Solutions')+'</button></div>'
}
function displayStep(n){
 const steps=solution.steps;step=Math.max(0,Math.min(steps.length-1,n));
 const [raw,caption]=steps[step];
 $('#diagram').innerHTML=diagram(raw);$('#caption').textContent=caption;
 $('#stepCount').textContent='Step '+(step+1)+' of '+steps.length;
 $('#back').disabled=step===0;$('#forward').textContent=step===steps.length-1?'Replay':'Next';
 $('.steps').innerHTML=steps.map((a,i)=>'<button aria-label="Step '+(i+1)+'" class="stepdot '+(i===step?'on':'')+'" data-step="'+i+'"></button>').join('')
}
function highlight(code){
 const re=/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\b(?:true|false|null|nullptr|True|None|False|0x[a-fA-F\d]+|\d+)\b)|(\b(?:public|private|protected|static|final|void|class|boolean|bool|double|long|int|char|auto|const|new|size_t|vector|string|String|return|if|else|elif|for|in|while|is|not|or|and|class|def|from|import|as|nonlocal|break|continue|yield|lambda|using|namespace|struct|throw|this)\b)|(\b\w+(?=\())/g;
 let s='',start=0;
 for(const m of code.matchAll(re)){
  s+=esc(code.slice(start,m.index))+'<span class="'+(m[1]?'comment':m[2]?'lit':m[3]?'kw':'fn')+'">'+esc(m[0])+'</span>';start=m.index+m[0].length
 }return s+esc(code.slice(start))
}
let playing=null,selected=0;
function lightLine(){
 const n=$('#demoview')?.dataset.currentLine;
 $('#codepane .pyline.litline')?.classList.remove('litline');
 if(lang==='python'&&n&&/^\d+$/.test(n))$('#codepane [data-pyline="'+n+'"]')?.classList.add('litline')
}
$study.addEventListener('traceframe',lightLine);
function paintCode(){
 const m=solution.methods[selected];
 $('#langs').innerHTML=Object.entries(languages).map(([key,title])=>'<button class="'+(lang===key?'active':'')+'" data-lang="'+key+'">'+title+'</button>').join('');
 $('#codepane .codehead span').textContent=languages[lang];
 $('#wrapCode').setAttribute('aria-pressed',wrapCode);
 $('#codepane .code').classList.toggle('wrapped',wrapCode);
 const holder=$('#codepane pre code');
 holder.parentElement.scrollLeft=0;
 holder.innerHTML=lang==='python'?m.python.split('\n').map((line,i)=>'<span class="pyline" data-pyline="'+(i+1)+'">'+highlight(line)+'</span>').join('\n'):highlight(m[lang]);
 lightLine()
}
function selectMethod(i,scroll=true){
 playing?.stop();
 const m=solution?.methods?.[i];if(!m)return;
 selected=i;
 const total=solution.methods.length;
 const navigation=$$('#pickers button');
 navigation.forEach((b,j)=>{b.classList.toggle('chosen',j===i);b.setAttribute('aria-pressed',j===i)});
 $('#methodChoice').value=String(i);
 const higher=solution.methods[i+1];
 const flag=m.flag==='*'?'Recommended':m.flag==='~'?'May time out':m.flag==='!'?'Comparison only':'';
 const extra=methodAdvice(m);
 $('#workarea').innerHTML='<div class="context"><span class="eyebrow">Approach '+(i+1)+' of '+total+'</span>'+(flag?'<span class="tag '+(m.flag==='*'?'':'warning')+'">'+flag+'</span>':'')+'<button class="copyanchor" id="permalink">Copy link</button></div>'+
 '<h2>'+esc(m.label)+'</h2><p class="lead">'+esc(m.why)+'</p>'+
 '<div class="cost">'+(m.time?'<span>Time &nbsp;<b>'+esc(m.time)+'</b></span>':'')+(m.space?'<span>Extra space &nbsp;<b>'+esc(m.space)+'</b></span>':'')+'<button id="seekcode" class="link">See code ↓</button></div>'+
 '<div id="demoview"></div>'+
 '<div class="how"><h3>'+esc(extra[0])+'</h3><p>'+esc(extra[1])+'</p>'+
 (extra[2]?'<p>'+esc(extra[2])+'</p>':'')+'</div>'+
 (solution.steps&&m.flag==='*'?'<details class="handrun"><summary>Another look · illustrated example</summary>'+(solution.example?'<p class="example">'+esc(solution.example)+'</p>':'')+'<section class="run"><div class="line"><h3>Walk through it</h3><span id="stepCount" class="small"></span></div><div class="diagram" id="diagram"></div><p id="caption" aria-live="polite"></p><div class="line"><button class="btn" id="back">Back</button><div class="steps"></div><button class="btn dark" id="forward">Next</button></div></section></details>':'')+
 (solution.tip?'<p class="tip"><b>Watch out</b> &nbsp;'+esc(solution.tip)+'</p>':'')+
 '<section id="codepane" class="method" data-index="'+i+'"><div class="line"><h3>Solution code</h3><div id="langs" class="tabset"></div></div><p class="small">The walkthrough highlights the current Python line. C++ and Java can use different names or operations.</p><div class="code"><div class="codehead"><span></span><button class="btn" id="wrapCode" aria-label="Wrap long lines">Wrap</button><button class="btn" data-copy="'+i+'">Copy code</button></div><pre><code></code></pre></div></section>'+
 (higher?'<button class="nextmethod" data-method="'+(i+1)+'"><span class="eyebrow">Next approach →</span><strong>'+esc(higher.label)+'</strong></button>':'');
 playing=player($('#demoview'),m);
 if($('#diagram'))displayStep(0);
 paintCode();
 $('#seekcode').onclick=()=>$('#codepane').scrollIntoView({block:'start'});
 const url=location.hash.split('?')[0]+'?method='+(i+1);
 history.replaceState(history.state,'',url);
 $('#permalink').onclick=async e=>{
  try{await navigator.clipboard.writeText(location.href);e.target.textContent='Link copied'}catch{notice('Copy the address from your browser to share this approach.')}
 };
 if(scroll)$('#workarea').scrollIntoView({block:'start'})
}
function methodAdvice(m){
 const title=m.label.toLowerCase(),code=m.python,info=(title+' '+m.why).toLowerCase();
 if(solution.id===1)return [
 ['Why start the second index one place later?','The first number cannot pair with itself. Starting j at i + 1 enforces that rule and prevents counting a pair twice.','Try 4 with 1, then 4 with 6. Neither gives 7. Moving i to the 1 leaves the pair 1 + 6, which works.'],
 ['Why the pointers can move inward','After sorting, the smallest plus the largest tells you which values can be ruled out. If the sum is too large, even the smallest partner cannot rescue the larger value. Move the right pointer left.','Keep each number’s original position during the sort. Here 1 + 6 already equals 7. Return the original positions 1 and 2.'],
 ['How the lookup saves a loop','Make a dictionary that pairs a value with its index. On the next pass, each number asks for just one value, the difference between it and the target.','The map has 4 → 0, 1 → 1 and 6 → 2. Looking for 3 fails. Looking for 6 succeeds at index 2. Check that the two indices differ.'],
 ['Why we look up before inserting','After processing i numbers, the table contains only earlier positions. A successful lookup therefore guarantees two distinct indices.','At index 2 the value is 6. Subtract it from 7 to get 1. The table remembers that 1 was at index 1, so the answer is [1, 2].']
 ][selected];
 if(solution.id===217)return [
 ['Which pairs need checking?','Three positions give three possible pairs. Check (0, 1), (0, 2) and, only if needed, (1, 2). Each unordered pair occurs once.','The second comparison already finds two 8s. With all distinct values the loop must try every pair.'],
 ['Why neighbors are enough','Sorting groups every copy of a value together. Two equal values anywhere in the original list will therefore appear together in the sorted list.','A pass over [2, 8, 8] sees 2 and 8 first, then finds 8 and 8. Sorting takes most of the time.'],
 ['What the set remembers','Before each lookup, the set represents every different number seen earlier. That makes a match proof that the current number has a partner at an earlier index.','For [8, 2, 8] the set grows to {8, 2}. The final 8 is already there. Testing before insertion prevents a value from matching itself.'],
 ['Why comparing sizes works','A set keeps exactly one copy of each distinct number. If every input were unique, the two sizes would match.','The array has three elements and its set has two. The difference counts extra occurrences. This shortcut still needs memory for the set.']
 ][selected];
 if(/binary search|bisect/.test(title)||/bisect_left|bisect_right/.test(code))return ['Why half the search can be discarded','Binary search needs a boundary. On one side the condition fails, on the other it succeeds. The middle test decides which side could still contain the answer.','Track the left and right bounds in the dry run. Each update must shrink the interval. An insertion position can point just past the array, so check the boundary before reading a value.'];
 if(/breadth.first|\bbfs\b|queue levels/.test(title))return ['What the queue guarantees','A queue serves the earliest entry first. Finish the current layer before processing a deeper layer. In a graph with equal edge costs, the first visit then uses the fewest edges.','Compare what leaves the front with what enters the back. Marking a state when you add it prevents two neighbors from scheduling it twice.'];
 if(/backtrack|permutation|combination|subsets/.test(title)||/\.pop\(\)/.test(code)&&/backtrack/.test(code))return ['How to read the choices','Think of one partial answer as a path. Each choice extends it. After exploring that choice, return to the previous state and try the next option.','If a shared list is used, undo the last change before exploring its sibling. Save a copy of a finished path so later changes cannot rewrite it.'];
 if(/sliding window|window/.test(title))return ['Follow the two boundaries','A window is one continuous part of the input. When a value enters on the right, update the count or total. When a value leaves on the left, undo its contribution.','The two pointers let consecutive windows share work. Check whether the right endpoint is included before calculating the length.'];
 if(/two pointer|two end|meet in/.test(title))return ['Why each move matters','Two positions describe the part of the input still under consideration. Read the values at those positions together. Each comparison gives a reason to advance one or both positions.','Notice which position changes after the comparison. A single move can remove many candidate pairs from consideration.'];
 if(/memo|top.down|cache/.test(title)||/@cache|@lru_cache/.test(code))return ['What gets reused','A recursive call asks a smaller question. Its arguments identify the state. Save the answer for that state the first time, then reuse it when another path asks the same question.','A cache saves repeated work. Count the different states, then consider how much work each state does. Deep calls can still use stack space.'];
 if(/dynamic programming|bottom.up|tabulation|rolling/.test(title)||/\bdp\[/.test(code))return ['Reading the saved answers','Each entry stores an answer to a smaller version of this problem. Begin with a case whose answer is already known. The update rule combines known entries to fill a larger one.','Watch which entries are read before a new value is written. If only the previous row or a few nearby entries are needed, the same storage may be reusable.'];
 if(/stack|monotonic/.test(title))return ['Read the stack from its top','The newest unfinished entry is examined first. A push keeps a value for later. A pop removes it once it has been resolved or is no longer useful.','Check whether an entry stores a value or its position. Positions preserve both order and distance.'];
 if(/heap|priority queue/.test(title))return ['Why use a heap?','The top is the current smallest or largest candidate, depending on the chosen ordering. The rest of the heap only needs to respect its parent-child rule.','Removing the top lets another candidate rise into place. A heap is only partially ordered, so reading its internal array from left to right need not give a sorted list.'];
 if(/trie|prefix tree/.test(info))return ['Reading a prefix tree','Each edge consumes one letter or one bit. Follow a path from the root to spell a prefix. Shared prefixes reuse the same path.','Reaching a node proves that a prefix exists. An end marker or a count records whether the whole key is present.'];
 if(/linked list|\.next\b/.test(info+' '+code))return ['Read each link as an address','A node contains a value and a link to another node. A pointer names one node, while following next moves to its neighbor. Two different nodes may store the same value.','Before changing a link, check how the rest of the list will stay reachable. The first node may also change, so pay attention to the returned head.'];
 if(/recurs|dfs|depth.first|tree/.test(title)||/\.left|\.right|def dfs/.test(code))return ['Follow one call at a time','Read the smallest case first. It supplies an answer without needing another call. The caller pauses while a smaller call works, then uses the returned value.','A repeated variable name in another call can hold a different value. Use the function and line shown at each step to follow the return to the parent.'];
 if(/brute|enumerat|compare every/.test(title))return ['Why the direct search works','The direct approach tries the possible candidates and checks each against the goal. Trace the first rejected candidate and identify the exact comparison that rejects it.','Look for repeated calculations as the next candidate is tried. Those repeats are often the part that a faster approach can avoid.'];
 if(/hash|dictionary|counter|\bset\b|lookup/.test(title))return ['Reading the lookup table','A set remembers whether a value is present. A dictionary associates each key with extra information, such as a count or a position. The key is what the algorithm can look up directly.','Pay attention to whether the current item is included at the time of the lookup. That order can change the answer.'];
 if(/bitwise|bits?|xor/.test(title))return ['Read the bits from the right','The rightmost bit represents 1. Each place to its left is worth twice as much. AND keeps shared ones, OR keeps either one, and XOR keeps positions that differ.','Compare one bit position at a time. A shift changes which position is being examined.'];
 const first=m.demo.events[0],last=m.demo.events.at(-1);
 return ['Check your understanding','Before you press Play, predict the first change. '+first[3], m.demo.end];
}

function renderGuide(q,m,title,intro,foot,idx){
 let nav='';
 if(m.length){
  nav='<div class="methods"><div class="eyebrow">Approaches · '+m.length+'</div><div id="pickers">'+m.map((v,i)=>'<button data-method="'+i+'"><span>'+(i+1)+'</span>'+esc(v.label)+(v.flag==='*'?'<em title="Recommended" aria-label="Recommended">★</em>':'')+'</button>').join('')+'</div><select id="methodChoice" aria-label="Choose approach">'+pick(m.map((v,i)=>[String(i),(i+1)+'. '+v.label+(v.flag==='*'?' ★':'')]),'')+'</select></div>';
 }
 const baseNotes='<p class="readnote">Each diagram follows a small example. Longer runs use selected checkpoints. Index labels start at 0 unless stated otherwise. Blue marks a position and gold marks changed data. ∅ means no value.</p>';
 $study.innerHTML=title+'<div class="reading"><section class="sidenotes"><div class="about">'+intro+'</div>'+nav+(m.length?baseNotes:'')+'</section><div class="paper"><article id="workarea"></article>'+foot+'</div></div>';
 if(m.length){
  const method=Number(new URLSearchParams(location.hash.split('?')[1]).get('method'))-1;
  selectMethod(m[method]?method:Math.max(0,idx),false);
  $('#methodChoice').onchange=e=>selectMethod(+e.target.value,false);
 }else if(lessons[q.key]){
  const [goal,label,...data]=lessons[q.key];
  $('#workarea').innerHTML='<div class="eyebrow">Concept lesson</div><h2>'+esc(label)+'</h2><div id="demoview"></div><div class="how"><h3>Try it yourself</h3><p>'+esc(data.at(-1))+'</p></div>';
  const pairs=data.slice(0,-1).map(x=>x.split('|'));
  const [start,...parts]=pairs;
  const last=parts.pop();
  const view=s=>s.split(' ');
  playing=player($('#demoview'),{python:'',begin:start[1],demo:{input:{example:view(start[0])},events:parts.map(([values,copy],j)=>[0,'focus','Follow the example',copy,{values:view(values)},'',j+1]),end:last[1],output:view(last[0])}});
 }else $('#workarea').innerHTML='<h2>'+esc(q.name)+'</h1>';
 $study.scrollTop=0;$('#exit').focus({preventScroll:true})
}
function pagebar(q){
 return '<div class="readbar"><div><button class="btn" id="exit" aria-label="Back to '+esc(sheet.title)+'">← <span>'+esc(sheet.title)+'</span></button><span class="crumb">'+esc(q.topic)+'</span><div class="flex">'+(who?.admin?'<button class="btn" data-edit>Edit entry</button>':'')+'<button class="icon '+(check(q,'saved')?'saved':'')+'" data-bookmark="'+q.uid+'" aria-label="Bookmark">'+ico.bookmark+'</button><button class="btn dark" id="mark">'+(check(q)?'Solved ✓':'Mark solved')+'</button></div></div></div>';
}

function openQuestion(id){
 const q=find(id);if(!q)return;
 const key=sheet.id+'/'+q.key+(sheet.rows.find(r=>r.key===q.key).uid===id?'':'/'+q.uid);
 if($study.open){history.replaceState(history.state,'','#'+key);study(q)}
 else{history.pushState({back:true},'','#'+key);study(q)}
}
function closeStudy(){
 if(history.state?.back)history.back();
 else{history.replaceState(null,'','#'+sheet.id);route()}
}
function top(title,id='exit'){
 return '<div class="smallhead"><span>'+esc(title)+'</span>'+(id==='exit'&&who?.admin?'<button class="btn" data-edit>Edit entry</button>':'')+'<button class="icon" aria-label="Close" id="'+id+'">'+ico.close+'</button></div>'
}
const guideCache=new Map();
async function study(q){
 playing?.stop();playing=null;const id=++runId;active=q;solution=null;hideNote();
 document.title=q.name+' · Study Hub';
 const title=pagebar(q);
 $study.innerHTML=title+'<p class="loading">Loading '+esc(q.name)+'…</p>';
 if(!$study.open)$study.showModal();
 $study.scrollTop=0;
 if(!q.theory){
  const file=detailKey(q);
  try{
   if(!guideCache.has(file)){
    const r=await fetch('/problems/'+file+'.json');
    if(!r.ok)throw Error();
    if(guideCache.size>=28)guideCache.delete(guideCache.keys().next().value);guideCache.set(file,await r.json())
   }
   if(id!==runId)return;
   solution=guideCache.get(file);
  }catch{if(id===runId)$study.innerHTML=title+'<div class="inner">Could not load this guide. <button class="link" data-read="'+q.uid+'">Retry</button></div>';return}
 }
 const m=solution?.methods||[];
 const idx=m.findIndex(v=>v.flag==='*'),pos=visible.findIndex(x=>x.uid===q.uid),prev=visible[pos-1],next=visible[pos+1];
 const goal=solution?.goal||lessons[q.key]?.[0];
 const primary=q.url||(!q.premium&&lc(q))||(!q.leetcode&&q.learn);
 let content='<div class="tags"><span class="tag '+q.level+'">'+esc(q.level)+'</span>'+(q.number?'<span class="small">#'+q.number+'</span>':'')+(q.pattern&&q.pattern!==q.topic?'<span class="small">'+esc(q.pattern)+'</span>':'')+'</div><h1 id="studytitle">'+esc(q.name)+'</h1>';
 if(goal)content+='<p class="goal">'+esc(goal)+'</p>';
 if(q.note)content+='<p class="example">'+esc(q.note)+'</p>';
 if(q.theory&&!goal)content+='<p>Watch this lesson and mark it complete when you’ve practiced the concept. It is a theory entry in the original sheet.</p>';
 if(q.premium&&filters.free)content+='<p class="small">LeetCode marks this problem as Premium. The code and videos here are available without a subscription.</p>';
 if(q.related)content+='<p class="small">The LeetCode exercise is a related variant. The code below addresses this sheet’s version.</p>';
 if(solution&&solution.source!=='original'&&solution.title.toLowerCase()!==q.name.toLowerCase())content+='<p class="small">The sheet links this entry to <b>'+esc(solution.title)+'</b>. The implementations follow that version. Check its inputs if the sheet uses a different variant.</p>';
 content+='<div class="resources">'+(primary?link(primary,q.url?'Practice ↗':q.learn===primary?'Article ↗':q.related?'Related ↗':'LeetCode ↗','btn soft'):'')+(q.premium&&!filters.free?link(lc(q),'Premium ↗','btn'):'')+link(video(q),ico.video+(q.videoURL?'YouTube':q.videoBy==='Related lesson'?'Related video':q.videoBy+' video'),'btn watch')+'</div>';
 const intro=content;
 content='';
 let refs=[];
 if(q.learn)refs.push(link(q.learn,'Striver reference'));
 if(solution?.source==='neetcode')refs.push(link('https://github.com/neetcode-gh/leetcode/blob/458175e3e750e29a405ab1e82bdbb12cc25594d3/articles/'+solution.ref+'.md','Adapted from NeetCode · MIT'));
 if(solution?.source==='doocs')refs.push(link('https://github.com/doocs/leetcode/blob/'+credits.doocsRev+'/'+solution.ref,'Adapted from Doocs · CC BY-SA 4.0'));
 if(refs.length)content+='<div class="refs">'+refs.join(' &nbsp; · &nbsp; ')+' &nbsp; <button class="link" data-credits>Credits</button></div>';
 content+='<div class="line"><button '+(prev?'data-read="'+prev.uid+'"':'disabled')+' class="btn">Previous</button><span class="small">'+(pos>=0?(pos+1)+' / '+visible.length:'')+'</span><button '+(next?'data-read="'+next.uid+'"':'disabled')+' class="btn">Next question</button></div>';
 renderGuide(q,m,title,intro,content,idx);
}
async function copy(btn,i){
 try{await navigator.clipboard.writeText(solution.methods[i][lang]);btn.textContent='Copied'}
 catch{const r=document.createRange();r.selectNodeContents($('#codepane pre code'));const s=window.getSelection();s.removeAllRanges();s.addRange(r);btn.textContent='Selected';notice('Code selected. Use your device’s Copy command.')}
 setTimeout(()=>btn.textContent='Copy code',1800)
}

function treeDiagram(raw){
 const tokens=raw.split(' '), pos=i=>{const k=Math.floor(Math.log2(i+1));return [170*(2*(i+1-2**k)+1)/2**k,20+k*48]};
 let lines='',nodes='';
 tokens.forEach((c,i)=>{
  if(c==='.')return;
  const [x,y]=pos(i),[a,b]=pos(Math.floor((i-1)/2<0?0:(i-1)/2));
  if(i)lines+='<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="#9aacae" stroke-width="2"/>';
  const focus=c[0]==='*',used=c[0]==='+';
  nodes+='<circle cx="'+x+'" cy="'+y+'" r="16" fill="'+(focus?'#ffe2ce':used?'#d9f2ea':'white')+'" stroke="'+(focus?'#d07a3d':used?'#5aaf9a':'#a3b5b9')+'"/><text x="'+x+'" y="'+(y+5)+'" fill="#182b32" font-family="Consolas,monospace" font-size="14" text-anchor="middle">'+escapeHTML(c.replace(/^[*+]/,''))+'</text>';
 });
 return '<svg class="tree" viewBox="0 0 340 136" role="img" aria-label="Tree in level order '+escapeHTML(raw)+'">'+lines+nodes+'</svg>'
}
function diagram(s){
 if(s.startsWith('T '))return treeDiagram(s.slice(2));
 return s.split(' / ').map(row=>'<div class="cells">'+row.split(' ').map(c=>{
 if(!c)return '';
 if(c[0]==='@'||['→','↔','↩','=','+','−'].includes(c))return '<span class="legendtext">'+escapeHTML(c.replace(/^@/,'').replaceAll('_',' '))+'</span>';
 return '<span class="cell '+(c[0]==='*'?'focus':c[0]==='+'?'used':'')+'">'+escapeHTML(c.replace(/^[*+]/,''))+'</span>'
 }).join('')+'</div>').join('')
}

function modal(title,html,wide=false){
 hideNote();panel.classList.toggle('wide',wide);
 panel.innerHTML=top('Study Hub','dismiss')+'<div class="inner"><h2 id="paneltitle">'+esc(title)+'</h2>'+html+'</div>';
 if(!panel.open)panel.showModal();
 panel.scrollTop=0
}
let googleReady;
function loadGoogle(){
 if(!googleReady)googleReady=api('googleConfig').then(async({config})=>{
  if(!config)return null;
  const library=await import('/google.js');
  library.start(config);
  return library;
 }).catch(()=>{googleReady=null;return null});
 return googleReady;
}
async function addGoogle(){
 const form=$('#auth');
 const google=await loadGoogle();
 if(!google||!form?.isConnected)return;
 const group=document.createElement('div');
 group.className='glogin';
 group.innerHTML='<button type="button" class="btn"><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.7-.06-1.4-.2-2H12v4.1h6a5.2 5.2 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8.1Z"/><path fill="#34A853" d="M12 23a10.5 10.5 0 0 0 7.3-2.7l-3.5-2.7a6.6 6.6 0 0 1-10-3.5H2.1v2.8A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.8 14.1a6.8 6.8 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8Z"/><path fill="#EA4335" d="M12 5.3c1.7 0 3.1.6 4.2 1.6L19.4 4A10.8 10.8 0 0 0 2.1 7.1l3.7 2.8A6.6 6.6 0 0 1 12 5.3Z"/></svg>Continue with Google</button><small>Google and password accounts save progress separately. The site owner gets admin access directly through Google.</small><div class="error" role="alert"></div><div class="divider">or use a password</div>';
 form.before(group);
 const btn=group.querySelector('button'),error=group.querySelector('.error');
 btn.onclick=async()=>{
  error.textContent='';btn.disabled=true;
  try{
   const idToken=await google.openGoogle();
   if(!form.isConnected||!panel.open)return;
   who=await api('google',{idToken});panel.close();render();notice(who.admin?'Signed in as admin. Open a question to edit it.':'Signed in as '+who.name);
  }catch(e){
   error.textContent=e.code==='auth/popup-blocked'?'Allow pop-ups for Study Hub to continue.':e.code==='auth/popup-closed-by-user'?'Google sign-in canceled.':e.code?'Google sign-in is unavailable. Please try again.':e.message;
  }finally{btn.disabled=false}
 };
}
function auth(mode='login'){
 const create=mode==='register',activation=mode==='activate';
 const title=activation?'Set up an admin password':create?'Create a free account':'Sign in';
 modal(title,'<div class="tabset">'+[['login','Sign in'],['register','Register'],['activate','Admin setup']].map(([k,t])=>'<button class="'+(mode===k?'active':'')+'" data-auth="'+k+'">'+t+'</button>').join('')+'</div><p class="small">'+(activation?'Optional password setup. For direct admin access, choose Sign in and continue with the owner’s Google account. To add a password login, enter the reserved address and private setup code from Vercel.':create?'Choose a unique username. Save it and your password in a password manager. There is no email recovery. Guest progress stays separate on this device.':'Your progress and saved questions follow your account.')+'</p><form id="auth"><label>'+(activation?'Admin email':create?'Username':'Username or admin email')+'<input type="'+(activation?'email':'text')+'" name="login" required autocapitalize="none" autocomplete="username" maxlength="180"></label>'+(activation?'<label>One-time setup code<input type="password" autocomplete="off" name="setup" required></label>':'')+'<label>Password<input name="password" type="password" required minlength="10" maxlength="72" placeholder="At least 10 characters" autocomplete="'+(mode==='login'?'current-password':'new-password')+'"></label>'+(mode!=='login'?'<label>Confirm password<input type="password" required name="repeat" autocomplete="new-password"></label>':'')+'<span role="alert" class="error"></span><button class="btn dark">'+title+'</button></form>');
 if(!activation)addGoogle();
 formHandler(async data=>{
  if(mode!=='login'&&data.password!==data.repeat)throw Error('The passwords do not match.');
  delete data.repeat;
  who=await api(mode,data);panel.close();render();notice('Signed in as '+who.name)
 })
}
function formHandler(fn){
 const form=$('#panel form');
 form.onsubmit=async e=>{
  e.preventDefault();const message=form.querySelector('.error'),b=form.querySelector('button[type=submit]')||form.querySelector('button');
  b.disabled=true;message.textContent='';
  try{await fn(Object.fromEntries(new FormData(form)))}catch(e){message.textContent=e.message}finally{b.disabled=false}
 }
}
function account(){
 if(!who){auth();return}
 const values=Object.values(who.progress);
 modal(who.name,'<p>'+values.filter(x=>x.solved).length+' completed · '+values.filter(x=>x.saved).length+' saved across all sheets.</p>'+(who.admin?'<p class="example">Administrator access is active. Open a question and select <b>Edit entry</b> to change that sheet’s title, level, topic, practice link, video or study note.</p>':'')+'<div class="flex">'+(who.google?'<span class="small">Signed in with Google</span>':'<button class="btn" id="password">Change password</button>')+'<button class="btn dark" id="logout">Sign out</button></div>')
}
function password(){
 modal('Change password','<p class="small">This will sign out your other sessions.</p><form><label>Current password<input name="current" required type="password" autocomplete="current-password"></label><label>New password<input name="next" type="password" required minlength="10" maxlength="72" autocomplete="new-password"></label><label>Confirm password<input name="repeat" required type="password" autocomplete="new-password"></label><span class="error" role="alert"></span><button class="btn dark">Update password</button></form>');
 formHandler(async d=>{if(d.next!==d.repeat)throw Error('Passwords must match.');delete d.repeat;await pending;who=await api('password',d);panel.close();notice('Password updated.')})
}
function editor(){
 if(!who?.admin||!active)return;
 const q=active,id=q.uid;
 const field=(name,label,v,extra='')=>'<label>'+esc(label)+'<input name="'+name+'" '+extra+' value="'+esc(v)+'"></label>';
 modal('Edit sheet entry','<p class="small">Changes apply to this entry on '+esc(sheet.title)+' for everyone. Blank links restore the defaults. Changes can take a minute to appear on another device.</p><form>'+field('name','Title',q.name,'required maxlength="160"')+field('topic','Topic',q.topic,'required maxlength="110"')+'<label>Level<select name="level">'+pick(['Easy','Medium','Hard','Lesson'].map(t=>[t,t]),q.level)+'</select></label>'+field('url','Practice URL override',q.url,'type="url" placeholder="'+esc(lc(q)||q.learn||'https://leetcode.com/')+'"')+field('videoURL','YouTube URL override',q.videoURL,'type="url" placeholder="'+esc(video(q))+'"')+'<label>Study note<textarea maxlength="4000" name="note">'+esc(q.note)+'</textarea></label><span class="error" role="alert"></span><button class="btn dark" type="submit">Save changes</button><button class="btn" type="button" id="restore">Restore original entry</button></form>');
 const save=async d=>{const result=await api('edit',{...d,uid:id});edits=result.edits;panel.close();fresh();render();await study(find(id));notice('Entry updated.')};
 formHandler(save);$('#restore').onclick=async e=>{if(e.target.textContent!=='Confirm restore'){e.target.textContent='Confirm restore';return}try{await save({reset:true})}catch(error){$('#panel .error').textContent=error.message}}
}
function info(){
 modal('How to study','<p>Choose a creator, then a sheet. Select a title for the guide or use LeetCode to practice in a new tab. The red play button opens a YouTube lesson.</p><p><b>Free links</b> keeps the full list and replaces known Premium destinations with the included material. Independent sites can change their access rules. No purchase is required here.</p><p>Pick an approach to see its explanation, interactive diagram and code. Use the arrow keys, slider or Play to step through the example. Switch language in the code panel. Copy link opens that exact approach. Some methods show slow baselines or constraint-breaking comparisons for study.</p><p><b>Guest progress</b> stays in this browser. A free username and password save progress privately across devices. Check an entry when you finish it. Identical questions can share progress across sheets. A bookmark saves an entry for review.</p><p>Striver levels map Basic to Easy, Core to Medium, and Pro to Hard. Sheet names are preserved even if the current list is shorter. Lessons are separate from practice tasks. Some linked LeetCode exercises use different input formats.</p><p>Each implementation is a separate example. LeetCode supplies node classes and common imports. Time and space notes describe the approach and may vary by language. Deep recursive or brute-force versions can exceed judge limits.</p><p class="small">Account storage uses Vercel Hobby. If the free storage quota runs out, use guest mode until it resets.</p>',true)
}
function sources(){
 modal('Sources & licenses','<p>Study Hub by Chirag Dhunna. Sheet titles, problem references and original video links are credited to their creators. This independent study tool does not represent LeetCode, NeetCode or takeUforward.</p><div class="refs">'+catalog.map(x=>link(x.url,x.title)).join(' · ')+'</div><p>The Blind 75 walkthroughs and additional practice examples are original to this guide. Other explanations and code are adapted from the projects below, with formatting, interface and language changes. Some entries link to a related YouTube tutorial when the original sheet has no video.</p><h3>NeetCode</h3><div class="refs">'+link('https://github.com/neetcode-gh/leetcode/tree/'+credits.neon,'neetcode-gh/leetcode · MIT')+'</div><pre>'+esc(credits.neetcode)+'</pre><h3>Doocs</h3><div class="refs">'+link('https://github.com/doocs/leetcode/tree/'+credits.doocsRev,'Doocs LeetCode solutions')+' · '+link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'</div><p>The Doocs adaptations are distributed under CC BY-SA 4.0. Per-entry source links identify them.</p><details><summary>Full CC BY-SA license</summary><pre>'+esc(credits.doocs)+'</pre></details>',true)
}
function route(){
 const [id,key,entry]=location.hash.slice(1).split('?')[0].split('/');
 const current=catalog.find(x=>x.id===id)||sheet||catalog[0];
 const changed=sheet?.id!==current.id;
 if(changed){sheet=current;fresh();last[sheet.creator]=sheet.id}
 if(changed||!$('#list')||prepRoutes.includes(id)){render();window.scrollTo(0,0)}
 if(key&&$('#list')){
  const q=rows().find(r=>r.key===key&&(!entry||entry===r.uid));
  if(q){study(q);return}
 }
 if($study.open){playing?.stop();runId++;hideNote();$study.close();active=null;solution=null}
 if($('#list'))document.title=sheet.title+' · Study Hub'
}
document.addEventListener('change',e=>{if(e.target.dataset.done)status(e.target.dataset.done,'solved',e.target.checked)});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if(d.subject)changeSheet(d.subject==='DSA'?sheet.id:d.subject.toLowerCase());
 if(d.sheet)changeSheet(d.sheet);
 if('topic'in d){filters.topic=topicList()[d.topic-1]||'';folded.clear();renderResults();window.scrollTo(0,0)}
 if('fold'in d){const t=topicList()[d.fold];if(folded.has(t))folded.delete(t);else folded.add(t);renderResults()}
 if('clear'in d){fresh();render();$('#query').focus({preventScroll:true})}
 if(d.read)openQuestion(d.read);
 if(d.bookmark){const q=find(d.bookmark);status(q.uid,'saved',!check(q,'saved'));if($study.open)b.classList.toggle('saved',check(q,'saved'))}
 if('step'in d)displayStep(+d.step);
 if('method'in d)selectMethod(+d.method);
 if(d.lang){lang=d.lang;persist('study-lang',lang);paintCode()}
 if(b.id==='wrapCode'){
  wrapCode=!wrapCode;persist('study-code-wrap',{enabled:wrapCode});
  b.setAttribute('aria-pressed',wrapCode);
  b.closest('.code').classList.toggle('wrapped',wrapCode);
 }
 if('copy'in d)copy(b,+d.copy);
 if('account'in d)account();
 if('auth'in d)auth(d.auth);
 if('info'in d)info();
 if('edit'in d)editor();
 if('credits'in d)sources();
 if(b.id==='mark')status(active.uid,'solved',!check(active));
 if(b.id==='forward')displayStep((step+1)%solution.steps.length);
 if(b.id==='back')displayStep(step-1);
 if(b.id==='password')password();
 if(b.id==='exit')closeStudy();
 if(b.id==='dismiss')panel.close();
 if(b.id==='logout'){
  b.disabled=true;
  try{await pending;await api('logout');who=null;panel.close();render();notice('Signed out. Showing guest progress.')}
  catch(e){notice(e.message)}finally{b.disabled=false}
 }
});
for(const d of [$study,panel])d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d===panel?panel.close():closeStudy()
});
$study.oncancel=e=>{e.preventDefault();closeStudy()};
$study.onkeydown=e=>{if(playing&&['ArrowRight','ArrowLeft'].includes(e.key)&&!e.target.closest('select,input,textarea,.vbody,pre')){const stride=e.key==='ArrowRight'?1:-1;if(e.target.closest('.handrun'))displayStep(step+stride);else playing.advance(stride);e.preventDefault()}};
panel.onclose=()=>{if(panel.contains($('#notice')))hideNote()};
const readJSON=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(url.startsWith('/api/')?7000:30000)});if(!r.ok)throw Error('load');return r.json()};
let credits;
async function init(){
 try{
  [catalog,credits]=await Promise.all([readJSON('/catalog.json'),readJSON('/credits.json')]);
  fresh();
  const loadEdits=readJSON('/api/study?action=edits').then(r=>edits=r.edits).catch(()=>{});
  await Promise.all([session(),loadEdits]);route();
  window.addEventListener('hashchange',route)
 }catch(e){console.error(e);$('#app').innerHTML='<div class="empty">Unable to load the sheets. <a class="link" href="/">Reload</a></div>'}
}
init();
