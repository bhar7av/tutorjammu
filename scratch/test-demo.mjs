import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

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
  try {
    const docRef = await addDoc(collection(db, "demoRequests"), {
      studentId: "test",
      studentName: "Test Student",
      studentEmail: "test@example.com",
      studentPhone: "1234567890",
      tutorId: "testTutor",
      tutorName: "Test Tutor",
      subject: "Math",
      message: "Test message",
      area: "Test Area",
      status: "pending",
      assignedTutorId: null,
      adminNotes: "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log("Success! ID:", docRef.id);
  } catch (err) {
    console.error("Error creating demo request:", err);
  }
}

test();
