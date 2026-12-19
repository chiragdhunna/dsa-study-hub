const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const own=(a,k)=>Object.hasOwn(a,k);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const flat=v=>v===null?'∅':v===true?'true':v===false?'false':v===''?'""':String(v);
function text(v){
 if(!v||typeof v!=='object')return flat(v);
 if(Array.isArray(v))return '['+v.map(text).join(', ')+']';
 if(v.chain)return v.chain.join(' → ');
 if(v.tree)return 'Root '+v.tree[0];
 if(v.map)return '{'+v.map.map(([k,x])=>text(k)+' → '+text(x)).join(', ')+'}';
 if(v.graph)return v.vertices.length+' vertices';
 return text(v.queue||v.set||[]);
}
const short=v=>{const s=text(v);return esc(s.length>76?s.slice(0,73)+'…':s)};
const tag=v=>'<span class="mathval">'+short(v)+'</span>';
const indices=new Set(['i','j','k','l','r','p','q','idx','index','start','end','lo','hi','mid','left','right','slow','fast','low','high','top','bottom','pos','cur','curr','front','back','tail','head','pivot','pointer']);
function point(env,i,n,kind){
 const hits=[];
 for(const [k,val] of Object.entries(env)){
  if(kind==='nodes'&&val?.chain?.[0]===i)hits.push(k);
  else if(kind==='indices'&&indices.has(k)&&val===i&&val>=0&&val<n&&k!=='k')hits.push(k);
 }
 return hits.slice(0,3).join(' · ');
}
function cells(a,env,old,chain=false,relation=''){
 const length=a.length;
 if(!length)return '<span class="noitems">Empty</span>';
 const marks=a.map((v,i)=>point(env,chain?v:i,length,chain?'nodes':'indices'));
 const labeled=marks.some(Boolean);
 let left=env.left??env.l??env.lo, right=env.right??env.r??env.hi;
 const windowed=!chain&&Number.isInteger(left)&&Number.isInteger(right)&&left>=0&&left<right&&right<length;
 return '<div class="vstrip '+(length>8?'smallcells':'')+'">'+a.map((v,i)=>{
   const hot=marks[i]||(!labeled&&env.x===v&&a.indexOf(v)===i&&a.lastIndexOf(v)===i);
   const diff=old!==undefined&&!same(old?.[i],v);
   return (i&&chain?'<span class="chainarrow">'+(relation==='double'?'↔':'→')+'</span>':'')+
    '<div class="vslot '+(hot?'hot ':'')+(diff?'delta ':'')+(windowed&&i>=left&&i<=right?'interval':'')+'">'+
    (!chain?'<small>'+i+'</small>':'')+'<b>'+short(v)+'</b>'+(labeled?'<em>'+esc(marks[i]||' ')+'</em>':'')+'</div>'
 }).join('')+'</div>'
}
function grid(a,env,old){
 const r=env.row??env.r??env.i,c=env.col??env.c??env.j;
 return '<div class="vgrid">'+a.map((row,i)=>'<div>'+row.map((v,j)=>{
  const cl=i===r&&j===c?'hot':old&&!same(old?.[i]?.[j],v)?'delta':v===1||v==='1'?'land':v===0||v==='0'?'sea':'';
  return '<b class="'+cl+'">'+(v===2147483647?'∞':short(v))+'</b>'
 }).join('')+'</div>').join('')+'</div>'
}
function picture(v,env){
 const places=[],links=[];
 let w=320,h=184;
 if(v.tree){
  const depth=Math.floor(Math.log2(v.tree.length||1));
  w=Math.max(250,Math.pow(2,depth)*44);h=(depth+1)*59;
  v.tree.forEach((item,i)=>{
   if(item==null)return;
   const level=Math.floor(Math.log2(i+1)),num=2**level;
   places.push({key:i,value:item,x:w*(i-num+1.5)/num,y:level*59+28});
   if(i)links.push([Math.floor((i-1)/2),i])
  });
 }else{
  const vs=v.vertices;
  w=vs.length<=3?248:300;h=vs.length<=2?72:190;
  vs.forEach((item,i)=>{
   const angle=2*Math.PI*i/vs.length-Math.PI/2;
   places.push({key:item,value:item,x:w/2+(w/2-40)*(vs.length===2?2*i-1:Math.cos(angle)),y:h/2+(vs.length===2?0:(h/2-28)*Math.sin(angle))})
  });
  links.push(...v.graph);
 }
 const edge=links.map(([a,b,c])=>{
  const u=places.find(p=>p.key===a),z=places.find(p=>p.key===b);
  if(!u||!z)return '';
  if(a===b)return '<path d="M'+(u.x-14)+' '+u.y+'q-25 -41 14 -18" stroke="#648d8a" fill="none" stroke-width="2"/>';
  const ang=Math.atan2(z.y-u.y,z.x-u.x),endX=z.x-19*Math.cos(ang),endY=z.y-19*Math.sin(ang);
  const arrow=v.directed?'<path d="M0 0l-9 -5v10Z" transform="translate('+endX+' '+endY+') rotate('+(ang*180/Math.PI)+')" fill="#538886"/>':'';
  return '<path d="M'+u.x+' '+u.y+'L'+endX+' '+endY+'" stroke="#88a7a6" stroke-width="2"/>'+arrow+(c==null?'':'<text class="weight" x="'+((u.x+z.x)/2)+'" y="'+((u.y+z.y)/2+4)+'">'+esc(c)+'</text>')
 }).join('');
 const nodes=places.map(p=>{
  const hit=Object.entries(env).some(([k,x])=>v.tree?x?.tree?.[0]===p.value:['node','u','v','cur','curr','src','dest','nei','neighbor','a','b'].includes(k)&&x===p.value);
  const seen=(env.seen?.set||env.visited?.set||[]).includes(p.value);
  return '<g transform="translate('+p.x+' '+p.y+')" class="'+(hit?'active':seen?'seen':'')+'"><circle r="17"/><text y="5">'+esc(p.value)+'</text></g>'
 }).join('');
 return '<svg class="graph" role="img" aria-label="'+esc(v.tree?'Binary tree in level order '+text(v.tree):'Graph edges '+text(v.graph))+'" viewBox="0 0 '+w+' '+h+'" style="width:'+w+'px">'+edge+nodes+'</svg>'
}
function graphic(v,env,old,name,main=false){
 if(name==='pattern'&&Array.isArray(v))return '<pre class="printed">'+esc(v.join('\n'))+'</pre>';
 if(v?.tree||v?.graph)return picture(v,env);
 if(v?.chain)return cells(v.chain,env,old?.chain,true)+(v.cycle!==undefined?'<span class="arcnote">↩ Tail links back to node '+esc(v.chain[v.cycle])+'</span>':'')+(v.random?'<span class="arcnote">Random links · '+v.random.map((r,i)=>esc(v.chain[i])+' → '+short(r)).join(' &nbsp; ')+'</span>':'');
 if(Array.isArray(v)){
  if(name==='calls')return '<div class="calls">'+v.map((op,i)=>'<b>'+(i+1)+' &nbsp;'+esc(op)+'</b>').join('')+'</div>';
  if(v.length&&v.every(Array.isArray))return grid(v,env,old);
  if(v.length&&v.every(x=>x?.chain))return v.map(item=>cells(item.chain,{},null,true)).join('');
  if(/stack|stk/i.test(name)&&v.length)return '<div class="vstack">'+v.map(x=>'<b>'+short(x)+'</b>').reverse().join('')+'</div>';
  return cells(v,env,old)
 }
 if(v?.map){
  const pairs=v.map.map(([k,x],i)=>'<div class="pair '+(old&&!same(old.map?.[i],v.map[i])?'changed':'')+'">'+tag(k)+'<span>→</span>'+tag(x)+'</div>').join('');
  return '<div class="pairs">'+(pairs||'<span class="noitems">'+(v.sparse?'No active entries':'Empty table')+'</span>')+(v.size>v.map.length?'<small>'+(v.sparse?'Sparse view · ':'')+v.size+' slots</small>':'')+'</div>'
 }
 if(v?.set||v?.queue){
  const set=v.set||v.queue;
  return '<div class="set">'+(v.set?'{':'out ← ')+(set.length?set.map(x=>'<b class="'+(old&&!(old.set||old.queue||[]).includes(x)?'changed':'')+'">'+short(x)+'</b>').join(''):'<span class="noitems">Empty</span>')+(v.set?'}':' ← in')+'</div>'
 }
 if(typeof v==='string'&&main&&v.length>1&&v.length<18&&!/\s/.test(v))return cells([...v],env,old);
 return '<span class="number">'+short(v)+'</span>'
}
const meaning={i:'index',j:'index',idx:'index',l:'left',r:'right',mid:'middle',lo:'lower bound',hi:'upper bound',n:'size',res:'result',ans:'answer',cur:'current',prev:'previous',dist:'distance',cnt:'count',freq:'counts',dp:'saved answers',q:'queue',st:'stack',memo:'saved answers',seen:'seen so far',visited:'visited',need:'needed',carry:'carry'};
function box(name,v,env,old,main,changed){
 const coords=own(env,'c')&&own(env,'r');
 const label=coords&&name==='r'?'row':coords&&name==='c'?'column':name==='q'&&!v?.queue?'':name==='st'&&!Array.isArray(v)?'':meaning[name];
 return '<div class="vbox '+(changed?'changed':'')+'"><div class="vlabel">'+esc(name)+(label?' <span>· '+esc(label)+'</span>':'')+'</div><div class="vbody">'+graphic(v,env,old,name,main)+'</div></div>'
}
export function stage(demo,step){
 const frames=demo.events;
 const current=frames[step-1],last=step===frames.length+1;
 const prev=frames[step-2]?.[4]||{};
 const env=current?.[4]||{};
 const inputs=Object.entries(demo.input);
 const focus=current?.[1]==='focus';
 let board='',changed=[],rest=[];
 for(const [key,v] of inputs){
  const has=own(env,key);
  const mutated=has&&typeof v==='object'&&v!==null&&Array.isArray(v)&&Array.isArray(env[key])&&!same(env[key],v);
  if(!last||inputs.length<=2)board+=box(key,mutated?env[key]:v,env,v?.chain?v:prev[key],true,mutated);
 }
 if(last)return '<div class="scene result"><div class="eyebrow">Example output</div><div class="vbody">'+graphic(demo.output,{},undefined,demo.pattern?'pattern':'output',true)+'</div></div>';
 for(const [key,v] of Object.entries(env)){
  if(own(demo.input,key)&&(same(v,demo.input[key])||demo.input[key]?.graph&&Array.isArray(v)||(Array.isArray(v)&&Array.isArray(demo.input[key]))))continue;
  const diff=!same(prev[key],v);
  const item=box(key,v,env,prev[key],focus,diff);
  (diff?changed:rest).push(item)
 }
 const state=changed.concat(rest);
 const extra=state.slice(6);
 return '<div class="scene"><div class="viztitle">'+(step?'Input & pointers':'Example input')+'</div><div class="vgroup input">'+board+'</div>'+
  (state.length?'<div class="viztitle">'+(focus?'Work it out':'Working values')+'</div><div class="vgroup state">'+state.slice(0,6).join('')+'</div>':'')+
  (extra.length?'<details class="extra"><summary>Show '+extra.length+' more values</summary><div class="vgroup state">'+extra.join('')+'</div></details>':'')+'</div>'
}
export function player(node,method,start=0){
 const demo=method.demo,frames=demo.events,limit=frames.length+1;
 const lines=method.python.split('\n');
 let step=start, timer=null;
 node.innerHTML='<section class="walk" aria-label="Interactive dry run"><div class="walktop"><h3><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="m10 8 6 4-6 4z" fill="currentColor"/></svg>Dry run</h3><span class="runid"></span><select class="speed" aria-label="Playback speed" title="Playback speed"><option value="5400">0.5×</option><option value="2700" selected>1×</option><option value="1800">1.5×</option><option value="1350">2×</option></select><button class="vreset"  title="Start over" aria-label="Restart walkthrough">↺</button></div><div class="liveboard"></div><div class="story"><div aria-live="polite"><b class="what"></b><p class="reason"></p></div><div class="operation"></div></div><div class="transport"><button class="btn backstep" aria-label="Previous step">←</button><button class="btn playstep">▶ Play</button><input aria-label="Walkthrough step" type="range" class="scrub" min="0" max="'+limit+'"><button class="btn dark nextstep">Next →</button></div></section>';
 const get=s=>node.querySelector('.'+s);
 get('walktop').after(get('transport'));
 try{const saved=localStorage.getItem('study-speed');if(['5400','2700','1800','1350'].includes(saved))get('speed').value=saved}catch{}
 get('speed').onchange=()=>{
  try{localStorage.setItem('study-speed',get('speed').value)}catch{}
  if(timer){stop();get('playstep').click()}
 };
 function stop(){clearInterval(timer);timer=null;get('playstep').textContent='▶ Play'}
 function fitDiagrams(){
  for(const track of node.querySelectorAll('.vbody')){
   if(track.scrollWidth<=track.clientWidth+1){
    track.removeAttribute('tabindex');
    track.removeAttribute('role');
    track.removeAttribute('aria-label');
    continue;
   }
   track.tabIndex=0;
   track.setAttribute('role','region');
   track.setAttribute('aria-label','Diagram · scroll sideways for more values');
   const hot=track.querySelector('.hot,.delta');
   if(hot)track.scrollLeft+=hot.getBoundingClientRect().left-track.getBoundingClientRect().left-track.clientWidth/2+hot.clientWidth/2;
  }
 }
 // Overflow hints can change the player's height. Update them after layout.
 let lastWidth=node.clientWidth, resizeFrame;
 const resize=new ResizeObserver(([entry])=>{
  if(lastWidth!==entry.contentRect.width){
   lastWidth=entry.contentRect.width;
   cancelAnimationFrame(resizeFrame);
   resizeFrame=requestAnimationFrame(fitDiagrams);
  }
 });
 resize.observe(node);
 function draw(num){
  step=Math.max(0,Math.min(num,limit));
  const end=step===limit, f=frames[step-1], prev=frames[step-2];
  const line=end?demo.line:f?.[0];
  get('runid').textContent='Step '+(step+1)+' of '+(limit+1);
  get('liveboard').innerHTML=stage(demo,step);
  fitDiagrams();
  get('what').textContent=end?'Read the answer':step?f[2]:'Start with the input';
  get('reason').textContent=end?demo.end:step?f[3]:method.begin||'The example stays the same as you change approaches. Follow the highlighted values one step at a time.';
  const gap=f&&prev&&f[6]>prev[6]+1;
  get('operation').innerHTML=(gap?'<small>Selected checkpoint · intermediate steps skipped</small>':'')+(line&&lines[line-1]?'<div class="refline"><span>Python · '+line+'</span><code>'+esc(lines[line-1].trim())+'</code></div>':'');
  node.dataset.currentLine=String(line||0);
  node.dispatchEvent(new CustomEvent('traceframe',{bubbles:true}));
  get('scrub').value=step;
  get('scrub').style.setProperty('--fill',step*100/limit+'%');
  get('scrub').setAttribute('aria-valuetext','Step '+(step+1)+' of '+(limit+1));
  get('backstep').disabled=step===0;
  get('nextstep').textContent=end?'Replay':'Next →';
  if(timer && step<limit && !node.closest('dialog')?.open)stop();
  if(end)stop();
 }
 function move(n){stop();draw(n)}
 get('vreset').onclick=()=>move(0);
 get('backstep').onclick=()=>move(step-1);
 get('nextstep').onclick=()=>move(step===limit?0:step+1);
 get('scrub').oninput=e=>move(+e.target.value);
 get('playstep').onclick=()=>{
  if(timer){stop();return}
  draw(step===limit?0:step);
  get('playstep').textContent='Ⅱ Pause';
  timer=setInterval(()=>{if(!node.isConnected||document.hidden||!node.closest('dialog')?.open){stop();return} draw(step+1)},Number(get('speed').value))
 };
 draw(step);
 return {stop(){resize.disconnect();cancelAnimationFrame(resizeFrame);stop()},advance:n=>move(step+n)}
}


