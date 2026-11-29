"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontSizeOutlined, HeartFilled, MoonOutlined, SunOutlined } from "@ant-design/icons";
import { Button, Flex, Tooltip } from "antd";
import { CONTAINER_WIDTH } from "@/lib/theme";
import { AuthButton } from "./auth-button";
import { MagicIcon } from "./magic-icons";
import { RuneMark } from "./rune-mark";
import { usePalette, useThemeMode } from "./theme-provider";
import { useVocabulary } from "./vocabulary-provider";

export function AppHeader() {
  const palette = usePalette();
  const { isDark, setMode } = useThemeMode();
  const { vocabulary, setVocabulary, terms } = useVocabulary();
  const pathname = usePathname();
  const nav = [
    { href: "/", label: terms.navChallenges, active: pathname === "/" || pathname.startsWith("/challenges") },
    { href: "/submissions", label: terms.recentTitle, active: pathname.startsWith("/submissions") },
    { href: "/dictionary", label: terms.dictionaryName, active: pathname.startsWith("/dictionary") },
  ];

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        marginBottom: 8,
        background: "var(--gh-header)",
        backdropFilter: "saturate(180%) blur(12px)",
        borderBottom: `1px solid ${palette.borderMuted}`,
      }}
    >
      <Flex
        align="center"
        justify="space-between"
        style={{ maxWidth: CONTAINER_WIDTH, height: 64, margin: "0 auto", padding: "0 16px", boxSizing: "border-box" }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, color: palette.fg, textDecoration: "none" }}>
          <RuneMark size={30} />
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: -0.3 }}>Runeforge</span>
        </Link>
        <Flex align="center" gap={8}>
          <Tooltip title={vocabulary === "magic" ? "Use plain English" : "Use magic words"}>
            <Button
              type="text"
              aria-label={vocabulary === "magic" ? "Use plain English" : "Use magic words"}
              icon={vocabulary === "magic" ? <FontSizeOutlined /> : <MagicIcon name="apprentice" size={18} />}
              onClick={() => setVocabulary(vocabulary === "magic" ? "plain" : "magic")}
            />
          </Tooltip>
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
      <nav
        aria-label="Main"
        className="main-nav no-scrollbar"
        style={{ maxWidth: CONTAINER_WIDTH, margin: "0 auto", padding: "0 16px", boxSizing: "border-box" }}
      >
        {nav.map((item) => (
          <Link key={item.href} href={item.href} className={`main-nav-link${item.active ? " is-active" : ""}`} aria-current={item.active ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function AppFooter() {
  const palette = usePalette();
  const { terms } = useVocabulary();
  return (
    <footer style={{ borderTop: `1px solid ${palette.borderMuted}` }}>
      <Flex
        align="center"
        justify="space-between"
        gap={12}
        wrap
        style={{
          maxWidth: CONTAINER_WIDTH,
          margin: "0 auto",
          padding: "24px 16px",
          boxSizing: "border-box",
          fontSize: 13,
          color: palette.fgMuted,
        }}
      >
        <Flex align="center" gap={8}>
          <RuneMark size={20} />
          <span>Runeforge · Three challenges a week ·</span>
          <Link href="/dictionary" className="gh-link">
            {terms.dictionaryName}
          </Link>
        </Flex>
        <span>
          Made with <HeartFilled aria-label="love" style={{ color: palette.danger }} /> by{" "}
          <a href="https://github.com/BosEriko" target="_blank" rel="noopener noreferrer" className="gh-link" style={{ fontWeight: 500 }}>
            Bos Eriko
          </a>
        </span>
      </Flex>
    </footer>
  );
}
