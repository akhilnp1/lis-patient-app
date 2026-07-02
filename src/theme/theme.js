// src/theme/theme.js
export const colors = {
  primary: "#0F6E5A",
  primaryDark: "#0A4F41",
  background: "#F5F8F7",
  card: "#FFFFFF",
  text: "#1B2B26",
  textMuted: "#5C6F69",
  border: "#DCE6E2",
  danger: "#C0392B",
  flagHigh: "#C0392B",
  flagLow: "#B8860B",
  flagCritical: "#8E0000",
  flagNormal: "#2E7D32",
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export function flagColor(flag) {
  switch (flag) {
    case "H": return colors.flagHigh;
    case "L": return colors.flagLow;
    case "CR": return colors.flagCritical;
    default: return colors.flagNormal;
  }
}
