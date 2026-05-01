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

async function countAll() {
  try {
    const usersSnap = await getDocs(collection(db, "users"));
    const tutorsSnap = await getDocs(collection(db, "tutors"));
    console.log("Users:", usersSnap.docs.length);
    console.log("Tutors:", tutorsSnap.docs.length);
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}

countAll();
