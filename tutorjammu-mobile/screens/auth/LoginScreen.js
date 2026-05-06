import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, Image,
} from "react-native";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import { GoogleAuthProvider, signInWithCredential } from "@firebase/auth";
import { loginWithEmail, auth, db, ADMIN_EMAILS } from "../../lib/firebase";
import { setDoc, doc, getDoc, serverTimestamp } from "@firebase/firestore";
import { COLORS, SHADOWS } from "../../constants/theme";

// ⚠️  PASTE YOUR WEB CLIENT ID FROM:
// Firebase Console → Authentication → Sign-in method → Google → Web SDK configuration
const WEB_CLIENT_ID = "829108172254-REPLACE_WITH_YOUR_WEB_CLIENT_ID.apps.googleusercontent.com";

GoogleSignin.configure({ webClientId: WEB_CLIENT_ID, offlineAccess: true });

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert("Error", "Fill all fields.");
    setLoading(true);
    try {
      await loginWithEmail(email.trim(), password);
    } catch (e) {
      Alert.alert("Login Failed", e.message);
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const { idToken } = await GoogleSignin.getTokens();
      const credential = GoogleAuthProvider.credential(idToken);
      const result = await signInWithCredential(auth, credential);
      const user = result.user;

      // Ensure user doc exists in Firestore
      const userRef = doc(db, "users", user.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(userRef, {
          name: user.displayName || "",
          email: user.email,
          role: ADMIN_EMAILS.includes(user.email) ? "admin" : "student",
          createdAt: serverTimestamp(),
        });
      }
    } catch (e) {
      if (e.code === statusCodes.SIGN_IN_CANCELLED) {
        // user cancelled
      } else if (e.code === statusCodes.IN_PROGRESS) {
        // already signing in
      } else if (e.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert("Error", "Google Play Services not available.");
      } else if (e.message?.includes("REPLACE_WITH_YOUR_WEB_CLIENT_ID")) {
        Alert.alert("Setup Required", "Admin needs to configure Google Sign-In. Please use email/password login.");
      } else {
        Alert.alert("Google Sign-In Failed", e.message);
      }
    }
    setGoogleLoading(false);
  };

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">

        {/* Logo */}
        <View style={s.logoWrap}>
          <View style={s.logoCircle}>
            <Text style={s.logoEmoji}>🎓</Text>
          </View>
          <Text style={s.logoTitle}>TutorNest <Text style={s.logoJK}>JK</Text></Text>
          <Text style={s.logoSub}>Quality tutoring in Jammu & Kashmir</Text>
        </View>

        <View style={[s.card, SHADOWS.md]}>
          <Text style={s.title}>Welcome Back 👋</Text>
          <Text style={s.sub}>Sign in to continue learning</Text>

          {/* Google Sign-In */}
          <TouchableOpacity style={s.googleBtn} onPress={handleGoogleLogin} disabled={googleLoading}>
            {googleLoading
              ? <ActivityIndicator color="#4285F4" />
              : <>
                  <Text style={s.googleIcon}>G</Text>
                  <Text style={s.googleText}>Continue with Google</Text>
                </>
            }
          </TouchableOpacity>

          {/* Divider */}
          <View style={s.divider}>
            <View style={s.divLine} />
            <Text style={s.divText}>or</Text>
            <View style={s.divLine} />
          </View>

          <Text style={s.label}>Email</Text>
          <TextInput
            style={s.input}
            value={email}
            onChangeText={setEmail}
            placeholder="your@email.com"
            placeholderTextColor={COLORS.textLight}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={s.label}>Password</Text>
          <TextInput
            style={s.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={COLORS.textLight}
            secureTextEntry
          />

          <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Sign In</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Signup")} style={s.link}>
            <Text style={s.linkText}>Don't have an account? <Text style={s.linkBold}>Sign Up</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: "#0f0a2e" },
  container: { flexGrow: 1, justifyContent: "center", padding: 24 },
  logoWrap: { alignItems: "center", marginBottom: 32 },
  logoCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: "#f5c518", justifyContent: "center", alignItems: "center", marginBottom: 14, shadowColor: "#f5c518", shadowOpacity: 0.5, shadowRadius: 20, elevation: 12 },
  logoEmoji: { fontSize: 46 },
  logoTitle: { fontSize: 34, fontWeight: "900", color: "#fff", letterSpacing: -0.5 },
  logoJK: { color: "#f5c518" },
  logoSub: { fontSize: 13, color: "rgba(255,255,255,0.55)", marginTop: 4 },
  card: { backgroundColor: "#fff", borderRadius: 28, padding: 24 },
  title: { fontSize: 22, fontWeight: "900", color: COLORS.text, marginBottom: 2 },
  sub: { fontSize: 14, color: COLORS.textMuted, marginBottom: 20 },
  googleBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "#ddd", borderRadius: 14, paddingVertical: 14, gap: 10, marginBottom: 4 },
  googleIcon: { fontSize: 18, fontWeight: "900", color: "#4285F4" },
  googleText: { fontSize: 15, fontWeight: "700", color: COLORS.text },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 16 },
  divLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  divText: { marginHorizontal: 12, color: COLORS.textMuted, fontSize: 13 },
  label: { fontSize: 11, fontWeight: "700", color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 },
  input: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: COLORS.text, marginBottom: 16 },
  btn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 4 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "900" },
  link: { marginTop: 20, alignItems: "center" },
  linkText: { color: COLORS.textMuted, fontSize: 14 },
  linkBold: { color: COLORS.primary, fontWeight: "700" },
});
