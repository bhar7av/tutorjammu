import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, query, where } from "firebase/firestore";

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

async function test() {
  const usersSnap = await getDocs(collection(db, "users"));
  console.log("Total users:", usersSnap.size);
  let found = false;
  usersSnap.forEach(d => {
    const data = d.data();
    if (data.name && data.name.toLowerCase().includes("owais")) {
      console.log("Found user:", d.id, data);
      found = true;
    }
  });
  if (!found) console.log("User not found in users collection.");
}
test();
