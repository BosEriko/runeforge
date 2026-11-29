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
    <header>
      <Flex align="center" justify="space-between" style={{ maxWidth: 1280, height: 64, margin: "0 auto", padding: "0 16px" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, color: palette.fg, textDecoration: "none" }}>
          <RuneMark size={26} />
          <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: -0.2 }}>Runeforge</span>
        </Link>
        <Flex align="center" gap={8}>
          <Tooltip title={isDark ? "Light mode" : "Dark mode"}>
            <Button
              type="text"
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
    <footer style={{ padding: "40px 16px", fontSize: 12, color: palette.fgMuted, textAlign: "center" }}>
      Runeforge · Three challenges a week
    </footer>
  );
}
