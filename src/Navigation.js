import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";

import { useAuth } from "./context/AuthContext";
import { colors } from "./theme/theme";

import MrnLoginScreen from "./screens/MrnLoginScreen";
import OtpVerifyScreen from "./screens/OtpVerifyScreen";
import ReportsListScreen from "./screens/ReportsListScreen";
import ReportDetailScreen from "./screens/ReportDetailScreen";

const Stack = createNativeStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: colors.card },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: "700" },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.background },
};

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="MrnLogin" component={MrnLoginScreen} options={{ title: "Log In" }} />
      <Stack.Screen name="OtpVerify" component={OtpVerifyScreen} options={{ title: "Verify Code" }} />
    </Stack.Navigator>
  );
}

function ReportsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="ReportsList" component={ReportsListScreen} options={{ title: "My Reports" }} />
      <Stack.Screen
        name="ReportDetail"
        component={ReportDetailScreen}
        options={({ route }) => ({ title: route.params?.orderNo || "Report" })}
      />
    </Stack.Navigator>
  );
}

export default function Navigation() {
  const { patient, isReady } = useAuth();

  if (!isReady) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {patient ? <ReportsStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
