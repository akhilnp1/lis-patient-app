import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert,
} from "react-native";
import { portalApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { colors, spacing } from "../theme/theme";

export default function OtpVerifyScreen({ route, navigation }) {
  const { mrn, sentTo } = route.params;
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const { login } = useAuth();

  async function handleVerify() {
    if (otp.trim().length !== 6) {
      Alert.alert("Enter code", "Please enter the 6-digit access code.");
      return;
    }
    setLoading(true);
    try {
      const result = await portalApi.verifyOtp(mrn, otp.trim());
      await login(result.token, result.patient);
      // No manual navigation needed -- the root navigator swaps to the
      // authenticated stack automatically once `patient` is set.
    } catch (err) {
      Alert.alert("Verification failed", err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResending(true);
    try {
      await portalApi.requestOtp(mrn);
      Alert.alert("Code sent", "A new access code has been sent.");
    } catch (err) {
      Alert.alert("Couldn't resend", err.message);
    } finally {
      setResending(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter Access Code</Text>
      <Text style={styles.subtitle}>
        {sentTo
          ? `We sent a 6-digit code to ${sentTo}`
          : "We sent a 6-digit code to the contact on file for this MRN."}
      </Text>

      <TextInput
        style={styles.otpInput}
        placeholder="••••••"
        placeholderTextColor={colors.textMuted}
        keyboardType="number-pad"
        maxLength={6}
        value={otp}
        onChangeText={setOtp}
        editable={!loading}
        autoFocus
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleVerify}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verify & View Reports</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={handleResend} disabled={resending} style={styles.resendLink}>
        <Text style={styles.resendText}>{resending ? "Resending..." : "Didn't get a code? Resend"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backLink}>
        <Text style={styles.backText}>Use a different MRN</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, justifyContent: "center", paddingHorizontal: spacing.lg },
  title: { fontSize: 26, fontWeight: "700", color: colors.text, marginBottom: spacing.sm },
  subtitle: { fontSize: 15, color: colors.textMuted, marginBottom: spacing.xl, lineHeight: 21 },
  otpInput: {
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card,
    borderRadius: 12, paddingVertical: 16, fontSize: 28, letterSpacing: 12,
    textAlign: "center", color: colors.text, marginBottom: spacing.lg,
  },
  button: {
    backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 16,
    alignItems: "center", justifyContent: "center",
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  resendLink: { marginTop: spacing.lg, alignItems: "center" },
  resendText: { color: colors.primary, fontSize: 14, fontWeight: "600" },
  backLink: { marginTop: spacing.md, alignItems: "center" },
  backText: { color: colors.textMuted, fontSize: 13 },
});
