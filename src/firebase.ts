import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY,
  authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.PUBLIC_FIREBASE_APP_ID,
};

let appPromise: Promise<FirebaseApp> | undefined;

const getFirebaseApp = (): Promise<FirebaseApp> => {
  if (!appPromise) {
    appPromise = import('firebase/app').then(({ getApp, getApps, initializeApp }) =>
      getApps().length ? getApp() : initializeApp(firebaseConfig),
    );
  }
  return appPromise;
};

export const getFirebaseAuth = async (): Promise<Auth> => {
  const [app, { getAuth }] = await Promise.all([getFirebaseApp(), import('firebase/auth')]);
  return getAuth(app);
};

export const getFirestoreDb = async (): Promise<Firestore> => {
  const [app, { getFirestore }] = await Promise.all([getFirebaseApp(), import('firebase/firestore')]);
  return getFirestore(app);
};
