import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyBBoHU38TftoZXHYnl6e12TscLZT3Pn3Xg",
  authDomain: "prayer-partner-a4ef1.firebaseapp.com",
  projectId: "prayer-partner-a4ef1",
  storageBucket: "prayer-partner-a4ef1.firebasestorage.app",
  messagingSenderId: "394598363019",
  appId: "1:394598363019:web:6d6bbab649aab3d347098e",
  measurementId: "G-90W3GWENKM"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

// Enable offline persistence
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.log('Multiple tabs open, persistence can only be enabled in one tab at a time.');
  } else if (err.code === 'unimplemented') {
    console.log('The current browser does not support persistence.');
  }
});

export default app;