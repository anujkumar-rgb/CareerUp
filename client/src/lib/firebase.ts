// Firebase Web SDK (v12) initialization for CareerUp Launchpad (project: careerup-launchpad-anuj).
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

export const FIREBASE_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDmRnrs_k0NEyQWbqfr-_q9o_MJDYpNL14',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'careerup-launchpad-anuj.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'careerup-launchpad-anuj',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'careerup-launchpad-anuj.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '641583205305',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:641583205305:web:3e9eda8298dca9a02c8468',
};

const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
export const firebaseAuth = getAuth(app);

/** Opens the live Firebase Google Sign-In popup and returns a verified Firebase ID token (JWT). */
export async function signInWithFirebaseGoogle(): Promise<string> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(firebaseAuth, provider);
  return cred.user.getIdToken();
}
