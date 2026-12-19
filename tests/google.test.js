import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {SignJWT,generateKeyPair,createLocalJWKSet,exportJWK} from 'jose';
import {verifyGoogle} from '../lib/firebase.js';
import {createService} from '../lib/service.js';
import {memory} from './memory.js';

const session=r=>r.cookie.split(';')[0].split('=')[1];
const edit={uid:'blind75-0',name:'Example',topic:'Arrays',note:'Review',level:'Easy',url:'https://leetcode.com/problems/two-sum/',videoURL:'https://youtu.be/KLlXCFG5TnA'};

async function fixture(){
  const config={projectId:'test-study',appId:'test',authDomain:'test-study.firebaseapp.com',apiKey:'test'};
  const env={SESSION_KEY:randomBytes(36).toString('hex'),ADMIN_EMAIL:'admin@example.test',FIREBASE_WEB_CONFIG:JSON.stringify(config)};
  const {publicKey,privateKey}=await generateKeyPair('RS256');
  const localKey=createLocalJWKSet({keys:[{...await exportJWK(publicKey),kid:'demo'}]});
  const db=memory();
  const service=createService(db,env,(token,cfg)=>verifyGoogle(token,cfg,localKey));
  const now=Math.floor(Date.now()/1000);
  const make=(edits={})=>new SignJWT({
    iss:'https://securetoken.google.com/'+config.projectId,aud:config.projectId,sub:'uid-1',name:'Learner',
    firebase:{sign_in_provider:'google.com'},email:'student@example.test',email_verified:true,auth_time:now,...edits
  }).setProtectedHeader({alg:'RS256',kid:'demo'}).setIssuedAt().setExpirationTime('3m').sign(privateKey);
  const sign=async(edits={},data={})=>service({action:'google',ip:'test',data:{...data,idToken:await make(edits)}});
  const call=(action,token,data={})=>service({action,ip:'test',token,data});
  return {env,db,sign,call,now};
}

test('Only recent, verified Firebase Google claims for this project can sign in',async()=>{
  const {env,sign,now}=await fixture();
  for(const invalid of [
    {aud:'another-project'},{iss:'https://securetoken.google.com/other'},
    {auth_time:now-7200},{email_verified:false},{email:undefined},
    {firebase:{sign_in_provider:'password'}},{firebase:{sign_in_provider:'google.com',tenant:'other'}}
  ]){
    assert.equal((await sign({email:env.ADMIN_EMAIL,...invalid})).status,401);
  }
});

test('A Google student cannot supply admin privileges or edit other data',async()=>{
  const {env,sign,call}=await fixture();
  const first=await sign({name:env.ADMIN_EMAIL},{email:env.ADMIN_EMAIL,role:'admin',admin:true});
  assert.equal(first.status,200);
  assert.equal(first.body.admin,false);
  assert.equal(first.body.google,true);
  const token=session(first);
  assert.equal((await call('edit',token,edit)).status,403);
  assert.equal((await call('status',token,{key:'two-sum',field:'solved',value:true})).status,200);
  assert.equal((await sign()).body.progress['two-sum'].solved,true);
  assert.deepEqual((await sign({sub:'uid-2'})).body.progress,{});
});

test('The verified owner can edit directly without a password or setup code',async()=>{
  const {db,env,sign,call}=await fixture();
  const google=await sign({email:env.ADMIN_EMAIL.toUpperCase()});
  assert.equal(google.status,200);
  assert.equal(google.body.google,true);
  assert.equal(google.body.admin,true);
  const token=session(google);
  const account=(await db.read(token.split('.')[0])).value;
  assert.equal(account.pw,undefined);
  assert.ok(!JSON.stringify(account).toLowerCase().includes(env.ADMIN_EMAIL));
  assert.equal((await call('session',token)).body.admin,true);
  assert.equal((await call('status',token,{key:'two-sum',field:'saved',value:true})).body.admin,true);
  assert.equal((await call('edit',token,edit)).status,200);
  assert.equal((await call('edits')).body.edits[edit.uid].note,edit.note);
  const student=session(await sign({sub:'uid-2'}));
  assert.equal((await call('edit',student,{uid:edit.uid,reset:true})).status,403);
  assert.equal((await call('edit',token,{uid:edit.uid,reset:true})).status,200);
  assert.equal((await call('logout',token)).status,200);
  assert.equal((await call('edit',token,edit)).status,401);
  assert.equal((await sign({email:env.ADMIN_EMAIL})).body.progress['two-sum'].saved,true);
});

test('Existing Google progress follows the UID, but only the new verified session is elevated',async()=>{
  const {env,sign,call}=await fixture();
  const old=session(await sign());
  await call('status',old,{key:'two-sum',field:'solved',value:true});
  const owner=await sign({email:env.ADMIN_EMAIL});
  const fresh=session(owner);
  assert.equal(owner.body.progress['two-sum'].solved,true);
  assert.equal((await call('edit',old,edit)).status,403);
  assert.equal((await call('edit',fresh,edit)).status,200);
  env.ADMIN_EMAIL='different@example.test';
  assert.equal((await call('session',fresh)).body.admin,false);
  assert.equal((await call('edit',fresh,edit)).status,403);
  const changed=await sign();
  assert.equal(changed.body.admin,false);
  assert.equal((await call('session',fresh)).status,401);
});
