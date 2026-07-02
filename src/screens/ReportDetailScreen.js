import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { portalApi } from "../api/client";
import { colors, spacing, flagColor } from "../theme/theme";

const FLAG_LABELS = { H: "High", L: "Low", CR: "Critical", N: "Normal" };

export default function ReportDetailScreen({ route }) {
  const { orderId } = route.params;
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await portalApi.getReportDetail(orderId);
        setReport(data);
      } catch (err) {
        Alert.alert("Couldn't load report", err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  if (loading) {
    return <ActivityIndicator style={{ flex: 1 }} color={colors.primary} />;
  }
  if (!report) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Report unavailable.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.md }}>
      <View style={styles.summaryCard}>
        <Text style={styles.orderNo}>{report.order_no}</Text>
        <Text style={styles.summaryRow}>Patient: {report.patient_name}</Text>
        <Text style={styles.summaryRow}>MRN: {report.mrn}</Text>
        <Text style={styles.summaryRow}>Date: {new Date(report.ordered_at).toLocaleString()}</Text>
        <Text style={styles.summaryRow}>Status: {report.status_label}</Text>
      </View>

      <Text style={styles.sectionTitle}>Results</Text>
      {report.results.map((res) => (
        <View key={res.assay_code} style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <Text style={styles.resultName}>{res.assay_name}</Text>
            {res.flag && res.flag !== "N" && (
              <View style={[styles.flagPill, { backgroundColor: flagColor(res.flag) }]}>
                <Text style={styles.flagPillText}>{FLAG_LABELS[res.flag] || res.flag}</Text>
              </View>
            )}
          </View>
          <View style={styles.resultBody}>
            <Text style={styles.resultValue}>
              {res.result_value} {res.unit || ""}
            </Text>
            {res.normal_range ? (
              <Text style={styles.resultRange}>Normal range: {res.normal_range}</Text>
            ) : null}
            {res.remarks ? <Text style={styles.resultRemarks}>{res.remarks}</Text> : null}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  errorText: { color: colors.textMuted },
  summaryCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: spacing.md,
    marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.border,
  },
  orderNo: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: spacing.xs },
  summaryRow: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: colors.text, marginBottom: spacing.sm },
  resultCard: {
    backgroundColor: colors.card, borderRadius: 12, padding: spacing.md,
    marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border,
  },
  resultHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  resultName: { fontSize: 15, fontWeight: "600", color: colors.text, flex: 1, marginRight: spacing.sm },
  flagPill: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  flagPillText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  resultBody: { marginTop: spacing.xs },
  resultValue: { fontSize: 20, fontWeight: "700", color: colors.text },
  resultRange: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  resultRemarks: { fontSize: 12, color: colors.textMuted, marginTop: 4, fontStyle: "italic" },
});
