"use client";

import Link from "next/link";
import { FireFilled, MoonOutlined, SunOutlined } from "@ant-design/icons";
import { Button, Flex, theme, Tooltip } from "antd";
import { AuthButton } from "./auth-button";
import { useThemeMode } from "./theme-provider";

export function AppHeader() {
  const { token } = theme.useToken();
  const { isDark, setMode } = useThemeMode();

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        borderBottom: `1px solid ${token.colorBorderSecondary}`,
        background: isDark ? "rgba(14, 11, 24, 0.8)" : "rgba(246, 244, 255, 0.8)",
        backdropFilter: "blur(12px)",
      }}
    >
      <Flex align="center" justify="space-between" style={{ maxWidth: 1040, height: 60, margin: "0 auto", padding: "0 16px" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, color: token.colorText, textDecoration: "none" }}>
          <span
            style={{
              display: "grid",
              placeItems: "center",
              width: 32,
              height: 32,
              borderRadius: 10,
              color: "#fff",
              background: "linear-gradient(135deg, #6d4aff 0%, #ec4899 100%)",
            }}
          >
            <FireFilled />
          </span>
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: -0.3 }}>Runeforge</span>
        </Link>
        <Flex align="center" gap={8}>
          <Tooltip title={isDark ? "Light mode" : "Dark mode"}>
            <Button
              type="text"
              shape="circle"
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
  const { token } = theme.useToken();
  return (
    <footer
      style={{
        borderTop: `1px solid ${token.colorBorderSecondary}`,
        padding: "24px 16px",
        textAlign: "center",
        fontSize: 13,
        color: token.colorTextSecondary,
      }}
    >
      A new weekend challenge every week, picked from what the job market wants.
    </footer>
  );
}
