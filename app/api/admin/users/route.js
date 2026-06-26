import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";

const JAMMU_ADMIN_EMAILS = [
  "bhargavkoushal17@gmail.com",
];

const KASHMIR_ADMIN_EMAILS = [
  "suhaibg52@gmail.com",
];

const ADMIN_EMAILS = [...JAMMU_ADMIN_EMAILS, ...KASHMIR_ADMIN_EMAILS];

export async function POST(request) {
  try {
    if (!adminAuth) {
      return NextResponse.json({ error: "Firebase Admin is not initialized properly. Missing environment variables." }, { status: 500 });
    }
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing or invalid authorization token" }, { status: 401 });
    }
    
    const idToken = authHeader.split("Bearer ")[1];
    let decodedToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(idToken);
    } catch (err) {
      return NextResponse.json({ error: "Invalid authorization token" }, { status: 401 });
    }

    if (!ADMIN_EMAILS.includes(decodedToken.email)) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const body = await request.json();
    const { action, uid, email, password, name, role, region } = body;

    if (action === "RESET_PASSWORD") {
      if (!uid || !password) {
        return NextResponse.json({ error: "Missing uid or password" }, { status: 400 });
      }
      
      await adminAuth.updateUser(uid, {
        password: password
      });
      
      return NextResponse.json({ success: true, message: "Password updated successfully" });
    }
    
    if (action === "CREATE_USER") {
      if (!email || !password || !name || !role) {
        return NextResponse.json({ error: "Missing required user fields" }, { status: 400 });
      }

      // 1. Create Firebase Auth user
      const userRecord = await adminAuth.createUser({
        email: email,
        password: password,
        displayName: name,
      });

      // 2. Create user document in Firestore
      const userRef = adminDb.collection("users").doc(userRecord.uid);
      await userRef.set({
        name: name,
        email: email,
        role: role,
        region: region || "jammu", // Default to jammu if not provided
        createdAt: new Date(),
        updatedAt: new Date(),
        userId: userRecord.uid
      });

      return NextResponse.json({ 
        success: true, 
        message: "User created successfully",
        user: { uid: userRecord.uid, email, name, role }
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  } catch (error) {
    console.error("Admin API error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
