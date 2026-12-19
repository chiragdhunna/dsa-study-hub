import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {createService} from '../lib/service.js';
import {memory} from './memory.js';

const read=file=>JSON.parse(readFileSync(new URL('../public/'+file+'.json', import.meta.url),'utf8'));
const sheets=read('catalog');
test('Each practice entry has three languages and a video, and each Blind 75 guide has a dry run',()=>{
  const ids = new Set(), seen = new Set();
  let methods=0;
  assert.deepEqual(sheets.map(s=>s.rows.length),[75,150,250,179,495,150,75,68]);
  for (const s of sheets) {
    for (const row of s.rows) {
      assert.ok(!ids.has(row.uid),row.uid);
      ids.add(row.uid);
      assert.match(row.video,/^[\w-]{11}$/,row.name);
      assert.match(row.key,/^[a-z0-9][a-z0-9-]{0,145}$/,row.key);
      if (row.leetcode) assert.match(row.leetcode,/^[a-z0-9-]+$/,row.name);
      if (row.theory) continue;
      const key=row.solution||row.key;
      const p=read('problems/'+key);
      if(s.id==='blind75') assert.ok(p.steps?.length>1,key);
      if(seen.has(key)) continue;
      seen.add(key);
      assert.ok(p.methods.some(m=>m.flag==='*'),key);
      for(const m of p.methods){
        methods++;
        for(const field of ['label','why','python','cpp','java']) assert.ok(m[field]?.trim(),key+' '+field);
      }
    }
  }
  assert.equal(seen.size,560);
  assert.equal(methods,1399);
});
const random=()=>randomBytes(24).toString('hex');
function fixture(){
  const env={SESSION_KEY:random(), ADMIN_EMAIL:'admin@example.test', ADMIN_SETUP_CODE:random()};
  const service=createService(memory(),env);
  const call=(action,data={},token)=>service({action,data,token,ip:'test'});
  return {env,call};
}
const session=r=>r.cookie.split(';')[0].split('=')[1];
test('A student can sync a bookmark and a solve, with no access to other accounts or edits',async()=>{
  const {call}=fixture();
  const login={login:'tara',password:random()};
  const result=await call('register',login);
  assert.equal(result.status,200);
  assert.match(result.cookie,/HttpOnly.*Secure/);
  assert.equal(result.body.admin,false);
  assert.equal((await call('register',login)).status,409);
  const token=session(result);
  assert.equal((await call('edit',{},token)).status,403);
  const changes=await Promise.all(['solved','saved'].map(field=>call('status',{field,key:'two-sum',value:true},token)));
  assert.ok(changes.every(x=>x.status===200));
  const other=await call('register',{login:'ian',password:random()});
  assert.deepEqual(other.body.progress,{});
  const next=await call('login',login);
  assert.deepEqual(next.body.progress,{'two-sum':{solved:true,saved:true}});
  const changed=await call('password',{current:login.password,next:random()},session(next));
  assert.equal(changed.status,200);
  assert.equal((await call('session',{},token)).status,401);
  assert.equal((await call('logout',{},session(changed))).status,200);
  assert.equal((await call('session',{},session(changed))).status,401);
});
test('Reserved admin has one-time setup, validation, public edits and rollback',async()=>{
  const {call,env}=fixture();
  const login={login:env.ADMIN_EMAIL,password:random()};
  assert.equal((await call('register',login)).status,403);
  assert.equal((await call('activate',{...login,setup:random()})).status,403);
  const data={...login,setup:env.ADMIN_SETUP_CODE};
  const admin=await call('activate',data);
  assert.equal(admin.body.admin,true);
  assert.equal((await call('activate',data)).status,409);
  const id=session(admin);
  const edit={uid:'blind75-0',name:'Example',topic:'Arrays',note:'Review',level:'Easy',url:'https://leetcode.com/problems/two-sum/',videoURL:'https://youtu.be/KLlXCFG5TnA'};
  assert.equal((await call('edit',{...edit,url:'https://example.org/'},id)).status,400);
  assert.equal((await call('edit',edit,id)).status,200);
  assert.equal((await call('edits')).body.edits[edit.uid].name,'Example');
  assert.equal((await call('edit',{uid:edit.uid,reset:true},id)).status,200);
  assert.deepEqual((await call('edits')).body.edits,{});
});
