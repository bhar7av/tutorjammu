import "react-native-gesture-handler";
import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "./context/AuthContext";
import AppNavigator from "./navigation/AppNavigator";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <ScrollView style={s.errBg} contentContainerStyle={s.errContainer}>
          <Text style={s.errTitle}>🔴 Crash Report</Text>
          <Text style={s.errMsg}>{this.state.error?.toString()}</Text>
          <Text style={s.errStack}>{this.state.error?.stack}</Text>
        </ScrollView>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <AuthProvider>
            <AppNavigator />
            <StatusBar style="auto" />
          </AuthProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

const s = StyleSheet.create({
  errBg: { flex: 1, backgroundColor: "#1a0000" },
  errContainer: { padding: 20, paddingTop: 60 },
  errTitle: { color: "#ff4444", fontSize: 22, fontWeight: "900", marginBottom: 16 },
  errMsg: { color: "#ff8888", fontSize: 14, marginBottom: 12, fontFamily: "monospace" },
  errStack: { color: "#ff6666", fontSize: 11, fontFamily: "monospace", lineHeight: 18 },
});
