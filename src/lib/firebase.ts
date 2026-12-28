import type { FirebaseApp } from 'firebase/app';
import type {
  Auth,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
} from 'firebase/auth';
import type {
  Firestore,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore/lite';
import { getValidFirebaseAuthOrigin } from './firebaseAuthDomain';
import { acceptsGuideSlug, GUIDE_SLUG } from './guideIdentity';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID?.trim() || '',
};

export const firebaseEnabled = Boolean(
  acceptsGuideSlug(import.meta.env.VITE_GUIDE_SLUG) &&
    firebaseConfig.apiKey &&
    getValidFirebaseAuthOrigin(firebaseConfig.authDomain) &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  googleProvider: GoogleAuthProvider;
  signInWithPopup: typeof signInWithPopup;
  signInWithEmailAndPassword: typeof signInWithEmailAndPassword;
  createUserWithEmailAndPassword: typeof createUserWithEmailAndPassword;
  sendPasswordResetEmail: typeof sendPasswordResetEmail;
  signOut: typeof fbSignOut;
  onAuthStateChanged: typeof onAuthStateChanged;
  doc: typeof doc;
  getDoc: typeof getDoc;
  setDoc: typeof setDoc;
  runTransaction: typeof runTransaction;
  serverTimestamp: typeof serverTimestamp;
}

let cachedServicesPromise: Promise<FirebaseServices | null> | null = null;

// Dynamically loads Firebase SDK modules so local-only guests never download or initialize cloud sync code.
export async function getFirebaseServices(): Promise<FirebaseServices | null> {
  if (!firebaseEnabled) return null;
  if (!cachedServicesPromise) {
    cachedServicesPromise = (async () => {
      const [appMod, authMod, firestoreMod] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore/lite'),
      ]);
      const existing = appMod.getApps()[0];
      const app = existing ?? appMod.initializeApp(firebaseConfig);
      const auth = authMod.getAuth(app);
      const db = firestoreMod.getFirestore(app);
      const googleProvider = new authMod.GoogleAuthProvider();
      googleProvider.setCustomParameters({ prompt: 'select_account' });

      return {
        app,
        auth,
        db,
        googleProvider,
        signInWithPopup: authMod.signInWithPopup,
        signInWithEmailAndPassword: authMod.signInWithEmailAndPassword,
        createUserWithEmailAndPassword: authMod.createUserWithEmailAndPassword,
        sendPasswordResetEmail: authMod.sendPasswordResetEmail,
        signOut: authMod.signOut,
        onAuthStateChanged: authMod.onAuthStateChanged,
        doc: firestoreMod.doc,
        getDoc: firestoreMod.getDoc,
        setDoc: firestoreMod.setDoc,
        runTransaction: firestoreMod.runTransaction,
        serverTimestamp: firestoreMod.serverTimestamp,
      };
    })().catch((err) => {
      cachedServicesPromise = null;
      throw err;
    });
  }
  return cachedServicesPromise;
}

export function getGuideDocRef(services: FirebaseServices, userId: string) {
  return services.doc(services.db, 'users', userId, 'guides', GUIDE_SLUG);
}
