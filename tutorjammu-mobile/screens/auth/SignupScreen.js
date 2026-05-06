import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from "react-native";
import { registerWithEmail } from "../../lib/firebase";
import { COLORS, SHADOWS } from "../../constants/theme";

export default function SignupScreen({ navigation }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [loading, setLoading] = useState(false);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSignup = async () => {
    if (!form.name || !form.email || !form.password)
      return Alert.alert("Error", "Fill all fields.");
    if (form.password.length < 6)
      return Alert.alert("Error", "Password must be at least 6 characters.");
    setLoading(true);
    try {
      await registerWithEmail(form.email.trim(), form.password, form.name.trim(), form.role);
    } catch (e) {
      Alert.alert("Signup Failed", e.message);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.logo}>
          <View style={s.logoCircle}><Text style={s.logoEmoji}>🎓</Text></View>
          <Text style={s.logoTitle}>TutorNest <Text style={s.logoJK}>JK</Text></Text>
          <Text style={s.logoSub}>Quality tutoring in J&K</Text>
        </View>

        <View style={[s.card, SHADOWS.md]}>
          <Text style={s.title}>Create Account</Text>

          <Text style={s.label}>Full Name</Text>
          <TextInput style={s.input} value={form.name} onChangeText={set("name")} placeholder="Your name" placeholderTextColor={COLORS.textLight} />

          <Text style={s.label}>Email</Text>
          <TextInput style={s.input} value={form.email} onChangeText={set("email")} placeholder="your@email.com" placeholderTextColor={COLORS.textLight} autoCapitalize="none" keyboardType="email-address" />

          <Text style={s.label}>Password</Text>
          <TextInput style={s.input} value={form.password} onChangeText={set("password")} placeholder="Min 6 characters" placeholderTextColor={COLORS.textLight} secureTextEntry />

          <Text style={s.label}>I am a</Text>
          <View style={s.roleRow}>
            {["student", "tutor"].map((r) => (
              <TouchableOpacity
                key={r}
                style={[s.roleBtn, form.role === r && s.roleBtnActive]}
                onPress={() => set("role")(r)}
              >
                <Text style={[s.roleBtnText, form.role === r && s.roleBtnTextActive]}>
                  {r === "student" ? "🎓 Student" : "👨‍🏫 Tutor"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={s.btn} onPress={handleSignup} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Create Account</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Login")} style={s.link}>
            <Text style={s.linkText}>Already have an account? <Text style={s.linkBold}>Sign In</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#0f0a2e" },
  container: { flexGrow: 1, justifyContent: "center", padding: 24 },
  logo: { alignItems: "center", marginBottom: 28 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#f5c518", justifyContent: "center", alignItems: "center", marginBottom: 12, elevation: 10 },
  logoEmoji: { fontSize: 40 },
  logoTitle: { fontSize: 30, fontWeight: "900", color: "#fff" },
  logoJK: { color: "#f5c518" },
  logoSub: { fontSize: 12, color: "rgba(255,255,255,0.5)", marginTop: 4 },
  card: { backgroundColor: "#fff", borderRadius: 28, padding: 24 },
  title: { fontSize: 22, fontWeight: "800", color: COLORS.text, marginBottom: 20 },
  label: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: COLORS.text, marginBottom: 16 },
  roleRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  roleBtn: { flex: 1, borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  roleBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  roleBtnText: { fontSize: 14, fontWeight: "700", color: COLORS.textMuted },
  roleBtnTextActive: { color: COLORS.primary },
  btn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: "center" },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  link: { marginTop: 20, alignItems: "center" },
  linkText: { color: COLORS.textMuted, fontSize: 14 },
  linkBold: { color: COLORS.primary, fontWeight: "700" },
});
