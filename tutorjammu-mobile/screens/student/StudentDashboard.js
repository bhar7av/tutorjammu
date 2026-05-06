import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, ActivityIndicator, RefreshControl,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { getUserRequirements, getStudentDemoRequests, signOut } from "../../lib/firebase";
import { COLORS, SHADOWS } from "../../constants/theme";

const fmt = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "N/A";
const statusColor = { open: COLORS.blue, assigned: COLORS.success, pending: COLORS.warning, closed: COLORS.textMuted };

export default function StudentDashboard({ navigation }) {
  const { user, profile } = useAuth();
  const [leads, setLeads] = useState([]);
  const [demos, setDemos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const [l, d] = await Promise.all([
        getUserRequirements(user.uid),
        getStudentDemoRequests(user.uid),
      ]);
      setLeads(l);
      setDemos(d);
    } catch (e) { console.error(e); }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { load(); }, []);

  const combined = [
    ...leads.map((r) => ({ ...r, _type: "lead" })),
    ...demos.map((d) => ({ ...d, _type: "demo" })),
  ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const assigned = combined.filter((r) => r.status === "assigned");

  if (loading) return <View style={s.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  return (
    <ScrollView style={s.bg} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}>
      <View style={s.header}>
        <View>
          <Text style={s.greeting}>Hello, {profile?.name?.split(" ")[0]} 👋</Text>
          <Text style={s.sub}>Find the perfect tutor</Text>
        </View>
        <TouchableOpacity onPress={() => signOut()} style={s.signout}>
          <Text style={s.signoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={s.statsRow}>
        {[
          { label: "Total Requests", value: combined.length, color: COLORS.primary },
          { label: "Assigned", value: assigned.length, color: COLORS.success },
          { label: "Pending", value: combined.filter((r) => r.status === "pending" || r.status === "open").length, color: COLORS.warning },
        ].map((stat) => (
          <View key={stat.label} style={[s.statCard, SHADOWS.sm]}>
            <Text style={[s.statNum, { color: stat.color }]}>{stat.value}</Text>
            <Text style={s.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Actions */}
      <View style={s.actionsRow}>
        <TouchableOpacity style={[s.actionBtn, { backgroundColor: COLORS.primary }]} onPress={() => navigation.navigate("PostRequirement")}>
          <Text style={s.actionEmoji}>📋</Text>
          <Text style={s.actionText}>Post Requirement</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.actionBtn, { backgroundColor: COLORS.purple }]} onPress={() => navigation.navigate("DemoRequest")}>
          <Text style={s.actionEmoji}>🎯</Text>
          <Text style={s.actionText}>Request Demo</Text>
        </TouchableOpacity>
      </View>

      {/* Assigned Tutors */}
      {assigned.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>🎉 Your Assigned Tutors</Text>
          {assigned.map((item) => (
            <View key={item.id} style={[s.assignedCard, SHADOWS.sm]}>
              <View style={s.assignedHeader}>
                <Text style={s.assignedSubject}>{item.subject || item.subjects || "—"}</Text>
                <View style={[s.badge, { backgroundColor: COLORS.success + "20" }]}>
                  <Text style={[s.badgeText, { color: COLORS.success }]}>✓ Assigned</Text>
                </View>
              </View>
              <Text style={s.assignedTutor}>Tutor assigned ✅</Text>
              {item.monthlyFee && (
                <Text style={s.fee}>₹{item.monthlyFee}/month</Text>
              )}
              <Text style={s.dateText}>Since {fmt(item.updatedAt || item.createdAt)}</Text>
            </View>
          ))}
        </View>
      )}

      {/* All Requests */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>📋 All Requests</Text>
        {combined.length === 0 ? (
          <View style={[s.emptyCard, SHADOWS.sm]}>
            <Text style={s.emptyEmoji}>📭</Text>
            <Text style={s.emptyText}>No requests yet</Text>
            <Text style={s.emptySubText}>Post a requirement to find your perfect tutor</Text>
          </View>
        ) : (
          combined.map((item) => (
            <View key={item.id} style={[s.reqCard, SHADOWS.sm]}>
              <View style={s.reqRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.reqSubject}>{item.subject || item.subjects || "Demo Request"}</Text>
                  <Text style={s.reqMeta}>{item._type === "demo" ? "🎯 Demo Request" : "📋 Lead"} • {fmt(item.createdAt)}</Text>
                  {item.area && <Text style={s.reqArea}>📍 {item.area}</Text>}
                </View>
                <View style={[s.badge, { backgroundColor: (statusColor[item.status] || COLORS.textMuted) + "20" }]}>
                  <Text style={[s.badgeText, { color: statusColor[item.status] || COLORS.textMuted }]}>
                    {item.status?.toUpperCase()}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", padding: 24, paddingTop: 48, backgroundColor: COLORS.primary },
  greeting: { fontSize: 22, fontWeight: "900", color: "#fff" },
  sub: { fontSize: 14, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  signout: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  signoutText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  statsRow: { flexDirection: "row", gap: 12, padding: 16, marginTop: -8 },
  statCard: { flex: 1, backgroundColor: COLORS.card, borderRadius: 16, padding: 14, alignItems: "center" },
  statNum: { fontSize: 22, fontWeight: "900" },
  statLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: "700", textAlign: "center", marginTop: 2 },
  actionsRow: { flexDirection: "row", gap: 12, paddingHorizontal: 16, marginBottom: 8 },
  actionBtn: { flex: 1, borderRadius: 16, padding: 16, alignItems: "center" },
  actionEmoji: { fontSize: 28, marginBottom: 4 },
  actionText: { color: "#fff", fontWeight: "800", fontSize: 13, textAlign: "center" },
  section: { padding: 16 },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: COLORS.text, marginBottom: 12 },
  assignedCard: { backgroundColor: "#f0fdf4", borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: "#bbf7d0" },
  assignedHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  assignedSubject: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  assignedTutor: { fontSize: 14, color: COLORS.textMuted },
  fee: { fontSize: 16, fontWeight: "800", color: COLORS.success, marginTop: 4 },
  dateText: { fontSize: 12, color: COLORS.textLight, marginTop: 4 },
  badge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: "800" },
  reqCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 10 },
  reqRow: { flexDirection: "row", alignItems: "center" },
  reqSubject: { fontSize: 15, fontWeight: "700", color: COLORS.text },
  reqMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  reqArea: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  emptyCard: { backgroundColor: COLORS.card, borderRadius: 20, padding: 32, alignItems: "center" },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 18, fontWeight: "800", color: COLORS.text },
  emptySubText: { fontSize: 13, color: COLORS.textMuted, textAlign: "center", marginTop: 6 },
});
