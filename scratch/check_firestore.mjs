import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";



const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkCounts() {
  const collections = ["tutors", "demoRequests", "adminNotifications", "requirements"];
  for (const name of collections) {
    try {
      const snap = await getDocs(collection(db, name));
      console.log(`${name}: ${snap.size} documents`);
    } catch (e) {
      console.log(`${name}: Failed to fetch - ${e.message}`);
    }
  }
}

checkCounts();
