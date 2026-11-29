"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { App, ConfigProvider, theme } from "antd";
import { THEME_COOKIE, type ThemeMode } from "@/lib/theme";

const MODE_KEY = THEME_COOKIE;

const FONT_SANS = 'var(--font-sans)';
const FONT_MONO = 'var(--font-mono)';

export interface Palette {
  canvas: string;
  surface: string;
  canvasSubtle: string;
  border: string;
  borderMuted: string;
  fg: string;
  fgMuted: string;
  accent: string;
  accentSubtle: string;
  success: string;
  attention: string;
  danger: string;
  done: string;
  neutralMuted: string;
  contribution: [string, string, string, string, string];
}

const VARS: Palette = {
  canvas: "var(--gh-canvas)",
  surface: "var(--gh-surface)",
  canvasSubtle: "var(--gh-canvas-subtle)",
  border: "var(--gh-border)",
  borderMuted: "var(--gh-border-muted)",
  fg: "var(--gh-fg)",
  fgMuted: "var(--gh-fg-muted)",
  accent: "var(--gh-accent)",
  accentSubtle: "var(--gh-accent-subtle)",
  success: "var(--gh-success)",
  attention: "var(--gh-attention)",
  danger: "var(--gh-danger)",
  done: "var(--gh-done)",
  neutralMuted: "var(--gh-neutral-muted)",
  contribution: ["var(--gh-contrib-0)", "var(--gh-contrib-1)", "var(--gh-contrib-2)", "var(--gh-contrib-3)", "var(--gh-contrib-4)"],
};

const LIGHT: Palette = {
  canvas: "#f4f5fa",
  surface: "#ffffff",
  canvasSubtle: "#eef0f7",
  border: "#e2e5ee",
  borderMuted: "#eceef4",
  fg: "#1b1e2b",
  fgMuted: "#5c6378",
  accent: "#6d4aff",
  accentSubtle: "#efeaff",
  success: "#0e9f6e",
  attention: "#d97706",
  danger: "#e11d48",
  done: "#7c3aed",
  neutralMuted: "#1b1e2b0f",
  contribution: ["#eef0f7", "#d9cffd", "#b39dfb", "#8b6cf8", "#6d4aff"],
};

const DARK: Palette = {
  canvas: "#0d0f15",
  surface: "#161922",
  canvasSubtle: "#1d212c",
  border: "#2a2f3d",
  borderMuted: "#222632",
  fg: "#eef0f7",
  fgMuted: "#9aa1b5",
  accent: "#9b84ff",
  accentSubtle: "#9b84ff21",
  success: "#34d399",
  attention: "#fbbf24",
  danger: "#fb7185",
  done: "#b69cff",
  neutralMuted: "#ffffff14",
  contribution: ["#1d212c", "#2e2557", "#45369a", "#6a55d6", "#9b84ff"],
};

function tokensFor(p: Palette, dark: boolean) {
  return {
    colorPrimary: p.accent,
    colorLink: p.accent,
    colorInfo: p.accent,
    colorSuccess: p.success,
    colorWarning: p.attention,
    colorError: p.danger,
    colorText: p.fg,
    colorTextSecondary: p.fgMuted,
    colorTextTertiary: p.fgMuted,
    colorBgBase: p.canvas,
    colorBgLayout: p.canvas,
    colorBgContainer: p.surface,
    colorBgElevated: p.surface,
    colorBorder: p.border,
    colorBorderSecondary: p.border,
    colorFillSecondary: p.canvasSubtle,
    colorFillTertiary: p.canvasSubtle,
    fontFamily: FONT_SANS,
    fontFamilyCode: FONT_MONO,
    fontSize: 14,
    borderRadius: 10,
    borderRadiusLG: 16,
    borderRadiusSM: 8,
    controlHeight: 36,
    boxShadow: dark ? "0 8px 24px rgba(0, 0, 0, 0.4)" : "0 8px 24px rgba(27, 30, 43, 0.1)",
    boxShadowSecondary: dark ? "0 8px 24px rgba(0, 0, 0, 0.4)" : "0 8px 24px rgba(27, 30, 43, 0.1)",
    boxShadowTertiary: "none",
  };
}

function componentsFor(p: Palette, dark: boolean) {
  return {
    Button: {
      primaryShadow: "none",
      defaultShadow: "none",
      dangerShadow: "none",
      defaultHoverBg: p.canvasSubtle,
      fontWeight: 500,
    },
    Card: {
      headerFontSize: 15,
      paddingLG: 20,
    },
    Input: { activeShadow: `0 0 0 3px ${dark ? "#9b84ff33" : "#6d4aff26"}` },
    Segmented: { itemSelectedBg: p.surface, trackBg: p.canvasSubtle },
    Tag: { defaultBg: p.accentSubtle, defaultColor: p.accent },
  };
}

const modeListeners = new Set<() => void>();

function readCookieMode(): ThemeMode | null {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${MODE_KEY}=(light|dark)`));
  return match ? (match[1] as ThemeMode) : null;
}

function modeSubscribe(callback: () => void) {
  modeListeners.add(callback);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", callback);
  return () => {
    modeListeners.delete(callback);
    media.removeEventListener("change", callback);
  };
}

function modeSnapshot(): ThemeMode {
  return readCookieMode() ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

export function setThemeMode(mode: ThemeMode) {
  document.cookie = `${MODE_KEY}=${mode}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.dataset.theme = mode;
  modeListeners.forEach((listener) => listener());
}

const ThemeModeContext = createContext<ThemeMode>("light");

export function useThemeMode() {
  const mode = useContext(ThemeModeContext);
  return { mode, isDark: mode === "dark", setMode: setThemeMode };
}

export function usePalette(): Palette {
  return VARS;
}


export function ThemeProvider({ initialMode, children }: { initialMode: ThemeMode; children: ReactNode }) {
  const mode = useSyncExternalStore(modeSubscribe, modeSnapshot, () => initialMode);
  const dark = mode === "dark";
  const palette = dark ? DARK : LIGHT;

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    if (!readCookieMode()) document.cookie = `${MODE_KEY}=${mode}; path=/; max-age=31536000; samesite=lax`;
  }, [mode]);

  return (
    <ConfigProvider
      theme={{
        cssVar: { key: `rf-${mode}` },
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: tokensFor(palette, dark),
        components: componentsFor(palette, dark),
      }}
    >
      <App>
        <ThemeModeContext.Provider value={mode}>
          <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: VARS.canvas, color: VARS.fg }}>
            {children}
          </div>
        </ThemeModeContext.Provider>
      </App>
    </ConfigProvider>
  );
}
