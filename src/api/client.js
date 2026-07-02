// src/api/client.js
import axios from "axios";
import { API_BASE_URL } from "../config";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

let authToken = null;

/** Called once after a successful OTP verification, and again on app start
 *  after restoring a saved token from SecureStore. */
export function setAuthToken(token) {
  authToken = token;
  if (token) {
    client.defaults.headers.common["Authorization"] = `Patient ${token}`;
  } else {
    delete client.defaults.headers.common["Authorization"];
  }
}

/** Friendly error extraction -- the Django API returns {"detail": "..."} on errors. */
function extractError(err) {
  if (err.response?.data?.detail) return err.response.data.detail;
  if (err.message === "Network Error") {
    return "Can't reach the server. Check your internet connection or the API address in config.js.";
  }
  return "Something went wrong. Please try again.";
}

export const portalApi = {
  requestOtp: (mrn) =>
    client.post("/request-otp/", { mrn }).then((r) => r.data).catch((e) => {
      throw new Error(extractError(e));
    }),

  verifyOtp: (mrn, otp) =>
    client.post("/verify-otp/", { mrn, otp }).then((r) => r.data).catch((e) => {
      throw new Error(extractError(e));
    }),

  getReports: () =>
    client.get("/reports/").then((r) => r.data).catch((e) => {
      throw new Error(extractError(e));
    }),

  getReportDetail: (id) =>
    client.get(`/reports/${id}/`).then((r) => r.data).catch((e) => {
      throw new Error(extractError(e));
    }),
};
