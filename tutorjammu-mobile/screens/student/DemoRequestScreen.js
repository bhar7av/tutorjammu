import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { createDemoRequest } from "../../lib/firebase";
import { COLORS } from "../../constants/theme";

const SUBJECTS = ["Mathematics", "Science", "English", "Hindi", "Physics", "Chemistry", "Biology", "Computer"];

export default function DemoRequestScreen({ navigation }) {
  const { user, profile } = useAuth();
  const [form, setForm] = useState({ subject: "", grade: "", area: profile?.area || "", phone: profile?.phone || "", preferredDate: "", notes: "" });
  const [loading, setLoading] = useState(false);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.subject || !form.area || !form.phone)
      return Alert.alert("Error", "Please fill all required fields.");
    setLoading(true);
    try {
      await createDemoRequest({
        ...form,
        userId: user.uid,
        studentName: profile?.name || "",
        studentEmail: profile?.email || user.email,
      });
      Alert.alert("✅ Request Sent!", "Your demo request has been submitted. We'll assign a tutor shortly.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert("Error", e.message);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView style={s.bg} contentContainerStyle={s.container}>
        <Text style={s.title}>🎯 Request a Demo Class</Text>
        <Text style={s.sub}>Try a free demo class before committing to a tutor.</Text>

        <Text style={s.label}>Subject *</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {SUBJECTS.map((sub) => (
            <TouchableOpacity
              key={sub}
              style={[s.chip, form.subject === sub && s.chipActive]}
              onPress={() => set("subject")(sub)}
            >
              <Text style={[s.chipText, form.subject === sub && s.chipTextActive]}>{sub}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={s.label}>Class / Grade</Text>
        <TextInput style={s.input} value={form.grade} onChangeText={set("grade")} placeholder="e.g. Class 10" placeholderTextColor={COLORS.textLight} />

        <Text style={s.label}>Your Area *</Text>
        <TextInput style={s.input} value={form.area} onChangeText={set("area")} placeholder="e.g. Gandhi Nagar" placeholderTextColor={COLORS.textLight} />

        <Text style={s.label}>Phone Number *</Text>
        <TextInput style={s.input} value={form.phone} onChangeText={set("phone")} placeholder="10-digit number" placeholderTextColor={COLORS.textLight} keyboardType="phone-pad" />

        <Text style={s.label}>Preferred Date / Time</Text>
        <TextInput style={s.input} value={form.preferredDate} onChangeText={set("preferredDate")} placeholder="e.g. Saturday 4:00 PM" placeholderTextColor={COLORS.textLight} />

        <Text style={s.label}>Additional Notes</Text>
        <TextInput style={[s.input, { height: 80, textAlignVertical: "top" }]} value={form.notes} onChangeText={set("notes")} placeholder="Any requirements..." placeholderTextColor={COLORS.textLight} multiline />

        <TouchableOpacity style={s.btn} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Submit Demo Request</Text>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: "900", color: COLORS.text, marginBottom: 6 },
  sub: { fontSize: 14, color: COLORS.textMuted, marginBottom: 24, lineHeight: 20 },
  label: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8, marginTop: 8 },
  chip: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, backgroundColor: "#fff" },
  chipActive: { borderColor: COLORS.purple, backgroundColor: "#ede9ff" },
  chipText: { fontSize: 13, color: COLORS.textMuted, fontWeight: "600" },
  chipTextActive: { color: COLORS.purple, fontWeight: "700" },
  input: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: COLORS.text, backgroundColor: "#fff", marginBottom: 4 },
  btn: { backgroundColor: COLORS.purple, borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 24 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
