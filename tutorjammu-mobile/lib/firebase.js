import { initializeApp, getApps, getApp } from "firebase/app";
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  serverTimestamp,
  arrayUnion,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDF4RIZwuBs5zBwFvYN-G4jaleSEJ9emx8",
  authDomain: "tutorjammu.firebaseapp.com",
  projectId: "tutorjammu",
  storageBucket: "tutorjammu.firebasestorage.app",
  messagingSenderId: "829108172254",
  appId: "1:829108172254:web:32b52d311e45e9a568594f",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);

// Exactly as Firebase recommends for React Native
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
} catch {
  // Already initialized on hot reload
  auth = getAuth(app);
}
export { auth };



export const ADMIN_EMAILS = ["bhargavvvvv8@gmail.com"];

const toDate = (ts) => ts?.toDate?.()?.toISOString() || null;

// ── Auth ──────────────────────────────────────────────────────

export const loginWithEmail = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

export const registerWithEmail = async (email, password, name, role) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, "users", cred.user.uid), {
    name,
    email,
    role,
    createdAt: serverTimestamp(),
  });
  return cred;
};

export const signOut = () => firebaseSignOut(auth);

// ── User ─────────────────────────────────────────────────────

export const getUserProfile = async (uid) => {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const saveUserProfile = (uid, data) =>
  setDoc(doc(db, "users", uid), data, { merge: true });

export const getAllUsers = async () => {
  const [usersSnap, tutorsSnap] = await Promise.all([
    getDocs(collection(db, "users")),
    getDocs(collection(db, "tutors")),
  ]);
  const usersMap = {};
  usersSnap.docs.forEach((d) => {
    usersMap[d.id] = { id: d.id, ...d.data(), createdAt: toDate(d.data().createdAt) };
  });
  tutorsSnap.docs.forEach((d) => {
    const td = d.data();
    const uid = td.userId;
    if (uid && usersMap[uid]) {
      usersMap[uid] = { ...usersMap[uid], ...td, tutorDocId: d.id };
    } else if (uid) {
      usersMap[uid] = { id: uid, tutorDocId: d.id, ...td, role: "tutor", createdAt: toDate(td.createdAt) };
    }
  });
  return Object.values(usersMap);
};

// ── Tutors ──────────────────────────────────────────────────

export const getTutors = async () => {
  const snap = await getDocs(collection(db, "tutors"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: toDate(d.data().createdAt) }));
};

export const getTutorByUserId = async (uid) => {
  const q = query(collection(db, "tutors"), where("userId", "==", uid));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() };
};

export const verifyTutor = (id, status) =>
  updateDoc(doc(db, "tutors", id), { isVerified: status, updatedAt: serverTimestamp() });

export const deleteTutor = (id) => deleteDoc(doc(db, "tutors", id));

// ── Requirements (Leads) ─────────────────────────────────────

export const getRequirements = async (all = false) => {
  const snap = await getDocs(collection(db, "requirements"));
  let leads = snap.docs.map((d) => ({
    id: d.id, ...d.data(),
    createdAt: toDate(d.data().createdAt),
    updatedAt: toDate(d.data().updatedAt),
  }));
  if (!all) leads = leads.filter((l) => l.status !== "closed");
  return leads.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

export const getUserRequirements = async (uid) => {
  const q = query(collection(db, "requirements"), where("userId", "==", uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: toDate(d.data().createdAt) }));
};

export const createRequirement = (data) =>
  addDoc(collection(db, "requirements"), { ...data, status: "open", createdAt: serverTimestamp() });

export const deleteRequirement = (id) => deleteDoc(doc(db, "requirements", id));

export const expressInterest = (leadId, tutorUserId) =>
  updateDoc(doc(db, "requirements", leadId), {
    interestedTutors: arrayUnion(tutorUserId),
    updatedAt: serverTimestamp(),
  });

export const assignTutorToLead = (leadId, tutorId, fee = null) =>
  updateDoc(doc(db, "requirements", leadId), {
    assignedTutorId: tutorId,
    status: "assigned",
    monthlyFee: fee,
    updatedAt: serverTimestamp(),
  });

// ── Demo Requests ─────────────────────────────────────────────

export const getDemoRequests = async () => {
  const snap = await getDocs(collection(db, "demoRequests"));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data(), createdAt: toDate(d.data().createdAt) }))
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

export const getStudentDemoRequests = async (uid) => {
  const q = query(collection(db, "demoRequests"), where("userId", "==", uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: toDate(d.data().createdAt) }));
};

export const createDemoRequest = (data) =>
  addDoc(collection(db, "demoRequests"), { ...data, status: "pending", createdAt: serverTimestamp() });

export const updateDemoStatus = (id, status) =>
  updateDoc(doc(db, "demoRequests", id), { status, updatedAt: serverTimestamp() });

export const assignTutorToDemo = (demoId, tutorId, fee = null) =>
  updateDoc(doc(db, "demoRequests", demoId), {
    assignedTutorId: tutorId,
    status: "assigned",
    monthlyFee: fee,
    updatedAt: serverTimestamp(),
  });

export const deleteDemoRequest = (id) => deleteDoc(doc(db, "demoRequests", id));

// ── Admin Assignments ─────────────────────────────────────────

export const adminCreateAssignment = (data) =>
  addDoc(collection(db, "adminAssignments"), { ...data, status: "assigned", createdAt: serverTimestamp() });

export const getAdminAssignments = async () => {
  const snap = await getDocs(collection(db, "adminAssignments"));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data(), createdAt: toDate(d.data().createdAt) }))
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

export const deleteAdminAssignment = (id) => deleteDoc(doc(db, "adminAssignments", id));

export const updateAdminAssignment = (id, data) =>
  updateDoc(doc(db, "adminAssignments", id), { ...data, updatedAt: serverTimestamp() });

export const getTutorDirectAssignments = async (tutorUserId) => {
  const q = query(collection(db, "adminAssignments"), where("tutorUserId", "==", tutorUserId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), createdAt: toDate(d.data().createdAt) }));
};

// ── Block/Unblock ─────────────────────────────────────────────

export const blockUser = async (uid) => {
  await updateDoc(doc(db, "users", uid), { blocked: true, blockedAt: serverTimestamp() });
  const q = query(collection(db, "tutors"), where("userId", "==", uid));
  const snap = await getDocs(q);
  for (const t of snap.docs) await updateDoc(doc(db, "tutors", t.id), { blocked: true });
};

export const unblockUser = async (uid) => {
  await updateDoc(doc(db, "users", uid), { blocked: false, blockedAt: null });
  const q = query(collection(db, "tutors"), where("userId", "==", uid));
  const snap = await getDocs(q);
  for (const t of snap.docs) await updateDoc(doc(db, "tutors", t.id), { blocked: false });
};

// ── Announcements ─────────────────────────────────────────────

export const getAnnouncements = async () => {
  const snap = await getDocs(collection(db, "announcements"));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data(), createdAt: toDate(d.data().createdAt) }))
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

export const createAnnouncement = (title, message, target = "all") =>
  addDoc(collection(db, "announcements"), { title, message, target, createdAt: serverTimestamp() });

export const deleteAnnouncement = (id) => deleteDoc(doc(db, "announcements", id));
