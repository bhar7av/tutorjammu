import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDF4RIZwuBs5zBwFvYN-G4jaleSEJ9emx8",
  authDomain: "tutorjammu.firebaseapp.com",
  projectId: "tutorjammu",
  storageBucket: "tutorjammu.firebasestorage.app",
  messagingSenderId: "829108172254",
  appId: "1:829108172254:web:32b52d311e45e9a568594f",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function testConnection() {
  console.log("Connecting to Firestore...");
  try {
    const querySnapshot = await getDocs(collection(db, "users"));
    console.log("Success! Found", querySnapshot.docs.length, "users");
    process.exit(0);
  } catch (e) {
    console.error("Firestore Error:", e);
    process.exit(1);
  }
}

// Timeout after 10s
setTimeout(() => {
  console.error("Timeout waiting for Firestore!");
  process.exit(1);
}, 10000);

testConnection();
