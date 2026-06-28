import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

let app;
let db: any = null;

try {
  // This is a placeholder standard configuration.
  // When Firestore is provisioned, the SDK will initialize correctly.
  const firebaseConfig = {
    apiKey: "AIzaSyFakeKey_For_Hackathon_Local_Fallback",
    authDomain: "deadline-guardian-ai.firebaseapp.com",
    projectId: "deadline-guardian-ai",
    storageBucket: "deadline-guardian-ai.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef123456"
  };

  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  db = getFirestore(app);
} catch (e) {
  console.warn("Firebase initialization skipped or failed. App is running beautifully in Local-First Fallback mode.", e);
}

export { db };
