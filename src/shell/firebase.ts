import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInAnonymously,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ALLOWED_TEACHER_DOMAIN = '@ymtcps.edu.hk';
export const ALLOWED_ADMIN_EMAIL = 'jamesiscairns@gmail.com';

export function isAuthorizedTeacherUser(user: User | null): boolean {
  if (!user || user.isAnonymous || !user.emailVerified || !user.email) return false;
  const email = user.email.toLowerCase().trim();
  return email === ALLOWED_ADMIN_EMAIL || email.endsWith(ALLOWED_TEACHER_DOMAIN);
}

let connectionChecked = false;

export async function testFirestoreConnection(): Promise<boolean> {
  if (connectionChecked) return true;
  connectionChecked = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export async function signInTeacherWithGoogle(): Promise<{
  user: User | null;
  authorized: boolean;
  error?: string;
}> {
  const cred = await signInWithPopup(auth, googleProvider);
  const user = cred.user;
  if (!isAuthorizedTeacherUser(user)) {
    await signOut(auth);
    return {
      user: null,
      authorized: false,
      error: `Access restricted to ${ALLOWED_TEACHER_DOMAIN} school accounts (or authorized admin).`,
    };
  }
  return { user, authorized: true };
}

/**
 * Silent, zero-login session for student iPads (HK PDPO compliant: no student email or account needed).
 */
export async function ensureStudentAnonymousSession(): Promise<{
  ok: boolean;
  uid?: string;
  reason?: string;
}> {
  if (auth.currentUser) {
    return { ok: true, uid: auth.currentUser.uid };
  }
  try {
    const cred = await signInAnonymously(auth);
    return { ok: true, uid: cred.user.uid };
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code.includes('operation-not-allowed') || code.includes('admin-restricted-operation')) {
      return { ok: false, reason: 'anonymous_disabled' };
    }
    return { ok: false, reason: 'offline' };
  }
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}
