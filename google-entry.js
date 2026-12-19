import {initializeApp} from '@firebase/app';
import {initializeAuth, GoogleAuthProvider, inMemoryPersistence, browserPopupRedirectResolver, signInWithPopup, signOut} from '@firebase/auth';

let auth;
export function start(config) {
  if (!auth) auth=initializeAuth(initializeApp(config),{persistence:inMemoryPersistence,popupRedirectResolver:browserPopupRedirectResolver});
}
export async function openGoogle() {
  const provider=new GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});
  try {
    const {user}=await signInWithPopup(auth,provider);
    return await user.getIdToken();
  } finally {
    if(auth.currentUser)await signOut(auth);
  }
}
