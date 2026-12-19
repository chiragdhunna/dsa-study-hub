import {randomBytes, createHmac, timingSafeEqual} from 'node:crypto';
import {firebaseConfig,verifyGoogle} from './firebase.js';
import {hash,compare} from 'bcryptjs';
const local=process.env.LOCAL_TEST==='yes'&&!process.env.VERCEL;
const SESSION=local?'local-study':'__Host-study';
const maxAge=30*86400;
const text=(v,n)=>typeof v==='string' && v.length<=n;
const idPattern=/^[a-z0-9][a-z0-9-]{0,145}$/;
const username=/^[a-z0-9][a-z0-9_.-]{2,30}$/;
class Problem extends Error { constructor(status,message){super(message);this.status=status} }
function check(ok,status,msg){if(!ok)throw new Problem(status,msg)}
function checkUrl(s,video){
  if(!s)return '';
  check(text(s,800),400,'Link too long.');
  let u;
  try {u=new URL(s)} catch {throw new Problem(400,'Enter a complete https link.')}
  const sites=video?['youtube.com','www.youtube.com','m.youtube.com','youtu.be']:['leetcode.com','www.leetcode.com','takeuforward.org','www.geeksforgeeks.org','www.naukri.com','www.hackerrank.com','codeforces.com','atcoder.jp','www.codechef.com','neetcode.io','www.interviewbit.com'];
  check(sites.includes(u.hostname)&&u.protocol==='https:'&&!u.port&&!u.username&&!u.password,400,video?'Use a YouTube video link.':'Use a supported HTTPS practice link.');
  if(video)check(/^[-_a-z0-9]{11}$/i.test(u.hostname==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})/)?.[1]||''),400,'Use a direct YouTube video URL.');
  return u.href;
}
export function createService(db,env,verifyProvider=verifyGoogle) {
 const limited=new Map();
 const digest=(x)=>createHmac('sha256',env.SESSION_KEY.trim()).update(x).digest('hex');
 const equal=(a,b)=>timingSafeEqual(Buffer.from(digest(a)),Buffer.from(digest(b)));
 const keyFor=s=>'u-'+digest('account:'+s);
 function limit(ip) {
  const now=Date.now();
  if(limited.size>5000)for(const [id,v]of limited)if(v.until<=now)limited.delete(id);
  const rec=limited.get(ip);
  if(!rec||rec.until<=now)limited.set(ip,{n:1,until:now+60000});
  else check(++rec.n<=15,429,'Please wait a minute before trying again.');
 }
 async function update(key,apply){
  for(let i=0;i<4;i++){
   const old=await db.read(key);
   const value=await apply(old?.value);
   if(await db.write(key,value,old?.etag))return value;
  }
  throw new Problem(409,'Concurrent change. Refresh and retry.');
 }
 function cookie(token,ttl=maxAge){
  return SESSION+'='+token+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+ttl+(local?'':'; Secure');
 }
 // Bind the grant to this Google account and the current server-side owner setting.
 const googleGrant=(key,projectId)=>digest('google-admin:'+projectId+':'+key+':'+env.ADMIN_EMAIL.trim().toLowerCase());
 function start(user,grant){
  const secret=randomBytes(32).toString('hex');
  const expires=Date.now()+maxAge*1000;
  const session={id:digest(secret),expires};
  if(grant)session.googleGrant=grant;
  user.sessions=[...(user.sessions||[]).filter(s=>s.expires>Date.now()).slice(-7),session];
  return cookie(user.key+'.'+secret);
 }
 function profile(user,sid){
  const google=user.provider==='google';
  let admin=false;
  if(google){
   const session=user.sessions.find(s=>s.id===sid&&s.expires>Date.now());
   const projectId=firebaseConfig(env)?.projectId;
   admin=!!projectId&&session?.googleGrant===googleGrant(user.key,projectId);
  }else{
   admin=user.key===keyFor(env.ADMIN_EMAIL.trim().toLowerCase())&&user.role==='admin';
  }
  return {name:user.name,google,admin,progress:user.progress};
 }
 async function processRequest(req){
  const {action,data={},token,ip}=req;
  if(action==='googleConfig')return {body:{config:firebaseConfig(env)}};
  if(action==='google'){
   limit(ip);
   const config=firebaseConfig(env);
   check(config&&env.SESSION_KEY?.trim().length>=32&&env.ADMIN_EMAIL?.trim(),503,'Google sign-in is unavailable.');
   check(text(data.idToken,10000)&&data.idToken.length>30,400,'Missing sign-in token.');
   let id;
   try{id=await verifyProvider(data.idToken,config)}
   catch{throw new Problem(401,'Google could not verify this sign-in. Please try again.')}
   // Keep the existing UID's progress. Only a fresh verified sign-in can elevate a session.
   const key=keyFor('google:'+config.projectId+':'+id.uid);
   const owner=equal(id.email,env.ADMIN_EMAIL.trim().toLowerCase());
   const grant=owner?googleGrant(key,config.projectId):undefined;
   let authCookie;
   const u=await update(key,old=>{
    const user=old||{key,provider:'google',role:'student',progress:{},created:new Date().toISOString()};
    check(user.provider==='google'&&user.role==='student',403,'Account type mismatch.');
    if(!owner)user.sessions=(user.sessions||[]).filter(s=>!s.googleGrant);
    user.name=id.name;authCookie=start(user,grant);return user;
   });
   return {body:profile(u,u.sessions.at(-1).id),cookie:authCookie};
  }
  if(action==='edits')return {body:{edits:(await db.read('edits'))?.value||{}}};
  check(env.SESSION_KEY?.trim().length>=32&&env.ADMIN_EMAIL?.trim(),503,'Account service is not configured.');
  if(['register','login','activate'].includes(action)){
   limit(ip);
   const login=String(data.login||'').trim().toLowerCase();
   const admin=equal(login,env.ADMIN_EMAIL.trim().toLowerCase());
   check(admin||username.test(login),400,'Choose a username of 3–31 letters, digits, dots, dashes or underscores.');
   check(text(data.password,72)&&data.password.length>=10&&Buffer.byteLength(data.password)<=72,400,'Use a password of at least 10 characters and at most 72 bytes.');
   const key=keyFor(login);
   let authCookie,user;
   if(action==='register'||action==='activate'){
    if(action==='activate'){
     check(admin&&env.ADMIN_SETUP_CODE?.trim().length>=32&&text(data.setup,128)&&equal(data.setup.trim(),env.ADMIN_SETUP_CODE.trim()),403,'The setup details are invalid.');
    }else check(!admin,403,'Use a different username.');
    const pw=await hash(data.password,12);
    user={key,name:admin?'Chirag Dhunna':login,role:admin?'admin':'student',pw,progress:{},created:new Date().toISOString()};
    authCookie=start(user);
    check(!await db.read(key)&&await db.write(key,user),409,'Account already exists. Sign in instead.');
   }else{
    const account=(await db.read(key))?.value;
    const valid=account?await compare(data.password,account.pw):await hash(data.password,12).then(()=>false);
    check(valid,401,'Incorrect username or password.');
    user=await update(key,x=>{
     check(x?.pw===account.pw,401,'Please sign in again.');
     authCookie=start(x);return x;
    });
   }
   return {body:profile(user),cookie:authCookie};
  }
  if(action==='session'&&!token)return {body:{name:null}};
  const [key,secret]=String(token||'').split('.');
  check(/^u-[a-f0-9]{64}$/.test(key)&&/^[a-f0-9]{64}$/.test(secret),401,'Please sign in again.');
  const sid=digest(secret);
  function verify(x){
   check(x?.sessions?.some(s=>s.id===sid&&s.expires>Date.now()),401,'Session expired. Please sign in again.');
   return x;
  }
  if(action==='status'){
   check(typeof data.key==='string'&&idPattern.test(data.key)&&['saved','solved'].includes(data.field)&&typeof data.value==='boolean',400,'Invalid progress change.');
   const user=await update(key,x=>{
    const p=verify(x).progress;
    const v=Object.hasOwn(p,data.key)?p[data.key]:{};
    if(data.value)v[data.field]=true;else delete v[data.field];
    if(!v.solved&&!v.saved)delete p[data.key];
    else p[data.key]=v;
    check(Object.keys(p).length<=2500,400,'Progress limit reached.');
    return x;
   });
   return {body:profile(user,sid)};
  }
  if(action==='logout'){
   await update(key,x=>{verify(x);x.sessions=x.sessions.filter(s=>s.id!==sid);return x});
   return {body:{ok:true},cookie:cookie('',0)};
  }
  if(action==='password'){
   limit(ip);
   check(text(data.next,72)&&data.next.length>=10&&Buffer.byteLength(data.next)<=72,400,'Choose a password of 10 characters or longer, up to 72 bytes.');
   const account=verify((await db.read(key))?.value);
   check(account.provider!=='google',400,'Manage your password with Google.');
   check(text(data.current,72)&&await compare(data.current,account.pw),403,'Incorrect current password.');
   const pw=await hash(data.next,12);let authCookie;
   const u=await update(key,x=>{verify(x);check(x.pw===account.pw,409,'Please sign in again.');x.pw=pw;x.sessions=[];authCookie=start(x);return x});
   return {body:profile(u),cookie:authCookie};
  }
  const user=verify((await db.read(key))?.value);
  if(action==='session')return {body:profile(user,sid)};
  check(profile(user,sid).admin,403,'Only the administrator can edit the catalog.');
  check(action==='edit'&&/^(blind75|neetcode150|neetcode250|a2z|s180|s150|s75|s79)-\d{1,3}$/.test(data.uid),400,'Choose a sheet entry.');
  const edits=await update('edits',x=>{
   const all=x||{};
   if(data.reset===true)delete all[data.uid];
   else{
    check(text(data.name,160)&&data.name.trim()&&text(data.topic,110)&&data.topic.trim()&&text(data.note,4000)&&['Easy','Medium','Hard','Lesson'].includes(data.level),400,'Check title, topic, level and note length.');
    all[data.uid]={name:data.name.trim(),topic:data.topic.trim(),level:data.level,note:data.note.trim(),url:checkUrl(data.url,false),videoURL:checkUrl(data.videoURL,true)};
   }
   check(Buffer.byteLength(JSON.stringify(all))<=2000000,400,'Edit storage limit reached.');
   return all;
  });
  return {body:{edits}};
 }
 return async function handle(req){
  try{return {status:200,...await processRequest(req)}}
  catch(e){
   if(e instanceof Problem)return {status:e.status,body:{error:e.message},...(e.status===401?{cookie:cookie('',0)}:{})};
   console.error('Storage service error',e?.name);
   return {status:503,body:{error:'Account storage is unavailable. Retry later or use guest mode.'}};
  }
 }
}
export function handler(service){
 return async(req,res)=>{
  const send=(n,v)=>{res.statusCode=n;res.end(JSON.stringify(v))};
  res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','private, no-store');
  const {origin,host}=req.headers;
  const method=req.method;
  if(method==='GET'&&req.query?.action==='edits'){
   const r=await service({action:'edits'});
   if(r.status===200)res.setHeader('Cache-Control','public, max-age=0, s-maxage=30, stale-while-revalidate=30');
   return send(r.status,r.body);
  }
  if(method!=='POST'||!origin||origin!==(local?'http://':'https://')+host||!/^application\/json\b/i.test(req.headers['content-type']||''))return send(403,{error:'Same-origin JSON requests only.'});
  if(!req.body||typeof req.body.action!=='string'||(req.body.data!==undefined&&(!req.body.data||typeof req.body.data!=='object'||Array.isArray(req.body.data)))||JSON.stringify(req.body).length>16000)return send(400,{error:'Invalid request size.'});
  const token=(req.headers.cookie||'').split(/;\s*/).find(x=>x.startsWith(SESSION+'='))?.slice(SESSION.length+1);
  const {status,body,cookie}=await service({action:req.body.action,data:req.body.data,token,ip:req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'local'});
  if(cookie)res.setHeader('Set-Cookie',cookie);
  return send(status,body);
 }
}

