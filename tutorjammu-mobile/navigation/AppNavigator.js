import React from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useAuth } from "../context/AuthContext";
import { COLORS } from "../constants/theme";

import LoginScreen from "../screens/auth/LoginScreen";
import SignupScreen from "../screens/auth/SignupScreen";
import StudentDashboard from "../screens/student/StudentDashboard";
import PostRequirementScreen from "../screens/student/PostRequirementScreen";
import DemoRequestScreen from "../screens/student/DemoRequestScreen";
import TutorDashboard from "../screens/tutor/TutorDashboard";
import AdminDashboard from "../screens/admin/AdminDashboard";
import ProfileScreen from "../screens/ProfileScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const headerPrimary = { headerStyle: { backgroundColor: COLORS.primary }, headerTintColor: "#fff", headerTitleStyle: { fontWeight: "800" } };
const headerOrange = { headerStyle: { backgroundColor: COLORS.orange }, headerTintColor: "#fff", headerTitleStyle: { fontWeight: "800" } };
const headerDark = { headerStyle: { backgroundColor: COLORS.text }, headerTintColor: "#fff", headerTitleStyle: { fontWeight: "800" } };

// ── Auth Stack ──────────────────────────────────────────
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}

// ── Student Home Stack (nested) ──────────────────────────
function StudentHomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="StudentDashboard" component={StudentDashboard} options={{ headerShown: false }} />
      <Stack.Screen name="PostRequirement" component={PostRequirementScreen} options={{ title: "Post Requirement", ...headerPrimary }} />
      <Stack.Screen name="DemoRequest" component={DemoRequestScreen} options={{ title: "Request Demo", ...{ headerStyle: { backgroundColor: COLORS.purple }, headerTintColor: "#fff", headerTitleStyle: { fontWeight: "800" } } }} />
    </Stack.Navigator>
  );
}

// ── Student Tabs ──────────────────────────────────────────
function StudentTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: { backgroundColor: "#fff", borderTopColor: COLORS.border, height: 60, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>
            {route.name === "HomeTab" ? "🏠" : "👤"}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="HomeTab" component={StudentHomeStack} options={{ title: "Home" }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: "Profile", headerShown: true, ...headerPrimary }} />
    </Tab.Navigator>
  );
}

// ── Tutor Tabs ──────────────────────────────────────────
function TutorTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.orange,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: { backgroundColor: "#fff", borderTopColor: COLORS.border, height: 60, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>
            {route.name === "HomeTab" ? "🏠" : "👤"}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="HomeTab" component={TutorDashboard} options={{ title: "Dashboard" }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: "Profile", headerShown: true, ...headerOrange }} />
    </Tab.Navigator>
  );
}

// ── Admin Tabs ──────────────────────────────────────────
function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.text,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: { backgroundColor: "#fff", borderTopColor: COLORS.border, height: 60, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>
            {route.name === "HomeTab" ? "⚡" : "👤"}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="HomeTab" component={AdminDashboard} options={{ title: "Admin" }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: "Profile", headerShown: true, ...headerDark }} />
    </Tab.Navigator>
  );
}

// ── Root Navigator ──────────────────────────────────────
export default function AppNavigator() {
  const { user, profile, loading, isBlocked, isAdmin } = useAuth();

  if (loading) {
    return (
      <View style={s.splash}>
        <Text style={s.splashEmoji}>🎓</Text>
        <Text style={s.splashTitle}>TutorNest</Text>
        <ActivityIndicator color={COLORS.primary} size="large" style={{ marginTop: 24 }} />
      </View>
    );
  }

  if (isBlocked) {
    return (
      <View style={s.blocked}>
        <Text style={{ fontSize: 60 }}>🚫</Text>
        <Text style={s.blockedTitle}>Account Blocked</Text>
        <Text style={s.blockedSub}>
          Your account has been blocked by the administrator.{"\n"}
          Contact TutorNest support for help.
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user
        ? <AuthStack />
        : isAdmin
          ? <AdminTabs />
          : profile?.role === "tutor"
            ? <TutorTabs />
            : <StudentTabs />
      }
    </NavigationContainer>
  );
}

const s = StyleSheet.create({
  splash: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.bg },
  splashEmoji: { fontSize: 72, marginBottom: 8 },
  splashTitle: { fontSize: 30, fontWeight: "900", color: COLORS.primary },
  blocked: { flex: 1, justifyContent: "center", alignItems: "center", padding: 40, backgroundColor: "#fff5f5" },
  blockedTitle: { fontSize: 26, fontWeight: "900", color: COLORS.danger, marginTop: 16 },
  blockedSub: { fontSize: 14, color: COLORS.textMuted, textAlign: "center", marginTop: 12, lineHeight: 22 },
});
