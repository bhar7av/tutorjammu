import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, ActivityIndicator, RefreshControl, Linking,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { getRequirements, getTutorDirectAssignments, expressInterest, signOut } from "../../lib/firebase";
import { COLORS, SHADOWS } from "../../constants/theme";

const fmt = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "N/A";

export default function TutorDashboard({ navigation }) {
  const { user, profile } = useAuth();
  const [leads, setLeads] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [interestLoading, setInterestLoading] = useState({});

  const load = async () => {
    try {
      const [l, a] = await Promise.all([
        getRequirements(),
        getTutorDirectAssignments(user.uid),
      ]);
      setLeads(l);
      setAssignments(a);
    } catch (e) { console.error(e); }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { load(); }, []);

  const handleInterest = async (lead) => {
    if (lead.interestedTutors?.includes(user.uid)) return;
    setInterestLoading((p) => ({ ...p, [lead.id]: true }));
    try {
      await expressInterest(lead.id, user.uid);
      setLeads((prev) => prev.map((l) => l.id === lead.id
        ? { ...l, interestedTutors: [...(l.interestedTutors || []), user.uid] }
        : l));
    } catch (e) { Alert.alert("Error", e.message); }
    setInterestLoading((p) => ({ ...p, [lead.id]: false }));
  };

  const openLeads = leads.filter((l) => l.status === "open");

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  return (
    <ScrollView style={s.bg} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}>
      <View style={s.header}>
        <View>
          <Text style={s.greeting}>Hello, {profile?.name?.split(" ")[0]} 👋</Text>
          <Text style={s.sub}>Tutor Dashboard</Text>
        </View>
        <TouchableOpacity onPress={() => signOut()} style={s.signout}>
          <Text style={s.signoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={s.statsRow}>
        {[
          { label: "Open Leads", value: openLeads.length, color: COLORS.blue },
          { label: "My Assignments", value: assignments.length, color: COLORS.success },
          { label: "Interested", value: openLeads.filter((l) => l.interestedTutors?.includes(user.uid)).length, color: COLORS.warning },
        ].map((stat) => (
          <View key={stat.label} style={[s.statCard, SHADOWS.sm]}>
            <Text style={[s.statNum, { color: stat.color }]}>{stat.value}</Text>
            <Text style={s.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Assigned Students */}
      {assignments.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>🎓 My Assigned Students</Text>
          {assignments.map((a) => (
            <View key={a.id} style={[s.assignCard, SHADOWS.sm]}>
              <View style={s.assignHeader}>
                <View style={s.avatar}>
                  <Text style={s.avatarText}>{a.studentName?.[0]?.toUpperCase() || "S"}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={s.studentName}>{a.studentName}</Text>
                  <Text style={s.studentMeta}>{a.studentEmail}</Text>
                  {a.studentPhone && <Text style={s.studentMeta}>{a.studentPhone}</Text>}
                </View>
                {a.monthlyFee && (
                  <View>
                    <Text style={s.fee}>₹{a.monthlyFee}</Text>
                    <Text style={s.feeLabel}>/month</Text>
                  </View>
                )}
              </View>
              <View style={s.divider} />
              {(a.daysPerWeek || a.timing || a.scheduleDays) ? (
                <View style={s.planRow}>
                  {a.daysPerWeek && <View style={s.planChip}><Text style={s.planChipText}>📅 {a.daysPerWeek} days/week</Text></View>}
                  {a.scheduleDays && <View style={s.planChip}><Text style={s.planChipText}>📆 {a.scheduleDays}</Text></View>}
                  {a.timing && <View style={s.planChip}><Text style={s.planChipText}>🕐 {a.timing}</Text></View>}
                  {a.planSubjects && <View style={s.planChip}><Text style={s.planChipText}>📖 {a.planSubjects}</Text></View>}
                </View>
              ) : (
                <Text style={s.noPlan}>📋 No teaching plan set yet</Text>
              )}
              {a.planNotes && (
                <View style={s.noteBox}>
                  <Text style={s.noteLabel}>Admin Notes</Text>
                  <Text style={s.noteText}>{a.planNotes}</Text>
                </View>
              )}
              <Text style={s.since}>Since {fmt(a.createdAt)}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Browse Leads */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>📋 Student Leads ({openLeads.length})</Text>
        {openLeads.length === 0 ? (
          <View style={[s.emptyCard, SHADOWS.sm]}>
            <Text style={s.emptyEmoji}>📭</Text>
            <Text style={s.emptyText}>No open leads right now</Text>
          </View>
        ) : (
          openLeads.map((lead) => {
            const interested = lead.interestedTutors?.includes(user.uid);
            return (
              <View key={lead.id} style={[s.leadCard, SHADOWS.sm]}>
                <View style={s.leadTop}>
                  <Text style={s.leadSubject}>{lead.subject}</Text>
                  <Text style={s.leadGrade}>{lead.grade}</Text>
                </View>
                <Text style={s.leadArea}>📍 {lead.area}</Text>
                {lead.budget && <Text style={s.leadBudget}>₹{lead.budget}/month budget</Text>}
                {lead.phone && (
                  <TouchableOpacity onPress={() => Linking.openURL(`tel:${lead.phone}`)}>
                    <Text style={s.leadPhone}>📞 {lead.phone}</Text>
                  </TouchableOpacity>
                )}
                <Text style={s.leadDate}>Posted {fmt(lead.createdAt)}</Text>
                <TouchableOpacity
                  style={[s.interestBtn, interested && s.interestBtnDone]}
                  onPress={() => handleInterest(lead)}
                  disabled={interested || interestLoading[lead.id]}
                >
                  {interestLoading[lead.id]
                    ? <ActivityIndicator size="small" color="#fff" />
                    : <Text style={s.interestBtnText}>{interested ? "✓ Interested" : "I'm Interested"}</Text>
                  }
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", padding: 24, paddingTop: 48, backgroundColor: COLORS.orange },
  greeting: { fontSize: 22, fontWeight: "900", color: "#fff" },
  sub: { fontSize: 14, color: "rgba(255,255,255,0.75)", marginTop: 2 },
  signout: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  signoutText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  statsRow: { flexDirection: "row", gap: 12, padding: 16, marginTop: -8 },
  statCard: { flex: 1, backgroundColor: COLORS.card, borderRadius: 16, padding: 14, alignItems: "center" },
  statNum: { fontSize: 22, fontWeight: "900" },
  statLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: "700", textAlign: "center", marginTop: 2 },
  section: { padding: 16 },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: COLORS.text, marginBottom: 12 },
  assignCard: { backgroundColor: COLORS.card, borderRadius: 20, padding: 16, marginBottom: 14 },
  assignHeader: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primaryLight, justifyContent: "center", alignItems: "center" },
  avatarText: { fontSize: 20, fontWeight: "900", color: COLORS.primary },
  studentName: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  studentMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
  fee: { fontSize: 18, fontWeight: "900", color: COLORS.success, textAlign: "right" },
  feeLabel: { fontSize: 11, color: COLORS.textMuted, textAlign: "right" },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },
  planRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  planChip: { backgroundColor: "#eff6ff", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  planChipText: { fontSize: 12, fontWeight: "700", color: COLORS.blue },
  noPlan: { fontSize: 13, color: COLORS.textMuted, fontStyle: "italic" },
  noteBox: { marginTop: 10, backgroundColor: "#f0f4ff", borderRadius: 12, padding: 10 },
  noteLabel: { fontSize: 10, fontWeight: "800", color: COLORS.primary, textTransform: "uppercase", marginBottom: 2 },
  noteText: { fontSize: 13, color: COLORS.text },
  since: { fontSize: 11, color: COLORS.textLight, marginTop: 8 },
  leadCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 10 },
  leadTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  leadSubject: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  leadGrade: { fontSize: 13, fontWeight: "700", color: COLORS.primary, backgroundColor: COLORS.primaryLight, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  leadArea: { fontSize: 13, color: COLORS.textMuted, marginBottom: 2 },
  leadBudget: { fontSize: 14, color: COLORS.success, fontWeight: "700", marginTop: 2 },
  leadPhone: { fontSize: 13, color: COLORS.blue, marginTop: 4 },
  leadDate: { fontSize: 11, color: COLORS.textLight, marginTop: 4 },
  interestBtn: { marginTop: 12, backgroundColor: COLORS.primary, borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  interestBtnDone: { backgroundColor: COLORS.success },
  interestBtnText: { color: "#fff", fontWeight: "800", fontSize: 14 },
  emptyCard: { backgroundColor: COLORS.card, borderRadius: 20, padding: 32, alignItems: "center" },
  emptyEmoji: { fontSize: 40, marginBottom: 8 },
  emptyText: { fontSize: 16, fontWeight: "800", color: COLORS.text },
});
