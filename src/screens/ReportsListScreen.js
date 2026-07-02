import React, { useCallback, useState } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl, Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { portalApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { colors, spacing } from "../theme/theme";

export default function ReportsListScreen({ navigation }) {
  const { patient, logout } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await portalApi.getReports();
      setReports(data);
    } catch (err) {
      Alert.alert("Couldn't load reports", err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function onRefresh() {
    setRefreshing(true);
    load();
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {patient?.name}</Text>
          <Text style={styles.mrn}>MRN: {patient?.mrn}</Text>
        </View>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Log out</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: spacing.xl }} color={colors.primary} />
      ) : reports.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No completed reports yet.</Text>
          <Text style={styles.emptySubtext}>Pull down to refresh once your results are ready.</Text>
        </View>
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: spacing.md }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate("ReportDetail", { orderId: item.id, orderNo: item.order_no })}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.order_no}</Text>
                <Text style={styles.cardSubtitle}>
                  {new Date(item.ordered_at).toLocaleDateString()} · {item.test_count} test{item.test_count === 1 ? "" : "s"}
                </Text>
              </View>
              <View style={styles.statusPill}>
                <Text style={styles.statusPillText}>{item.status_label}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.card,
  },
  greeting: { fontSize: 18, fontWeight: "700", color: colors.text },
  mrn: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  logout: { fontSize: 14, color: colors.danger, fontWeight: "600" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.xl },
  emptyText: { fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: spacing.xs },
  emptySubtext: { fontSize: 13, color: colors.textMuted, textAlign: "center" },
  card: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: colors.card, borderRadius: 12, padding: spacing.md,
    marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  cardSubtitle: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  statusPill: { backgroundColor: "#E4F3EC", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusPillText: { fontSize: 12, fontWeight: "600", color: colors.primaryDark },
});
