"use client";

import Link from "next/link";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { Button, Flex, Tooltip } from "antd";
import { AuthButton } from "./auth-button";
import { RuneMark } from "./rune-mark";
import { usePalette, useThemeMode } from "./theme-provider";

export function AppHeader() {
  const palette = usePalette();
  const { isDark, setMode } = useThemeMode();

  return (
    <header style={{ background: palette.canvasSubtle, borderBottom: `1px solid ${palette.border}` }}>
      <Flex align="center" justify="space-between" style={{ maxWidth: 1280, height: 64, margin: "0 auto", padding: "0 16px" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, color: palette.fg, textDecoration: "none" }}>
          <RuneMark size={32} />
          <span style={{ fontWeight: 600, fontSize: 16 }}>Runeforge</span>
        </Link>
        <Flex align="center" gap={8}>
          <Tooltip title={isDark ? "Light mode" : "Dark mode"}>
            <Button
              aria-label="Toggle dark mode"
              icon={isDark ? <SunOutlined /> : <MoonOutlined />}
              onClick={() => setMode(isDark ? "light" : "dark")}
            />
          </Tooltip>
          <AuthButton />
        </Flex>
      </Flex>
    </header>
  );
}

export function AppFooter() {
  const palette = usePalette();
  return (
    <footer style={{ borderTop: `1px solid ${palette.border}`, padding: "32px 16px", fontSize: 12, color: palette.fgMuted }}>
      <Flex align="center" justify="center" gap={8} style={{ maxWidth: 1280, margin: "0 auto" }}>
        <RuneMark size={20} />
        <span>Runeforge · A new weekend challenge every week, picked from what the job market wants.</span>
      </Flex>
    </footer>
  );
}
