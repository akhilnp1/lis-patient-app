// src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { setAuthToken } from "../api/client";

const TOKEN_KEY = "lis_patient_token";
const PATIENT_KEY = "lis_patient_info";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [patient, setPatient] = useState(null);
  const [isReady, setIsReady] = useState(false);

  // On app start, try to restore a previously saved session.
  useEffect(() => {
    (async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        const patientJson = await SecureStore.getItemAsync(PATIENT_KEY);
        if (token && patientJson) {
          setAuthToken(token);
          setPatient(JSON.parse(patientJson));
        }
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  async function login(token, patientInfo) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(PATIENT_KEY, JSON.stringify(patientInfo));
    setAuthToken(token);
    setPatient(patientInfo);
  }

  async function logout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(PATIENT_KEY);
    setAuthToken(null);
    setPatient(null);
  }

  return (
    <AuthContext.Provider value={{ patient, isReady, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
