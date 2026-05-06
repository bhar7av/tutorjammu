import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, RefreshControl, TextInput } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { getDemoRequests, getRequirements, getTutors, getAllUsers, getAdminAssignments, updateDemoStatus, assignTutorToDemo, assignTutorToLead, deleteTutor, verifyTutor, blockUser, unblockUser, deleteAdminAssignment, adminCreateAssignment, signOut } from "../../lib/firebase";
import { COLORS, SHADOWS } from "../../constants/theme";

const fmt = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "N/A";
const TABS = ["Demos", "Leads", "Tutors", "Students", "Assignments", "Direct Assign"];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState("Demos");
  const [demos, setDemos] = useState([]);
  const [leads, setLeads] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [users, setUsers] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [directStudent, setDirectStudent] = useState(null);
  const [directTutor, setDirectTutor] = useState(null);
  const [directForm, setDirectForm] = useState({ subject: "", monthlyFee: "", notes: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [d, l, t, u, a] = await Promise.all([getDemoRequests(), getRequirements(true), getTutors(), getAllUsers(), getAdminAssignments()]);
      setDemos(d); setLeads(l); setTutors(t); setUsers(u); setAssignments(a);
    } catch (e) { console.error(e); }
    setLoading(false); setRefreshing(false);
  };

  useEffect(() => { load(); }, []);

  const handleBlock = async (uid, blocked) => {
    Alert.alert(blocked ? "Unblock User?" : "Block User?", "Confirm action", [
      { text: "Cancel", style: "cancel" },
      { text: "Confirm", style: "destructive", onPress: async () => {
        try { blocked ? await unblockUser(uid) : await blockUser(uid); load(); } catch { Alert.alert("Error", "Failed"); }
      }},
    ]);
  };

  const handleDirectAssign = async () => {
    if (!directStudent || !directTutor || !directForm.subject.trim()) return Alert.alert("Error", "Select student, tutor and enter subject.");
    setSaving(true);
    try {
      const s = users.find((u) => u.id === directStudent || u.userId === directStudent);
      const t = tutors.find((t) => t.id === directTutor);
      await adminCreateAssignment({ studentId: directStudent, studentName: s?.name || "", studentEmail: s?.email || "", studentPhone: s?.phone || "", tutorId: directTutor, tutorUserId: t?.userId || "", tutorName: t?.name || "", tutorPhone: t?.phone || "", subject: directForm.subject, monthlyFee: directForm.monthlyFee, notes: directForm.notes });
      setDirectStudent(null); setDirectTutor(null); setDirectForm({ subject: "", monthlyFee: "", notes: "" });
      Alert.alert("✅ Assigned!"); load();
    } catch (e) { Alert.alert("Error", e.message); }
    setSaving(false);
  };

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  const students = users.filter((u) => u.role === "student");

  return (
    <View style={s.flex}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.title}>⚡ Admin Panel</Text>
        <TouchableOpacity onPress={signOut} style={s.signout}><Text style={s.signoutText}>Sign Out</Text></TouchableOpacity>
      </View>
      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabBar}>
        {TABS.map((t) => (
          <TouchableOpacity key={t} style={[s.tabBtn, tab === t && s.tabBtnActive]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && s.tabTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={s.flex} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}>
        {/* DEMOS */}
        {tab === "Demos" && (
          <View style={s.pad}>
            {demos.length === 0 ? <Text style={s.empty}>No demo requests</Text> : demos.map((d) => (
              <View key={d.id} style={[s.card, SHADOWS.sm]}>
                <Text style={s.cardTitle}>{d.studentName || "Student"}</Text>
                <Text style={s.cardMeta}>{d.subject} • {d.area || ""}</Text>
                <Text style={s.cardMeta}>{d.studentEmail} • {d.studentPhone || ""}</Text>
                <Text style={s.cardMeta}>Posted {fmt(d.createdAt)}</Text>
                <View style={[s.badge, { backgroundColor: d.status === "assigned" ? "#d1fae5" : "#fef3c7" }]}>
                  <Text style={[s.badgeText, { color: d.status === "assigned" ? COLORS.success : COLORS.warning }]}>{d.status?.toUpperCase()}</Text>
                </View>
                {d.status === "pending" && (
                  <View style={s.actionRow}>
                    {["assigned", "rejected"].map((st) => (
                      <TouchableOpacity key={st} style={[s.actionBtn, { backgroundColor: st === "assigned" ? COLORS.success : COLORS.danger }]} onPress={() => { updateDemoStatus(d.id, st); load(); }}>
                        <Text style={s.actionBtnText}>{st === "assigned" ? "Mark Assigned" : "Reject"}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* LEADS */}
        {tab === "Leads" && (
          <View style={s.pad}>
            {leads.length === 0 ? <Text style={s.empty}>No leads</Text> : leads.map((l) => (
              <View key={l.id} style={[s.card, SHADOWS.sm]}>
                <Text style={s.cardTitle}>{l.name || "Student"} — {l.subject}</Text>
                <Text style={s.cardMeta}>{l.grade} • {l.area}</Text>
                <Text style={s.cardMeta}>{l.phone}</Text>
                {l.budget && <Text style={s.cardMeta}>Budget: ₹{l.budget}/mo</Text>}
                <Text style={s.cardMeta}>Posted {fmt(l.createdAt)}</Text>
                <View style={[s.badge, { backgroundColor: l.status === "assigned" ? "#d1fae5" : "#dbeafe" }]}>
                  <Text style={[s.badgeText, { color: l.status === "assigned" ? COLORS.success : COLORS.blue }]}>{l.status?.toUpperCase()}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* TUTORS */}
        {tab === "Tutors" && (
          <View style={s.pad}>
            {tutors.length === 0 ? <Text style={s.empty}>No tutors</Text> : tutors.map((t) => (
              <View key={t.id} style={[s.card, SHADOWS.sm]}>
                <View style={s.row}>
                  <View style={s.flex}>
                    <Text style={s.cardTitle}>{t.name} {t.isVerified ? "✓" : ""}</Text>
                    <Text style={s.cardMeta}>{t.phone} • {t.area || ""}</Text>
                    <Text style={s.cardMeta}>{t.subjects?.slice(0, 3).join(", ")}</Text>
                    {t.experience && <Text style={s.cardMeta}>{t.experience} experience</Text>}
                  </View>
                </View>
                <View style={s.actionRow}>
                  <TouchableOpacity style={[s.actionBtn, { backgroundColor: t.isVerified ? COLORS.warning : COLORS.success }]} onPress={() => { verifyTutor(t.id, !t.isVerified); load(); }}>
                    <Text style={s.actionBtnText}>{t.isVerified ? "Unverify" : "Verify"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[s.actionBtn, { backgroundColor: t.blocked ? COLORS.success : COLORS.danger }]} onPress={() => handleBlock(t.userId, t.blocked)}>
                    <Text style={s.actionBtnText}>{t.blocked ? "Unblock" : "Block"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[s.actionBtn, { backgroundColor: COLORS.danger }]} onPress={() => Alert.alert("Delete", "Delete tutor?", [{ text: "Cancel" }, { text: "Delete", style: "destructive", onPress: () => { deleteTutor(t.id); load(); } }])}>
                    <Text style={s.actionBtnText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* STUDENTS */}
        {tab === "Students" && (
          <View style={s.pad}>
            <TextInput style={s.searchInput} placeholder="Search students..." value={search} onChangeText={setSearch} placeholderTextColor={COLORS.textLight} />
            {students.filter((u) => !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())).map((u) => (
              <View key={u.id} style={[s.card, SHADOWS.sm]}>
                <Text style={s.cardTitle}>{u.name}</Text>
                <Text style={s.cardMeta}>{u.email}</Text>
                {u.phone && <Text style={s.cardMeta}>{u.phone}</Text>}
                {u.area && <Text style={s.cardMeta}>📍 {u.area}</Text>}
                {u.grade && <Text style={s.cardMeta}>Grade: {u.grade}</Text>}
                {u.blocked && <View style={[s.badge, { backgroundColor: "#fee2e2" }]}><Text style={[s.badgeText, { color: COLORS.danger }]}>BLOCKED</Text></View>}
                <View style={s.actionRow}>
                  <TouchableOpacity style={[s.actionBtn, { backgroundColor: u.blocked ? COLORS.success : COLORS.danger }]} onPress={() => handleBlock(u.userId || u.id, u.blocked)}>
                    <Text style={s.actionBtnText}>{u.blocked ? "Unblock" : "Block"}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ASSIGNMENTS */}
        {tab === "Assignments" && (
          <View style={s.pad}>
            <Text style={s.sectionLabel}>Direct Assignments ({assignments.length})</Text>
            {assignments.length === 0 ? <Text style={s.empty}>No direct assignments yet</Text> : assignments.map((a) => (
              <View key={a.id} style={[s.card, SHADOWS.sm]}>
                <Text style={s.cardTitle}>{a.studentName} → {a.tutorName}</Text>
                <Text style={s.cardMeta}>{a.subject} {a.monthlyFee ? `• ₹${a.monthlyFee}/mo` : ""}</Text>
                {a.daysPerWeek && <Text style={s.cardMeta}>📅 {a.daysPerWeek} days/week • {a.scheduleDays}</Text>}
                {a.timing && <Text style={s.cardMeta}>🕐 {a.timing}</Text>}
                <Text style={s.cardMeta}>Assigned {fmt(a.createdAt)}</Text>
                <TouchableOpacity style={[s.actionBtn, { backgroundColor: COLORS.danger, alignSelf: "flex-start", marginTop: 8 }]} onPress={() => { deleteAdminAssignment(a.id); load(); }}>
                  <Text style={s.actionBtnText}>Delete</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* DIRECT ASSIGN */}
        {tab === "Direct Assign" && (
          <View style={s.pad}>
            <Text style={s.sectionLabel}>1. Select Student</Text>
            {students.slice(0, 30).map((u) => (
              <TouchableOpacity key={u.id} style={[s.pickRow, directStudent === (u.userId || u.id) && s.pickRowActive]} onPress={() => setDirectStudent(u.userId || u.id)}>
                <Text style={s.pickText}>{u.name} — {u.email}</Text>
                {directStudent === (u.userId || u.id) && <Text style={s.pickCheck}>✓</Text>}
              </TouchableOpacity>
            ))}

            <Text style={[s.sectionLabel, { marginTop: 20 }]}>2. Select Tutor</Text>
            {tutors.map((t) => (
              <TouchableOpacity key={t.id} style={[s.pickRow, directTutor === t.id && s.pickRowActive]} onPress={() => setDirectTutor(t.id)}>
                <Text style={s.pickText}>{t.name} — {t.subjects?.slice(0, 2).join(", ")}</Text>
                {directTutor === t.id && <Text style={s.pickCheck}>✓</Text>}
              </TouchableOpacity>
            ))}

            {directStudent && directTutor && (
              <View style={[s.card, { marginTop: 20, borderColor: COLORS.primary, borderWidth: 1.5 }]}>
                <Text style={s.sectionLabel}>3. Assignment Details</Text>
                {[["Subject *", "subject", "e.g. Mathematics"], ["Monthly Fee (₹)", "monthlyFee", "e.g. 2000"], ["Notes", "notes", "Optional"]].map(([label, key, ph]) => (
                  <View key={key}>
                    <Text style={s.inputLabel}>{label}</Text>
                    <TextInput style={s.input} value={directForm[key]} onChangeText={(v) => setDirectForm((f) => ({ ...f, [key]: v }))} placeholder={ph} placeholderTextColor={COLORS.textLight} keyboardType={key === "monthlyFee" ? "numeric" : "default"} />
                  </View>
                ))}
                <TouchableOpacity style={[s.actionBtn, { backgroundColor: COLORS.primary, alignSelf: "stretch", marginTop: 8 }]} onPress={handleDirectAssign} disabled={saving}>
                  <Text style={s.actionBtnText}>{saving ? "Saving..." : "✅ Create Assignment"}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20, paddingTop: 48, backgroundColor: COLORS.text },
  title: { fontSize: 20, fontWeight: "900", color: "#fff" },
  signout: { backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  signoutText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  tabBar: { backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingVertical: 4 },
  tabBtn: { paddingHorizontal: 16, paddingVertical: 10, marginHorizontal: 2 },
  tabBtnActive: { borderBottomWidth: 2, borderBottomColor: COLORS.primary },
  tabText: { fontSize: 13, fontWeight: "700", color: COLORS.textMuted },
  tabTextActive: { color: COLORS.primary },
  pad: { padding: 16 },
  card: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginBottom: 4 },
  cardMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  badge: { alignSelf: "flex-start", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3, marginTop: 8 },
  badgeText: { fontSize: 11, fontWeight: "800" },
  actionRow: { flexDirection: "row", gap: 8, marginTop: 10, flexWrap: "wrap" },
  actionBtn: { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  actionBtnText: { color: "#fff", fontSize: 12, fontWeight: "800" },
  row: { flexDirection: "row", alignItems: "center" },
  searchInput: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: COLORS.text, backgroundColor: COLORS.card, marginBottom: 12 },
  sectionLabel: { fontSize: 13, fontWeight: "800", color: COLORS.text, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  empty: { textAlign: "center", color: COLORS.textMuted, padding: 32, fontSize: 14 },
  pickRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: COLORS.card, borderRadius: 12, padding: 12, marginBottom: 6, borderWidth: 1.5, borderColor: COLORS.border },
  pickRowActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  pickText: { fontSize: 13, color: COLORS.text, flex: 1 },
  pickCheck: { fontSize: 16, color: COLORS.primary, fontWeight: "900" },
  inputLabel: { fontSize: 11, fontWeight: "700", color: COLORS.textMuted, textTransform: "uppercase", marginBottom: 4, marginTop: 10 },
  input: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: COLORS.text, backgroundColor: COLORS.bg },
});
