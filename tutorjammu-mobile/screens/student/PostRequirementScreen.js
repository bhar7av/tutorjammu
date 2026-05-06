import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { createRequirement } from "../../lib/firebase";
import { COLORS, SHADOWS } from "../../constants/theme";

const SUBJECTS = ["Mathematics", "Science", "English", "Hindi", "Physics", "Chemistry", "Biology", "Computer", "Social Science", "Sanskrit"];
const GRADES = ["Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"];

export default function PostRequirementScreen({ navigation }) {
  const { user, profile } = useAuth();
  const [form, setForm] = useState({ subject: "", grade: "", area: "", phone: profile?.phone || "", budget: "", notes: "" });
  const [loading, setLoading] = useState(false);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.subject || !form.grade || !form.area || !form.phone)
      return Alert.alert("Error", "Fill all required fields.");
    setLoading(true);
    try {
      await createRequirement({
        ...form,
        userId: user.uid,
        name: profile?.name || "",
        email: profile?.email || user.email,
        budget: form.budget ? parseInt(form.budget) : null,
      });
      Alert.alert("✅ Posted!", "Your requirement has been posted. We'll connect you with a tutor soon.", [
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
        <Text style={s.title}>📋 Post a Requirement</Text>
        <Text style={s.sub}>Tell us what you're looking for and we'll find the right tutor.</Text>

        <Text style={s.label}>Subject *</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipRow}>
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

        <Text style={s.label}>Class / Grade *</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipRow}>
          {GRADES.map((g) => (
            <TouchableOpacity
              key={g}
              style={[s.chip, form.grade === g && s.chipActive]}
              onPress={() => set("grade")(g)}
            >
              <Text style={[s.chipText, form.grade === g && s.chipTextActive]}>{g}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={s.label}>Your Area / Locality *</Text>
        <TextInput style={s.input} value={form.area} onChangeText={set("area")} placeholder="e.g. Gandhi Nagar, Jammu" placeholderTextColor={COLORS.textLight} />

        <Text style={s.label}>Phone Number *</Text>
        <TextInput style={s.input} value={form.phone} onChangeText={set("phone")} placeholder="10-digit mobile number" placeholderTextColor={COLORS.textLight} keyboardType="phone-pad" />

        <Text style={s.label}>Monthly Budget (₹)</Text>
        <TextInput style={s.input} value={form.budget} onChangeText={set("budget")} placeholder="e.g. 2000" placeholderTextColor={COLORS.textLight} keyboardType="numeric" />

        <Text style={s.label}>Additional Notes</Text>
        <TextInput style={[s.input, s.textarea]} value={form.notes} onChangeText={set("notes")} placeholder="Any special requirements..." placeholderTextColor={COLORS.textLight} multiline numberOfLines={3} />

        <TouchableOpacity style={s.btn} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Post Requirement</Text>}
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
  chipRow: { flexDirection: "row", marginBottom: 12 },
  chip: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, backgroundColor: COLORS.card },
  chipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  chipText: { fontSize: 13, color: COLORS.textMuted, fontWeight: "600" },
  chipTextActive: { color: COLORS.primary, fontWeight: "700" },
  input: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: COLORS.text, backgroundColor: COLORS.card, marginBottom: 4 },
  textarea: { height: 80, textAlignVertical: "top" },
  btn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 24 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
