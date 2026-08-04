import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  onSnapshot,
  query,
  deleteDoc
} from 'firebase/firestore';
import firebaseConfigJson from '../../firebase-applet-config.json';

// Use provisioned config from firebase-applet-config.json, with fallback to user's config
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

// Firestore instance (with specific databaseId if provisioned)
const databaseId = firebaseConfigJson.firestoreDatabaseId || undefined;
export const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);

// Auth helper functions
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Create/update user document in Firestore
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
    if (error?.code !== 'auth/popup-closed-by-user' && error?.code !== 'auth/cancelled-popup-request') {
      console.error("Error signing in with Google:", error);
    }
    throw error;
  }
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
