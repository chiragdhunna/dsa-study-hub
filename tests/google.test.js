import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {SignJWT,generateKeyPair,createLocalJWKSet,exportJWK} from 'jose';
import {verifyGoogle} from '../lib/firebase.js';
import {createService} from '../lib/service.js';
import {memory} from './memory.js';
test('Only a signed, recent, verified Google identity on this project gets a student session',async()=>{
  const config={projectId:'test-study',appId:'test',authDomain:'test-study.firebaseapp.com',apiKey:'test'};
  const env={SESSION_KEY:randomBytes(36).toString('hex'),ADMIN_EMAIL:'admin@example.test',FIREBASE_WEB_CONFIG:JSON.stringify(config)};
  const {publicKey,privateKey}=await generateKeyPair('RS256');
  const localKey=createLocalJWKSet({keys:[{...await exportJWK(publicKey),kid:'demo'}]});
  const service=createService(memory(),env,(token,cfg)=>verifyGoogle(token,cfg,localKey));
  const now=Math.floor(Date.now()/1000);
  const make=(edits={})=>new SignJWT({
    iss:'https://securetoken.google.com/'+config.projectId,aud:config.projectId,sub:'uid-1',name:'Learner',
    firebase:{sign_in_provider:'google.com'},email:env.ADMIN_EMAIL,email_verified:true,auth_time:now,...edits
  }).setProtectedHeader({alg:'RS256',kid:'demo'}).setIssuedAt().setExpirationTime('3m').sign(privateKey);
  const sign=async(edits={})=>service({action:'google',ip:'test',data:{idToken:await make(edits)}});
  for(const invalid of [{aud:'another-project'},{auth_time:now-7200},{email_verified:false},{firebase:{sign_in_provider:'password'}}]){
    assert.equal((await sign(invalid)).status,401);
  }
  const first=await sign();
  assert.equal(first.status,200);
  assert.equal(first.body.admin,false);
  assert.equal(first.body.google,true);
  assert.ok(!JSON.stringify(first.body).includes(env.ADMIN_EMAIL));
  const token=first.cookie.split(';')[0].split('=')[1];
  assert.equal((await service({action:'edit',token,data:{}})).status,403);
  assert.equal((await service({action:'status',token,data:{key:'two-sum',field:'solved',value:true}})).status,200);
  assert.equal((await sign()).body.progress['two-sum'].solved,true);
  assert.deepEqual((await sign({sub:'uid-2'})).body.progress,{});
});
