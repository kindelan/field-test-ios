import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { supabase } from "../services/supabase";
import { DBService, UserSession } from "../services/dbService";
import { globalStyles, Colors } from "../theme/styles";

interface DashboardScreenProps {
  session: UserSession;
  onNavigateToForm: () => void;
  onLogout: () => void;
}

export default function DashboardScreen({
  session,
  onNavigateToForm,
  onLogout,
}: DashboardScreenProps) {
  const [recentRides, setRecentRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecentRides = async () => {
    setLoading(true);
    try {
      const rides = await DBService.getRecentRidesByEmail(session.email);
      setRecentRides(rides);
    } catch (err) {
      console.error("Error loading recent rides:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentRides();
  }, [session.email]);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      onLogout();
    } catch (err) {
      console.error("Error signing out:", err);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return Colors.accentRed;
      case "viewer":
        return Colors.accentCyan;
      default:
        return Colors.accentGreen;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bgMain }}>
      <View style={globalStyles.container}>
        {/* Header */}
        <View style={localStyles.header}>
          <View>
            <Text style={localStyles.welcomeText}>Hello,</Text>
            <Text style={localStyles.emailText}>{session.email}</Text>
          </View>
          <View
            style={[
              localStyles.badge,
              { borderColor: getRoleBadgeColor(session.role), backgroundColor: "rgba(0,0,0,0.2)" },
            ]}
          >
            <Text style={[localStyles.badgeText, { color: getRoleBadgeColor(session.role) }]}>
              {session.role.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={[globalStyles.button, globalStyles.buttonPrimary, { marginBottom: 25 }]}
          onPress={onNavigateToForm}
        >
          <Text style={globalStyles.buttonText}>✍️ Report New Test Ride</Text>
        </TouchableOpacity>

        {/* Title for Recent Rides */}
        <View style={[globalStyles.row, { marginBottom: 10 }]}>
          <Text style={globalStyles.label}>Your Recent Submissions</Text>
          <TouchableOpacity onPress={fetchRecentRides}>
            <Text style={{ color: Colors.primary, fontSize: 13, fontWeight: "600" }}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {/* List of Recent Rides */}
        {loading ? (
          <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
        ) : recentRides.length === 0 ? (
          <View style={[globalStyles.card, { alignItems: "center", paddingVertical: 40 }]}>
            <Text style={{ color: Colors.textSecondary, fontSize: 14 }}>
              No recent ride logs found.
            </Text>
          </View>
        ) : (
          <FlatList
            data={recentRides}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={[globalStyles.card, { padding: 16, marginBottom: 12 }]}>
                <View style={globalStyles.row}>
                  <Text style={localStyles.bikeCodeText}>{item.bike_code}</Text>
                  <Text style={localStyles.dateText}>{item.ride_date_txt}</Text>
                </View>
                <View style={[globalStyles.row, { marginBottom: 0, marginTop: 8 }]}>
                  <Text style={localStyles.detailText}>Distance: {item.distance_km} km</Text>
                  {item.elevation_m !== null && (
                    <Text style={localStyles.detailText}>Elevation: {item.elevation_m} m</Text>
                  )}
                </View>
              </View>
            )}
          />
        )}

        {/* Log Out Button */}
        <TouchableOpacity
          style={[globalStyles.button, globalStyles.buttonSecondary, { marginTop: "auto" }]}
          onPress={handleLogout}
        >
          <Text style={[globalStyles.buttonText, globalStyles.buttonTextSecondary]}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderColor,
    paddingBottom: 16,
  },
  welcomeText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  emailText: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
  },
  badge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  bikeCodeText: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  dateText: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  detailText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
});
