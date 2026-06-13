import React, { useState, useEffect } from "react";
import { View, ActivityIndicator, SafeAreaView, StyleSheet, StatusBar } from "react-native";
import { supabase } from "./src/services/supabase";
import { DBService, UserSession } from "./src/services/dbService";
import LoginScreen from "./src/screens/LoginScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import RiderReviewForm from "./src/screens/RiderReviewForm";
import { Colors } from "./src/theme/styles";

export default function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeScreen, setActiveScreen] = useState<"login" | "dashboard" | "form">("login");

  const checkSession = async () => {
    setLoading(true);
    try {
      const userProfile = await DBService.getUserSession();
      if (userProfile) {
        setSession(userProfile);
        setActiveScreen("dashboard");
      } else {
        setSession(null);
        setActiveScreen("login");
      }
    } catch (err) {
      console.error("Error loading user profile:", err);
      setSession(null);
      setActiveScreen("login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, authSession) => {
      if (authSession) {
        // Fetch custom role profile
        const userProfile = await DBService.getUserSession();
        setSession(userProfile);
        setActiveScreen("dashboard");
      } else {
        setSession(null);
        setActiveScreen("login");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <View style={localStyles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={localStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bgMain} />
      {activeScreen === "login" && (
        <LoginScreen onLoginSuccess={checkSession} />
      )}
      {activeScreen === "dashboard" && session && (
        <DashboardScreen
          session={session}
          onNavigateToForm={() => setActiveScreen("form")}
          onLogout={() => {
            setSession(null);
            setActiveScreen("login");
          }}
        />
      )}
      {activeScreen === "form" && session && (
        <RiderReviewForm
          session={session}
          onNavigateBack={() => setActiveScreen("dashboard")}
        />
      )}
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgMain,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.bgMain,
  },
});
