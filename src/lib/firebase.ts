import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  setDoc,
  getDoc,
  collection,
  onSnapshot,
  query,
  deleteDoc
} from 'firebase/firestore';
import firebaseConfigJson from '../../firebase-applet-config.json';

// Use provisioned config from firebase-applet-config.json
const firebaseConfig = {
  apiKey: firebaseConfigJson.apiKey || "AIzaSyBaK7OKEsp2rsvrwzgiXjexgHW0wcZpWqU",
  authDomain: firebaseConfigJson.authDomain || "flowfinance-174c7.firebaseapp.com",
  projectId: firebaseConfigJson.projectId || "flowfinance-174c7",
  storageBucket: firebaseConfigJson.storageBucket || "flowfinance-174c7.firebasestorage.app",
  messagingSenderId: firebaseConfigJson.messagingSenderId || "279470949560",
  appId: firebaseConfigJson.appId || "1:279470949560:web:e02defc2807a064fcaa04d"
};

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Auth instance
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Firestore instance (with persistent multi-tab offline cache enabled for PWA)
const databaseId = firebaseConfigJson.firestoreDatabaseId || undefined;
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
}, databaseId);

// Handle redirect result on page load (essential for Vercel/mobile redirect login)
export const handleAuthRedirectResult = async () => {
  try {
    const result = await getRedirectResult(auth);
    if (result && result.user) {
      const user = result.user;
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        displayName: user.displayName || 'Usuário',
        email: user.email || '',
        photoURL: user.photoURL || '',
        lastLogin: new Date().toISOString()
      }, { merge: true });
      return user;
    }
  } catch (error: any) {
    if (error?.message?.includes('closing') || error?.code === 'auth/database-closing') {
      return null;
    }
    console.warn("Notice handling redirect result:", error?.message || error);
  }
  return null;
};

// Google Sign-In with popup
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        displayName: user.displayName || 'Usuário',
        email: user.email || '',
        photoURL: user.photoURL || '',
        lastLogin: new Date().toISOString()
      }, { merge: true });
    }
    return user;
  } catch (error: any) {
    console.error("signInWithPopup error:", error?.code, error?.message);
    throw error;
  }
};

// Google Sign-In via Redirect
export const signInWithGoogleRedirect = async () => {
  try {
    await signInWithRedirect(auth, googleProvider);
  } catch (error) {
    console.error("Error initiating redirect sign in:", error);
    throw error;
  }
};

// Email & Password Sign-In / Register
export const signInWithEmail = async (email: string, pass: string) => {
  const userCred = await signInWithEmailAndPassword(auth, email, pass);
  return userCred.user;
};

export const registerWithEmail = async (email: string, pass: string, displayName: string) => {
  const userCred = await createUserWithEmailAndPassword(auth, email, pass);
  const user = userCred.user;
  if (user) {
    const userRef = doc(db, 'users', user.uid);
    await setDoc(userRef, {
      uid: user.uid,
      displayName: displayName || 'Usuário',
      email: user.email || email,
      photoURL: '',
      lastLogin: new Date().toISOString()
    }, { merge: true });
  }
  return user;
};

// Anonymous / Guest Login via Firebase Auth
export const signInGuestFirebase = async () => {
  const userCred = await signInAnonymously(auth);
  const user = userCred.user;
  if (user) {
    const userRef = doc(db, 'users', user.uid);
    await setDoc(userRef, {
      uid: user.uid,
      displayName: 'Convidado',
      email: '',
      photoURL: '',
      isAnonymous: true,
      lastLogin: new Date().toISOString()
    }, { merge: true });
  }
  return user;
};

export const logoutUser = async () => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
    throw error;
  }
};

export { app };


