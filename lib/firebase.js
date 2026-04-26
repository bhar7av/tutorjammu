import { initializeApp, getApps } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if Firebase is properly configured
const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

// Initialize Firebase only once, only if configured
let app = null;
let db = null;
let auth = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  db = getFirestore(app);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
}

// Helper to prevent Firebase SDK from hanging indefinitely if Firestore isn't created yet
const withTimeout = (promise, ms = 15000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("Firebase request timed out. Please check your internet connection and Firestore rules.")), ms))
  ]);
};

// ─── Auth Operations ─────────────────────────────────────────

function requireFirebase() {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase is not configured. Please ensure your environment variables are set correctly.");
  }
}

/**
 * Sign up with email/password and save user profile to Firestore.
 */
export async function signUpWithEmail(email, password, name, role) {
  requireFirebase();
  if (!auth) throw new Error("Firebase Authentication is not available.");
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  await saveUserProfile(cred.user.uid, {
    name,
    email,
    role,
  });
  return cred.user;
}

/**
 * Sign in with email/password.
 */
export async function signInWithEmail(email, password) {
  requireFirebase();
  if (!auth) throw new Error("Firebase Authentication is not available.");
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

/**
 * Sign in with Google. If first time, requires role to be passed.
 * Returns { user, isNewUser } so caller can prompt for role if needed.
 */
export async function signInWithGoogle() {
  requireFirebase();
  if (!auth) throw new Error("Firebase Authentication is not available.");
  if (!googleProvider) throw new Error("Google Auth Provider is not available.");
  
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // Check if user profile exists in Firestore
    // Using a longer timeout for the first-time profile check
    const profileDoc = await withTimeout(getDoc(doc(db, "users", user.uid)));
    const isNewUser = !profileDoc.exists();

    return { user, isNewUser };
  } catch (err) {
    console.error("Firebase Google Auth Error:", err);
    throw err;
  }
}

/**
 * Save user profile to Firestore `users` collection.
 */
export async function saveUserProfile(uid, data) {
  requireFirebase();
  await withTimeout(setDoc(doc(db, "users", uid), {
    ...data,
    createdAt: serverTimestamp(),
  }, { merge: true }));
}

/**
 * Get user profile from Firestore.
 */
export async function getUserProfile(uid) {
  if (!isFirebaseConfigured) return null;
  const docSnap = await withTimeout(getDoc(doc(db, "users", uid)));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

/**
 * Sign out.
 */
export async function signOut() {
  if (!isFirebaseConfigured) return;
  await firebaseSignOut(auth);
}

// ─── Tutor Operations ────────────────────────────────────────
export async function addTutor(tutorData) {
  requireFirebase();
  const userId = tutorData.userId;
  
  if (userId) {
    // Check if tutor already exists for this user
    const q = query(collection(db, "tutors"), where("userId", "==", userId));
    const snap = await getDocs(q);
    
    if (!snap.empty) {
      const docId = snap.docs[0].id;
      await withTimeout(updateDoc(doc(db, "tutors", docId), {
        ...tutorData,
        updatedAt: serverTimestamp(),
      }));
      return docId;
    }
  }

  const docRef = await withTimeout(addDoc(collection(db, "tutors"), {
    ...tutorData,
    createdAt: serverTimestamp(),
  }));
  return docRef.id;
}

export async function getTutorByUserId(userId) {
  if (!isFirebaseConfigured || !userId) return null;
  const q = query(collection(db, "tutors"), where("userId", "==", userId));
  const snap = await getDocs(q);
  if (!snap.empty) {
    return { id: snap.docs[0].id, ...snap.docs[0].data() };
  }
  return null;
}

export async function getTutors(filters = {}) {
  if (!isFirebaseConfigured) return [];
  let q = collection(db, "tutors");
  const constraints = [];

  constraints.push(orderBy("createdAt", "desc"));

  if (filters.area && filters.area !== "all") {
    constraints.push(where("area", "==", filters.area));
  }

  q = query(q, ...constraints);
  const snapshot = await withTimeout(getDocs(q));

  let tutors = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || null,
  }));

  // Client-side filter for subject and class (Firestore doesn't support multiple array-contains + orderBy well)
  if (filters.subject && filters.subject !== "all") {
    tutors = tutors.filter((t) =>
      t.subjects?.some(
        (s) => s.toLowerCase() === filters.subject.toLowerCase()
      )
    );
  }

  if (filters.class && filters.class !== "all") {
    tutors = tutors.filter((t) =>
      t.classes?.some(
        (c) => c.toLowerCase() === filters.class.toLowerCase()
      )
    );
  }

  return tutors;
}

// ─── Requirement Operations ──────────────────────────────────
export async function addRequirement(reqData) {
  requireFirebase();
  const docRef = await withTimeout(addDoc(collection(db, "requirements"), {
    ...reqData,
    createdAt: serverTimestamp(),
  }));
  return docRef.id;
}

export async function getRequirements() {
  if (!isFirebaseConfigured) return [];
  const q = query(
    collection(db, "requirements"),
    orderBy("createdAt", "desc")
  );
  const snapshot = await withTimeout(getDocs(q));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || null,
  }));
}

export async function getUserRequirements(userId) {
  if (!isFirebaseConfigured || !userId) return [];
  const q = query(
    collection(db, "requirements"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await withTimeout(getDocs(q));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || null,
  }));
}

export async function getRequirementById(id) {
  if (!isFirebaseConfigured || !id) return null;
  const docSnap = await withTimeout(getDoc(doc(db, "requirements", id)));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

export async function updateRequirement(reqId, data) {
  requireFirebase();
  await withTimeout(updateDoc(doc(db, "requirements", reqId), {
    ...data,
    updatedAt: serverTimestamp(),
  }));
}

// ─── Admin Operations ────────────────────────────────────────

export const ADMIN_EMAILS = ["bhargavkoushal17@gmail.com", "bceee87@gmail.com"];

export async function verifyTutor(tutorId, isVerified) {
  requireFirebase();
  await withTimeout(updateDoc(doc(db, "tutors", tutorId), {
    isVerified,
  }));
}

export async function deleteTutor(tutorId) {
  requireFirebase();
  await withTimeout(deleteDoc(doc(db, "tutors", tutorId)));
}

export async function deleteRequirement(reqId) {
  requireFirebase();
  await withTimeout(deleteDoc(doc(db, "requirements", reqId)));
}

export async function rateTutor(tutorId, stars) {
  requireFirebase();
  const tutorRef = doc(db, "tutors", tutorId);
  const tutorSnap = await getDoc(tutorRef);
  
  if (tutorSnap.exists()) {
    const data = tutorSnap.data();
    const newCount = (data.ratingCount || 0) + 1;
    const newTotal = (data.totalRating || 0) + stars;
    const newAverage = parseFloat((newTotal / newCount).toFixed(1));
    
    await updateDoc(tutorRef, {
      ratingCount: newCount,
      totalRating: newTotal,
      rating: newAverage
    });
    return newAverage;
  }
}

export { db, auth };
