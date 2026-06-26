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
  arrayUnion,
  onSnapshot,
} from "firebase/firestore";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  sendPasswordResetEmail,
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
export async function signUpWithEmail(email, password, name, role, region) {
  requireFirebase();
  if (!auth) throw new Error("Firebase Authentication is not available.");
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  await saveUserProfile(cred.user.uid, {
    name,
    email,
    role,
    region: region || "jammu", // default for backwards compatibility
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

  // Sync name to tutors collection if name is updated
  if (data.name) {
    try {
      const q = query(collection(db, "tutors"), where("userId", "==", uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        await updateDoc(doc(db, "tutors", snap.docs[0].id), {
          name: data.name,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error("Failed to sync name to tutor profile:", err);
    }
  }
}

/**
 * Update student profile with additional details in Firestore `users` collection.
 */
export async function updateStudentProfile(uid, data) {
  requireFirebase();
  await withTimeout(updateDoc(doc(db, "users", uid), {
    ...data,
    profileCompleted: true,
    updatedAt: serverTimestamp(),
  }));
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
    
    // Sync name and role to users collection
    try {
      const updatePayload = {
        updatedAt: serverTimestamp(),
        role: "tutor",
      };
      if (tutorData.name) {
        updatePayload.name = tutorData.name;
      }
      await updateDoc(doc(db, "users", userId), updatePayload);
    } catch (err) {
      console.error("Failed to sync data to user profile:", err);
    }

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

export async function getTutorById(id) {
  if (!isFirebaseConfigured || !id) return null;
  const docSnap = await withTimeout(getDoc(doc(db, "tutors", id)));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
}

export async function getTutors(filters = {}) {
  if (!isFirebaseConfigured) return [];
  let q = collection(db, "tutors");
  const constraints = [];

  if (filters.region && filters.region !== "all") {
    constraints.push(where("region", "==", filters.region));
  }

  // Note: 'area' filter is now handled exclusively on the client-side 
  // to allow for fuzzy/substring matching instead of strict equality.

  q = query(q, ...constraints);
  const snapshot = await withTimeout(getDocs(q));

  let tutors = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || null,
  }));

  // Sort client-side to ensure docs missing createdAt are still shown
  tutors.sort((a, b) => {
    if (!a.createdAt) return 1;
    if (!b.createdAt) return -1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  // Client-side filter for category
  if (filters.category && filters.category !== "all") {
    tutors = tutors.filter((t) => {
      if (filters.category === "academic") {
        // Show if explicitly academic OR if category field is missing (legacy data)
        return !t.category || t.category === "academic";
      }
      return t.category === filters.category;
    });
  }

  // Client-side filter for subject and class
  if (filters.subject && filters.subject !== "all") {
    tutors = tutors.filter((t) =>
      t.subjects?.some((s) => s.toLowerCase().includes(filters.subject.toLowerCase()))
    );
  }
  if (filters.class && filters.class !== "all") {
    tutors = tutors.filter((t) => t.classes?.includes(filters.class));
  }
  if (filters.skills && filters.skills !== "all") {
    tutors = tutors.filter((t) => t.skills?.includes(filters.skills));
  }
  if (filters.mode && filters.mode !== "all") {
    tutors = tutors.filter((t) => {
      if (t.mode === "Both") return true;
      return t.mode === filters.mode;
    });
  }

  return tutors;
}

// ─── Requirement Operations ──────────────────────────────────
export async function addRequirement(reqData) {
  requireFirebase();
  const docRef = await withTimeout(addDoc(collection(db, "requirements"), {
    ...reqData,
    status: "open",
    interestedTutors: [],
    createdAt: serverTimestamp(),
  }));

  if (reqData.userId) {
    try {
      const updates = {};
      if (reqData.phone) updates.phone = reqData.phone;
      if (reqData.area) updates.area = reqData.area;
      if (reqData.studentClass || reqData.class) updates.grade = reqData.studentClass || reqData.class;
      if (reqData.subject) updates.subjectsOfInterest = reqData.subject;
      if (reqData.gender) updates.gender = reqData.gender;

      if (Object.keys(updates).length > 0) {
        await updateDoc(doc(db, "users", reqData.userId), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error("Failed to sync requirement data to user profile:", err);
    }
  }

  return docRef.id;
}

export async function getRequirements(includeClosed = false, region = null) {
  if (!isFirebaseConfigured) return [];
  const constraints = [];
  if (region) {
    constraints.push(where("region", "==", region));
  }
  const q = query(collection(db, "requirements"), ...constraints);
  const snapshot = await withTimeout(getDocs(q));
  
  let leads = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate?.()?.toISOString() || null,
    updatedAt: doc.data().updatedAt?.toDate?.()?.toISOString() || null,
  }));

  // Filter out closed leads unless requested (for admin)
  if (!includeClosed) {
    leads = leads.filter(l => l.status !== "closed");
  }

  // Sort client-side
  leads.sort((a, b) => {
    if (!a.createdAt) return 1;
    if (!b.createdAt) return -1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return leads;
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

export async function getTutorAssignments(tutorId) {
  if (!isFirebaseConfigured || !tutorId) return [];
  try {
    const q1 = query(collection(db, "requirements"), where("assignedTutorId", "==", tutorId));
    const snap1 = await withTimeout(getDocs(q1));
    const leads = snap1.docs.map(d => ({ type: "lead", id: d.id, ...d.data() }));

    const q2 = query(collection(db, "demoRequests"), where("assignedTutorId", "==", tutorId));
    const snap2 = await withTimeout(getDocs(q2));
    const demos = snap2.docs.map(d => ({ type: "demo", id: d.id, ...d.data() }));

    return [...leads, ...demos].sort((a, b) => {
      const dateA = a.updatedAt?.toDate?.() || new Date(0);
      const dateB = b.updatedAt?.toDate?.() || new Date(0);
      return dateB - dateA;
    });
  } catch (err) {
    console.error("Failed to fetch tutor assignments:", err);
    return [];
  }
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

  if (data.userId) {
    try {
      const updates = {};
      if (data.phone) updates.phone = data.phone;
      if (data.area) updates.area = data.area;
      if (data.studentClass || data.class) updates.grade = data.studentClass || data.class;
      if (data.subject) updates.subjectsOfInterest = data.subject;
      if (data.gender) updates.gender = data.gender;

      if (Object.keys(updates).length > 0) {
        await updateDoc(doc(db, "users", data.userId), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error("Failed to sync requirement data to user profile:", err);
    }
  }
}

export async function toggleRequirementStatus(reqId, currentStatus) {
  requireFirebase();
  const newStatus = currentStatus === "closed" ? "open" : "closed";
  await withTimeout(updateDoc(doc(db, "requirements", reqId), {
    status: newStatus,
    updatedAt: serverTimestamp(),
  }));
  return newStatus;
}

export async function markInterest(reqId, tutorId) {
  requireFirebase();
  if (!reqId || !tutorId) return;
  const reqRef = doc(db, "requirements", reqId);
  await withTimeout(updateDoc(reqRef, {
    interestedTutors: arrayUnion(tutorId),
    updatedAt: serverTimestamp(),
  }));
}

// ─── Demo Request Operations ─────────────────────────────────

/**
 * Create a demo request from a student for a specific tutor.
 */
export async function createDemoRequest(data) {
  requireFirebase();
  const docRef = await withTimeout(addDoc(collection(db, "demoRequests"), {
    ...data,
    status: "pending",
    assignedTutorId: null,
    adminNotes: "",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));

  if (data.studentId) {
    try {
      const updates = {};
      if (data.studentPhone) updates.phone = data.studentPhone;
      if (data.area) updates.area = data.area;
      if (data.subject) updates.subjectsOfInterest = data.subject;

      if (Object.keys(updates).length > 0) {
        await updateDoc(doc(db, "users", data.studentId), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error("Failed to sync demo data to user profile:", err);
    }
  }

  return docRef.id;
}

/**
 * Check if a student has already requested a demo with a specific tutor.
 */
export async function hasRequestedDemo(studentId, tutorId) {
  if (!isFirebaseConfigured || !studentId || !tutorId) return false;
  const q = query(
    collection(db, "demoRequests"),
    where("studentId", "==", studentId),
    where("tutorId", "==", tutorId)
  );
  const snap = await withTimeout(getDocs(q));
  return !snap.empty;
}

/**
 * Get all demo requests (admin only).
 */
export async function getDemoRequests(region = null) {
  if (!isFirebaseConfigured) return [];
  const constraints = [];
  if (region) {
    constraints.push(where("region", "==", region));
  }
  const q = query(collection(db, "demoRequests"), ...constraints);
  const snapshot = await withTimeout(getDocs(q));
  let requests = snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
    updatedAt: d.data().updatedAt?.toDate?.()?.toISOString() || null,
  }));
  requests.sort((a, b) => {
    if (!a.createdAt) return 1;
    if (!b.createdAt) return -1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  return requests;
}

/**
 * Update demo request status and optional admin notes.
 */
export async function updateDemoRequestStatus(id, status, adminNotes) {
  requireFirebase();
  const updateData = { status, updatedAt: serverTimestamp() };
  if (adminNotes !== undefined) updateData.adminNotes = adminNotes;
  await withTimeout(updateDoc(doc(db, "demoRequests", id), updateData));
}

/**
 * Delete a demo request (admin only).
 */
export async function deleteDemoRequest(id) {
  requireFirebase();
  await withTimeout(deleteDoc(doc(db, "demoRequests", id)));
}

/**
 * Assign a tutor to a lead (requirement).
 */
export async function assignTutorToLead(leadId, tutorId, monthlyFee = null) {
  requireFirebase();
  const updateData = {
    assignedTutorId: tutorId,
    status: "assigned",
    updatedAt: serverTimestamp(),
  };
  if (monthlyFee !== null) {
    updateData.monthlyFee = monthlyFee;
  }
  await withTimeout(updateDoc(doc(db, "requirements", leadId), updateData));
}

/**
 * Assign a tutor to a demo request.
 */
export async function assignTutorToDemoRequest(requestId, tutorId, monthlyFee = null) {
  requireFirebase();
  const updateData = {
    assignedTutorId: tutorId,
    status: "assigned",
    updatedAt: serverTimestamp(),
  };
  if (monthlyFee !== null) {
    updateData.monthlyFee = monthlyFee;
  }
  await withTimeout(updateDoc(doc(db, "demoRequests", requestId), updateData));
}

/**
 * Record a successful payment and update the next due date.
 */
export async function recordPayment(paymentData) {
  requireFirebase();
  
  // Create payment record
  const paymentRef = await withTimeout(addDoc(collection(db, "payments"), {
    ...paymentData,
    createdAt: serverTimestamp(),
  }));

  // Update the associated requirement or demo request
  const { type, refId, amount } = paymentData;
  if (type && refId) {
    const collectionName = type === "demo" ? "demoRequests" : "requirements";
    const nextDueDate = new Date();
    nextDueDate.setMonth(nextDueDate.getMonth() + 1);

    await withTimeout(updateDoc(doc(db, collectionName, refId), {
      lastPaidDate: serverTimestamp(),
      lastPaidAmount: amount,
      nextDueDate: nextDueDate.toISOString(),
      updatedAt: serverTimestamp(),
    }));
  }

  return paymentRef.id;
}

/**
 * Get tutor details for a list of tutor user IDs.
 * Returns an array of { id, name, area, subjects } objects.
 */
export async function getInterestedTutorDetails(tutorUserIds) {
  if (!isFirebaseConfigured || !tutorUserIds?.length) return [];
  // Fetch all tutors and filter client-side (Firestore 'in' limited to 30)
  const allTutors = await getTutors();
  return allTutors
    .filter(t => tutorUserIds.includes(t.userId))
    .map(t => ({ id: t.id, userId: t.userId, name: t.name, area: t.area, subjects: t.subjects }));
}

/**
 * Get demo requests for a specific student.
 */
export async function getStudentDemoRequests(studentId) {
  if (!isFirebaseConfigured || !studentId) return [];
  const q = query(
    collection(db, "demoRequests"),
    where("studentId", "==", studentId)
  );
  const snapshot = await withTimeout(getDocs(q));
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
  }));
}

// ─── Admin Notifications ─────────────────────────────────────

/**
 * Create an in-app notification for the admin.
 * @param {string} type - 'demo_request' | 'tutor_interest'
 * @param {string} message - The notification text
 * @param {object} data - Extra payload (e.g. leadId, tutorName)
 */
export async function createAdminNotification(type, message, data = {}) {
  requireFirebase();
  await withTimeout(addDoc(collection(db, "adminNotifications"), {
    type,
    message,
    data,
    isRead: false,
    createdAt: serverTimestamp(),
  }));
}

/**
 * Get all admin notifications.
 */
export async function getAdminNotifications() {
  if (!isFirebaseConfigured) return [];
  const q = query(collection(db, "adminNotifications"));
  const snapshot = await withTimeout(getDocs(q));
  let notifications = snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
  }));
  notifications.sort((a, b) => {
    if (!a.createdAt) return 1;
    if (!b.createdAt) return -1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  return notifications;
}

/**
 * Mark an admin notification as read.
 */
export async function markNotificationRead(id) {
  requireFirebase();
  await withTimeout(updateDoc(doc(db, "adminNotifications", id), {
    isRead: true
  }));
}

// ─── Role Change Request Operations ──────────────────────────

/**
 * Request a role change (e.g. Student to Tutor).
 */
export async function requestRoleChange(uid, currentRole, requestedRole, name) {
  requireFirebase();
  const docRef = await withTimeout(addDoc(collection(db, "roleChangeRequests"), {
    uid,
    currentRole,
    requestedRole,
    name,
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));

  // Notify Admin
  await createAdminNotification(
    "role_change_request",
    `Role Change Request: ${name} wants to change from ${currentRole} to ${requestedRole}.`,
    { requestId: docRef.id, uid, requestedRole }
  );

  return docRef.id;
}

/**
 * Get all role change requests (admin only).
 */
export async function getRoleChangeRequests() {
  if (!isFirebaseConfigured) return [];
  const q = query(collection(db, "roleChangeRequests"), orderBy("createdAt", "desc"));
  const snapshot = await withTimeout(getDocs(q));
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
  }));
}

/**
 * Approve a role change request.
 */
export async function approveRoleChange(requestId) {
  requireFirebase();
  const requestRef = doc(db, "roleChangeRequests", requestId);
  const requestSnap = await getDoc(requestRef);
  
  if (!requestSnap.exists()) throw new Error("Request not found");
  
  const { uid, requestedRole } = requestSnap.data();
  
  // Update user profile
  const userRef = doc(db, "users", uid);
  await withTimeout(updateDoc(userRef, {
    role: requestedRole,
    updatedAt: serverTimestamp(),
  }));
  
  // Mark request as approved
  await withTimeout(updateDoc(requestRef, {
    status: "approved",
    updatedAt: serverTimestamp(),
  }));
}

/**
 * Reject a role change request.
 */
export async function rejectRoleChange(requestId) {
  requireFirebase();
  const requestRef = doc(db, "roleChangeRequests", requestId);
  await withTimeout(updateDoc(requestRef, {
    status: "rejected",
    updatedAt: serverTimestamp(),
  }));
}

/**
 * Get all registered users (admin only).
 */
export async function getAllUsers(region = null) {
  if (!isFirebaseConfigured) return [];
  
  const usersCol = collection(db, "users");
  const tutorsCol = collection(db, "tutors");
  
  const usersQ = region ? query(usersCol, where("region", "==", region)) : usersCol;
  const tutorsQ = region ? query(tutorsCol, where("region", "==", region)) : tutorsCol;

  const [usersSnap, tutorsSnap] = await Promise.all([
    getDocs(usersQ),
    getDocs(tutorsQ)
  ]);
  
  const userMap = {}; // Keyed by uid
  const emailMap = {}; // Keyed by email

  // Process users
  usersSnap.docs.forEach(d => {
    const data = d.data();
    const userObj = {
      id: d.id,
      ...data,
      createdAt: data.createdAt?.toDate?.()?.toISOString() || null,
    };
    userMap[d.id] = userObj;
    if (data.email) {
      emailMap[data.email.toLowerCase()] = userObj;
    }
  });

  // Merge tutors and deduplicate
  tutorsSnap.docs.forEach(d => {
    const data = d.data();
    const emailKey = data.email?.toLowerCase();
    
    let existing = null;
    if (data.userId && userMap[data.userId]) {
      existing = userMap[data.userId];
    } else if (emailKey && emailMap[emailKey]) {
      existing = emailMap[emailKey];
    }

    if (existing) {
      if (!existing.phone && data.phone) existing.phone = data.phone;
      if (!existing.email && data.email) existing.email = data.email;
      // Mark as tutor since they exist in the tutors collection
      existing.role = "tutor";
      existing.hasTutorProfile = true;
    } else {
      const newUser = {
        id: d.id, // Fallback to tutor doc ID
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: "tutor",
        hasTutorProfile: true,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || null,
      };
      userMap[d.id] = newUser;
      if (emailKey) {
        emailMap[emailKey] = newUser;
      }
    }
  });

  const users = Object.values(userMap);

  users.sort((a, b) => {
    if (!a.createdAt) return 1;
    if (!b.createdAt) return -1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return users;
}

// ─── Admin Operations ────────────────────────────────────────

export const JAMMU_ADMIN_EMAILS = ["bhargavkoushal17@gmail.com"];
export const KASHMIR_ADMIN_EMAILS = ["suhaibg52@gmail.com"];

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

export async function updateUserRole(uid, newRole) {
  requireFirebase();
  await withTimeout(updateDoc(doc(db, "users", uid), {
    role: newRole,
    updatedAt: serverTimestamp(),
  }));
}

export async function deleteUser(userId) {
  requireFirebase();
  await withTimeout(deleteDoc(doc(db, "users", userId)));
}

export async function deleteRequirement(reqId) {
  requireFirebase();
  await withTimeout(deleteDoc(doc(db, "requirements", reqId)));
}

export async function rateTutor(tutorId, userId, stars, comment = "") {
  requireFirebase();
  if (!tutorId || !userId) return null;

  const ratingId = `${tutorId}_${userId}`;
  const ratingRef = doc(db, "ratings", ratingId);
  const ratingSnap = await getDoc(ratingRef);
  
  const tutorRef = doc(db, "tutors", tutorId);
  const tutorSnap = await getDoc(tutorRef);
  
  if (!tutorSnap.exists()) return null;
  const tutorData = tutorSnap.data();

  let newCount = tutorData.ratingCount || 0;
  let newTotal = tutorData.totalRating || 0;

  if (ratingSnap.exists()) {
    // Update existing rating
    const oldStars = ratingSnap.data().stars;
    newTotal = newTotal - oldStars + stars;
    await updateDoc(ratingRef, {
      stars,
      comment,
      updatedAt: serverTimestamp(),
    });
  } else {
    // New rating
    newCount += 1;
    newTotal += stars;
    await setDoc(ratingRef, {
      tutorId,
      userId,
      stars,
      comment,
      createdAt: serverTimestamp(),
    });
  }

  const newAverage = parseFloat((newTotal / newCount).toFixed(1));
  
  await updateDoc(tutorRef, {
    ratingCount: newCount,
    totalRating: newTotal,
    rating: newAverage
  });

  return newAverage;
}

// ─── Admin Direct Assignments ────────────────────────────────

/**
 * Create an ad-hoc assignment between any student and any tutor (no lead/demo required).
 */
export async function adminCreateAssignment(data) {
  requireFirebase();
  const docRef = await withTimeout(addDoc(collection(db, "adminAssignments"), {
    ...data,
    status: "assigned",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));

  // Log an admin notification
  await createAdminNotification(
    "direct_assignment",
    `Direct Assignment: ${data.tutorName} assigned to ${data.studentName} for ${data.subject}.`,
    { assignmentId: docRef.id }
  );

  return docRef.id;
}

/**
 * Get all admin direct assignments.
 */
export async function getAdminAssignments(region = null) {
  if (!isFirebaseConfigured) return [];
  const colRef = collection(db, "adminAssignments");
  const q = region ? query(colRef, where("region", "==", region)) : query(colRef);
  const snapshot = await withTimeout(getDocs(q));
  let assignments = snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
    updatedAt: d.data().updatedAt?.toDate?.()?.toISOString() || null,
  }));
  assignments.sort((a, b) => {
    if (!a.createdAt) return 1;
    if (!b.createdAt) return -1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  return assignments;
}

/**
 * Delete an admin direct assignment.
 */
export async function deleteAdminAssignment(id) {
  requireFirebase();
  await withTimeout(deleteDoc(doc(db, "adminAssignments", id)));
}

/**
 * Update fields on an admin direct assignment (e.g. teaching plan).
 */
export async function updateAdminAssignment(id, data) {
  requireFirebase();
  await withTimeout(updateDoc(doc(db, "adminAssignments", id), {
    ...data,
    updatedAt: serverTimestamp(),
  }));
}

// ─── Attendance Operations ────────────────────────────────────

/**
 * Mark attendance for a tutor visiting a student.
 * Doc ID is deterministic ({type}_{assignmentId}_{date}) to prevent duplicates.
 */
export async function markAttendance({ tutorUserId, tutorName, assignmentId, assignmentType, studentId, studentName, date }) {
  requireFirebase();
  const docId = `${assignmentType}_${assignmentId}_${date}`;
  await withTimeout(setDoc(doc(db, "attendance", docId), {
    tutorUserId,
    tutorName,
    assignmentId,
    assignmentType,
    studentId,
    studentName,
    date,
    markedAt: serverTimestamp(),
  }, { merge: true }));
  return docId;
}

/**
 * Get all attendance records for a specific tutor (sorted by date desc).
 */
export async function getAttendanceForTutor(tutorUserId) {
  if (!isFirebaseConfigured || !tutorUserId) return [];
  const q = query(collection(db, "attendance"), where("tutorUserId", "==", tutorUserId));
  const snap = await withTimeout(getDocs(q));
  const records = snap.docs.map(d => ({
    id: d.id,
    ...d.data(),
    markedAt: d.data().markedAt?.toDate?.()?.toISOString() || null,
  }));
  return records.sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Get all attendance records — admin view (sorted by date desc).
 */
export async function getAttendanceForAdmin() {
  if (!isFirebaseConfigured) return [];
  const q = query(collection(db, "attendance"));
  const snap = await withTimeout(getDocs(q));
  const records = snap.docs.map(d => ({
    id: d.id,
    ...d.data(),
    markedAt: d.data().markedAt?.toDate?.()?.toISOString() || null,
  }));
  return records.sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Get all direct assignments assigned to a specific tutor (by userId).
 */
export async function getTutorDirectAssignments(tutorUserId) {
  if (!isFirebaseConfigured || !tutorUserId) return [];
  const q = query(collection(db, "adminAssignments"), where("tutorUserId", "==", tutorUserId));
  const snapshot = await withTimeout(getDocs(q));
  return snapshot.docs.map(d => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
    updatedAt: d.data().updatedAt?.toDate?.()?.toISOString() || null,
  }));
}

/**
 * Block a user — sets blocked: true on their users doc.
 * Also blocks their tutor profile if one exists.
 */
export async function blockUser(uid) {
  requireFirebase();
  await withTimeout(updateDoc(doc(db, "users", uid), {
    blocked: true,
    blockedAt: serverTimestamp(),
  }));
  // Also block in tutors collection if exists
  try {
    const tutorQ = query(collection(db, "tutors"), where("userId", "==", uid));
    const tutorSnap = await withTimeout(getDocs(tutorQ));
    for (const t of tutorSnap.docs) {
      await withTimeout(updateDoc(doc(db, "tutors", t.id), { blocked: true }));
    }
  } catch { /* tutor doc may not exist — ignore */ }
}

/**
 * Unblock a user.
 */
export async function unblockUser(uid) {
  requireFirebase();
  await withTimeout(updateDoc(doc(db, "users", uid), {
    blocked: false,
    blockedAt: null,
  }));
  try {
    const tutorQ = query(collection(db, "tutors"), where("userId", "==", uid));
    const tutorSnap = await withTimeout(getDocs(tutorQ));
    for (const t of tutorSnap.docs) {
      await withTimeout(updateDoc(doc(db, "tutors", t.id), { blocked: false }));
    }
  } catch { /* ignore */ }
}



export async function createAnnouncement(title, message, target = "tutors") {
  requireFirebase();
  const docRef = await withTimeout(addDoc(collection(db, "announcements"), {
    title,
    message,
    target,
    active: true,
    createdAt: serverTimestamp(),
  }));
  return docRef.id;
}

export async function getAnnouncements() {
  if (!isFirebaseConfigured) return [];
  const q = query(collection(db, "announcements"));
  const snapshot = await withTimeout(getDocs(q));
  let announcements = snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString() || null,
  }));
  announcements.sort((a, b) => {
    if (!a.createdAt) return 1;
    if (!b.createdAt) return -1;
    return new Date(a.createdAt) - new Date(b.createdAt); // oldest first, so they read them in order
  });
  return announcements;
}

export async function deleteAnnouncement(id) {
  requireFirebase();
  await withTimeout(deleteDoc(doc(db, "announcements", id)));
}

/**
 * Check if a user has already rated a tutor.
 */
export async function getUserRatingForTutor(tutorId, userId) {
  if (!isFirebaseConfigured || !tutorId || !userId) return null;
  const ratingId = `${tutorId}_${userId}`;
  const docSnap = await getDoc(doc(db, "ratings", ratingId));
  if (docSnap.exists()) {
    return docSnap.data().stars;
  }
  return null;
}

/**
 * Request a password reset. Since we want manual admin handling,
 * we store the request and notify the admin.
 */
export async function requestPasswordReset(email) {
  requireFirebase();
  await withTimeout(sendPasswordResetEmail(auth, email));
  return true;
}

export { 
  db, 
  auth, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp, 
  arrayUnion,
  onSnapshot,
};
