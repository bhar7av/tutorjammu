import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { useAuth } from "../context/AuthContext";
import { saveUserProfile, signOut } from "../lib/firebase";
import { COLORS, SHADOWS } from "../constants/theme";

export default function ProfileScreen() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({ name: profile?.name || "", phone: profile?.phone || "", whatsapp: profile?.whatsapp || "", area: profile?.area || "", grade: profile?.grade || "", subjectsOfInterest: profile?.subjectsOfInterest || "" });
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveUserProfile(user.uid, form);
      await refreshProfile();
      Alert.alert("✅ Saved!", "Your profile has been updated.");
    } catch (e) { Alert.alert("Error", e.message); }
    setSaving(false);
  };

  const isStudent = profile?.role === "student";

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={s.bg} contentContainerStyle={s.container}>
        {/* Avatar */}
        <View style={s.avatarWrap}>
          <View style={s.avatar}><Text style={s.avatarText}>{profile?.name?.[0]?.toUpperCase() || "?"}</Text></View>
          <Text style={s.name}>{profile?.name || "User"}</Text>
          <View style={[s.roleBadge, { backgroundColor: isStudent ? COLORS.primaryLight : "#fff7ed" }]}>
            <Text style={[s.roleText, { color: isStudent ? COLORS.primary : COLORS.orange }]}>{isStudent ? "🎓 Student" : "👨‍🏫 Tutor"}</Text>
          </View>
          <Text style={s.email}>{user?.email}</Text>
        </View>

        <View style={[s.card, SHADOWS.sm]}>
          <Text style={s.sectionTitle}>Personal Info</Text>
          {[["Full Name", "name", false], ["Phone", "phone", true], ["WhatsApp", "whatsapp", true], ["Area / Locality", "area", false]].map(([label, key, isPhone]) => (
            <View key={key}>
              <Text style={s.label}>{label}</Text>
              <TextInput style={s.input} value={form[key]} onChangeText={set(key)} placeholder={label} placeholderTextColor={COLORS.textLight} keyboardType={isPhone ? "phone-pad" : "default"} />
            </View>
          ))}

          {isStudent && (
            <>
              <Text style={s.label}>Class / Grade</Text>
              <TextInput style={s.input} value={form.grade} onChangeText={set("grade")} placeholder="e.g. Class 10" placeholderTextColor={COLORS.textLight} />
              <Text style={s.label}>Subjects of Interest</Text>
              <TextInput style={s.input} value={form.subjectsOfInterest} onChangeText={set("subjectsOfInterest")} placeholder="e.g. Maths, Science" placeholderTextColor={COLORS.textLight} />
            </>
          )}

          <TouchableOpacity style={s.btn} onPress={handleSave} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Save Changes</Text>}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={s.signoutBtn} onPress={() => Alert.alert("Sign Out", "Are you sure?", [{ text: "Cancel" }, { text: "Sign Out", style: "destructive", onPress: signOut }])}>
          <Text style={s.signoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 20, paddingBottom: 40 },
  avatarWrap: { alignItems: "center", marginBottom: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primary, justifyContent: "center", alignItems: "center", marginBottom: 12 },
  avatarText: { fontSize: 34, fontWeight: "900", color: "#fff" },
  name: { fontSize: 22, fontWeight: "900", color: COLORS.text },
  roleBadge: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 4, marginTop: 6 },
  roleText: { fontSize: 13, fontWeight: "800" },
  email: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  card: { backgroundColor: COLORS.card, borderRadius: 20, padding: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text, marginBottom: 16 },
  label: { fontSize: 11, fontWeight: "700", color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6, marginTop: 12 },
  input: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, color: COLORS.text },
  btn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 20 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  signoutBtn: { marginTop: 20, borderWidth: 1.5, borderColor: COLORS.danger, borderRadius: 14, paddingVertical: 14, alignItems: "center" },
  signoutText: { color: COLORS.danger, fontSize: 15, fontWeight: "800" },
});
