"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { App, ConfigProvider, theme } from "antd";
import { THEME_COOKIE, type ThemeMode } from "@/lib/theme";

const MODE_KEY = THEME_COOKIE;

const FONT_SANS = 'var(--font-sans)';
const FONT_MONO = 'var(--font-mono)';

export interface Palette {
  canvas: string;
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
  canvas: "#ffffff",
  canvasSubtle: "#f6f8fa",
  border: "#d1d9e0",
  borderMuted: "#d1d9e0b3",
  fg: "#1f2328",
  fgMuted: "#59636e",
  accent: "#0969da",
  accentSubtle: "#ddf4ff",
  success: "#1a7f37",
  attention: "#9a6700",
  danger: "#d1242f",
  done: "#8250df",
  neutralMuted: "#818b981f",
  contribution: ["#eff2f5", "#aceebb", "#4ac26b", "#2da44e", "#116329"],
};

const DARK: Palette = {
  canvas: "#0d1117",
  canvasSubtle: "#151b23",
  border: "#3d444d",
  borderMuted: "#3d444db3",
  fg: "#f0f6fc",
  fgMuted: "#9198a1",
  accent: "#4493f8",
  accentSubtle: "#388bfd1a",
  success: "#3fb950",
  attention: "#d29922",
  danger: "#f85149",
  done: "#ab7df8",
  neutralMuted: "#656c7633",
  contribution: ["#151b23", "#033a16", "#196c2e", "#2ea043", "#56d364"],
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
    colorBgContainer: p.canvas,
    colorBgElevated: dark ? "#151b23" : "#ffffff",
    colorBorder: p.border,
    colorBorderSecondary: p.border,
    colorFillSecondary: p.canvasSubtle,
    colorFillTertiary: p.canvasSubtle,
    fontFamily: FONT_SANS,
    fontFamilyCode: FONT_MONO,
    fontSize: 14,
    borderRadius: 6,
    borderRadiusLG: 6,
    borderRadiusSM: 6,
    controlHeight: 32,
    boxShadow: dark ? "0 8px 24px #010409" : "0 8px 24px #424a531f",
    boxShadowSecondary: dark ? "0 8px 24px #010409" : "0 8px 24px #424a531f",
    boxShadowTertiary: "none",
  };
}

function componentsFor(p: Palette, dark: boolean) {
  const green = dark ? "#238636" : "#1f883d";
  const greenHover = dark ? "#29903b" : "#1c8139";
  return {
    Button: {
      colorPrimary: green,
      colorPrimaryHover: greenHover,
      colorPrimaryActive: greenHover,
      primaryShadow: "none",
      defaultShadow: "none",
      dangerShadow: "none",
      defaultBg: p.canvasSubtle,
      defaultHoverBg: dark ? "#262c36" : "#eff2f5",
      defaultHoverColor: p.fg,
      defaultHoverBorderColor: p.border,
      fontWeight: 500,
    },
    Card: {
      headerBg: p.canvasSubtle,
      headerFontSize: 14,
      headerHeight: 48,
      paddingLG: 16,
    },
    Input: { activeShadow: `0 0 0 1px ${p.accent}` },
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
