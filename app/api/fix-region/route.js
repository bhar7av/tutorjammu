import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

export async function GET(request) {
  try {
    let count = 0;

    // 1. Fix the users (Mohammad Sulieman)
    const usersSnap = await adminDb.collection("users").get();
    for (const doc of usersSnap.docs) {
      const data = doc.data();
      if (data.name?.includes("Sulieman") || data.email?.includes("baseraza")) {
        await doc.ref.update({ region: "kashmir" });
        count++;
      }
    }

    // 2. Fix the tutors (Iqrar Majeed)
    const tutorsSnap = await adminDb.collection("tutors").get();
    for (const doc of tutorsSnap.docs) {
      const data = doc.data();
      if (data.name?.includes("Iqrar")) {
        await doc.ref.update({ region: "kashmir" });
        count++;
      }
    }

    // 3. Fix the mapping
    const assignmentsSnap = await adminDb.collection("adminAssignments").get();
    for (const doc of assignmentsSnap.docs) {
      const data = doc.data();
      if (data.studentName?.includes("Sulieman") || data.tutorName?.includes("Iqrar")) {
        await doc.ref.update({ region: "kashmir" });
        count++;
      }
    }

    return NextResponse.json({ success: true, updatedCount: count, message: "Records successfully moved to Kashmir region." });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
