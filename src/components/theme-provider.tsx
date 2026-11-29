"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { App, ConfigProvider, theme } from "antd";

const MODE_KEY = "theme-mode";

export type ThemeMode = "light" | "dark";

const FONT_SANS =
  'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const FONT_MONO = 'var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace';

const SHARED = {
  borderRadius: 10,
  borderRadiusLG: 16,
  fontFamily: FONT_SANS,
  fontFamilyCode: FONT_MONO,
  controlHeight: 38,
};

const LIGHT_TOKENS = {
  ...SHARED,
  colorPrimary: "#6d4aff",
  colorLink: "#6d4aff",
  colorInfo: "#6d4aff",
  colorText: "#1a1530",
  colorTextSecondary: "#5f5a78",
  colorBgLayout: "#f6f4ff",
  colorBgContainer: "#ffffff",
  colorBorderSecondary: "#e7e3fb",
  boxShadowTertiary: "0 10px 30px -12px rgba(76, 52, 180, 0.18)",
};

const DARK_TOKENS = {
  ...SHARED,
  colorPrimary: "#9d86ff",
  colorLink: "#b3a3ff",
  colorInfo: "#9d86ff",
  colorBgBase: "#0e0b18",
  colorTextBase: "#ebe8f7",
  colorBgLayout: "#0e0b18",
  colorBgContainer: "#171327",
  colorBgElevated: "#1d182f",
  colorBorderSecondary: "#2b2542",
  boxShadowTertiary: "0 10px 30px -12px rgba(0, 0, 0, 0.6)",
};

const COMPONENTS = {
  Button: { fontWeight: 600 },
  Card: { headerFontSize: 15 },
};

const modeListeners = new Set<() => void>();

function modeSubscribe(callback: () => void) {
  modeListeners.add(callback);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (event: StorageEvent) => {
    if (event.key === MODE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  media.addEventListener("change", callback);
  return () => {
    modeListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
    media.removeEventListener("change", callback);
  };
}

function modeSnapshot(): ThemeMode {
  try {
    const value = window.localStorage.getItem(MODE_KEY);
    if (value === "dark" || value === "light") return value;
  } catch {}
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function modeServerSnapshot(): ThemeMode {
  return "light";
}

export function setThemeMode(mode: ThemeMode) {
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {}
  modeListeners.forEach((listener) => listener());
}

const ThemeModeContext = createContext<ThemeMode>("light");

export function useThemeMode() {
  const mode = useContext(ThemeModeContext);
  return { mode, isDark: mode === "dark", setMode: setThemeMode };
}

function Background({ children }: { children: ReactNode }) {
  const { token } = theme.useToken();
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: token.colorBgLayout, color: token.colorText }}>
      {children}
    </div>
  );
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore(modeSubscribe, modeSnapshot, modeServerSnapshot);
  const dark = mode === "dark";

  return (
    <ConfigProvider
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: dark ? DARK_TOKENS : LIGHT_TOKENS,
        components: COMPONENTS,
      }}
    >
      <App>
        <ThemeModeContext.Provider value={mode}>
          <Background>{children}</Background>
        </ThemeModeContext.Provider>
      </App>
    </ConfigProvider>
  );
}
