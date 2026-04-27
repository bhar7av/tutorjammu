import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";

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

async function listAll() {
  console.log("--- TUTORS ---");
  const tutorSnap = await getDocs(collection(db, "tutors"));
  tutorSnap.forEach(doc => {
    const data = doc.data();
    console.log(`ID: ${doc.id} | Name: ${data.name} | Phone: ${data.phone} | Area: ${data.area} | Subjects: ${data.subjects?.join(", ")}`);
  });

  console.log("\n--- REQUIREMENTS (LEADS) ---");
  const reqSnap = await getDocs(collection(db, "requirements"));
  reqSnap.forEach(doc => {
    const data = doc.data();
    console.log(`ID: ${doc.id} | Name: ${data.name} | Phone: ${data.phone} | Area: ${data.area} | Subject: ${data.subject}`);
  });
  
  process.exit(0);
}

listAll().catch(err => {
  console.error(err);
  process.exit(1);
});
