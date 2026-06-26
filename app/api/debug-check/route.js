import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

export async function GET(request) {
  try {
    const assignmentsSnap = await adminDb.collection("adminAssignments").get();
    const assignments = assignmentsSnap.docs.map(d => ({id: d.id, ...d.data()}));
    
    const usersSnap = await adminDb.collection("users").get();
    const users = usersSnap.docs.map(d => ({id: d.id, ...d.data()}));
    
    const tutorsSnap = await adminDb.collection("tutors").get();
    const tutors = tutorsSnap.docs.map(d => ({id: d.id, ...d.data()}));

    // Find Mohammad Sulieman
    const mohammad = users.find(u => u.name?.includes("Sulieman") || u.email?.includes("baseraza@gmail.com"));
    
    // Find Iqrar Majeed
    const iqrar = tutors.find(t => t.name?.includes("Iqrar") || t.email?.includes("iqrar"));
    
    // Find assignment
    const assignment = assignments.find(a => a.studentName?.includes("Sulieman"));

    return NextResponse.json({
      mohammad,
      iqrar,
      assignment
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
