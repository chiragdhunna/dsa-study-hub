import { createRemoteJWKSet, jwtVerify } from 'jose';

const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
export function firebaseConfig(env) {
  if (!env.FIREBASE_WEB_CONFIG) return null;
  const {projectId,apiKey,authDomain,appId} = JSON.parse(env.FIREBASE_WEB_CONFIG.trim());
  if (!projectId || !apiKey || !appId || authDomain !== projectId+'.firebaseapp.com') return null;
  return {projectId,apiKey,authDomain,appId};
}

export async function verifyGoogle(token, config, keySet=keys) {
  const {payload,protectedHeader}=await jwtVerify(token,keySet,{
    algorithms:['RS256'],audience:config.projectId,issuer:'https://securetoken.google.com/'+config.projectId,
    requiredClaims:['exp','sub','iat','auth_time'],maxTokenAge:360,clockTolerance:15
  });
  const now=Date.now()/1000;
  if(!protectedHeader.kid || typeof payload.sub!=='string' || !payload.sub || payload.sub.length>128 ||
     !Number.isFinite(payload.auth_time) || payload.auth_time>now+15 || now-payload.auth_time>360 ||
     payload.email_verified!==true || typeof payload.email!=='string' || !payload.email.trim() ||
     payload.firebase?.sign_in_provider!=='google.com' || payload.firebase?.tenant!=null) {
    throw Error('A fresh Google sign-in is required.');
  }
  const name=typeof payload.name==='string'?payload.name.trim().slice(0,64):'';
  return {uid:payload.sub, email:payload.email.trim().toLowerCase(), name:name||'Google user'};
}
