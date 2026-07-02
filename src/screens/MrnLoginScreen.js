import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from "react-native";
import { portalApi } from "../api/client";
import { colors, spacing } from "../theme/theme";

export default function MrnLoginScreen({ navigation }) {
  const [mrn, setMrn] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleContinue() {
    const trimmed = mrn.trim();
    if (!trimmed) {
      Alert.alert("MRN required", "Please enter your Medical Record Number.");
      return;
    }
    setLoading(true);
    try {
      const result = await portalApi.requestOtp(trimmed);
      navigation.navigate("OtpVerify", { mrn: trimmed, sentTo: result.sent_to });
    } catch (err) {
      Alert.alert("Couldn't send code", err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Lab Report Access</Text>
        <Text style={styles.subtitle}>
          Enter your Medical Record Number (MRN) to receive a one-time access code.
        </Text>

        <Text style={styles.label}>MRN</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. PAT-12345678"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="characters"
          autoCorrect={false}
          value={mrn}
          onChangeText={setMrn}
          editable={!loading}
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Send Access Code</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.hint}>
          Your MRN was provided at the lab or on your visit paperwork. The access
          code is sent to the email or phone on file with your record.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, justifyContent: "center", paddingHorizontal: spacing.lg },
  title: { fontSize: 26, fontWeight: "700", color: colors.text, marginBottom: spacing.sm },
  subtitle: { fontSize: 15, color: colors.textMuted, marginBottom: spacing.xl, lineHeight: 21 },
  label: { fontSize: 13, fontWeight: "600", color: colors.textMuted, marginBottom: spacing.xs },
  input: {
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card,
    borderRadius: 12, paddingHorizontal: spacing.md, paddingVertical: 14,
    fontSize: 17, color: colors.text, marginBottom: spacing.lg,
  },
  button: {
    backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 16,
    alignItems: "center", justifyContent: "center",
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  hint: { fontSize: 12, color: colors.textMuted, marginTop: spacing.lg, lineHeight: 18 },
});
