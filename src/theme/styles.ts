import { StyleSheet } from "react-native";

export const Colors = {
  bgMain: "#0b0f19",
  bgCard: "#151c2c",
  bgInput: "#1e293b",
  borderColor: "#222e45",
  textPrimary: "#f3f4f6",
  textSecondary: "#9ca3af",
  primary: "#6366f1",
  primaryGradientEnd: "#7c3aed",
  accentCyan: "#06b6d4",
  accentGreen: "#10b981",
  accentRed: "#ef4444",
  accentAmber: "#f59e0b",
};

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgMain,
    padding: 20,
  },
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: Colors.bgMain,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderColor,
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 20,
    textAlign: "center",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  required: {
    color: Colors.accentRed,
  },
  input: {
    backgroundColor: Colors.bgInput,
    borderColor: Colors.borderColor,
    borderWidth: 1,
    borderRadius: 8,
    color: Colors.textPrimary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 20,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  button: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  buttonPrimary: {
    backgroundColor: Colors.primary,
  },
  buttonSecondary: {
    backgroundColor: "transparent",
    borderColor: Colors.borderColor,
    borderWidth: 1,
  },
  buttonText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: "600",
  },
  buttonTextSecondary: {
    color: Colors.textSecondary,
  },
  alert: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  alertInfo: {
    backgroundColor: "rgba(6, 182, 212, 0.1)",
    borderColor: "rgba(6, 182, 212, 0.2)",
    borderWidth: 1,
  },
  alertSuccess: {
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    borderColor: "rgba(16, 185, 129, 0.2)",
    borderWidth: 1,
  },
  alertError: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderColor: "rgba(239, 68, 68, 0.2)",
    borderWidth: 1,
  },
  alertTextInfo: {
    color: Colors.accentCyan,
    fontSize: 14,
  },
  alertTextSuccess: {
    color: Colors.accentGreen,
    fontSize: 14,
  },
  alertTextError: {
    color: Colors.accentRed,
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  // Radio option cards (for Grid layout in forms)
  radioContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 8,
  },
  radioCard: {
    width: "48%",
    backgroundColor: Colors.bgInput,
    borderColor: Colors.borderColor,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  radioCardActive: {
    backgroundColor: "rgba(99, 102, 241, 0.15)",
    borderColor: Colors.primary,
  },
  radioCardText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
  },
  radioCardTextActive: {
    color: Colors.textPrimary,
  },
});
