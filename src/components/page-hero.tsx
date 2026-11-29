"use client";

import type { ReactNode } from "react";
import { Flex } from "antd";
import { MagicIcon, Sparkles } from "./magic-icons";
import { RuneMark } from "./rune-mark";

export function PageHero({
  title,
  description,
  icon,
  gradient = "linear-gradient(135deg, #4338ca 0%, #6d28d9 55%, #a21caf 100%)",
  stats,
  children,
}: {
  title: string;
  description: ReactNode;
  icon: string;
  gradient?: string;
  stats?: { value: number | string; label: string }[];
  children?: ReactNode;
}) {
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "32px",
        color: "#fff",
        borderRadius: 20,
        background: gradient,
        boxShadow: "var(--gh-shadow)",
      }}
    >
      <div style={{ position: "absolute", inset: 0, opacity: 0.35 }} aria-hidden>
        <Sparkles color="#fff" />
      </div>
      <div style={{ position: "absolute", right: -30, top: -30, opacity: 0.22, transform: "rotate(-12deg)" }} aria-hidden>
        <RuneMark size={180} />
      </div>
      <div style={{ position: "absolute", right: 150, bottom: -6, opacity: 0.5, color: "#fff" }} className="hero-hat" aria-hidden>
        <MagicIcon name={icon} size={96} />
      </div>
      <Flex vertical gap={16} style={{ position: "relative", maxWidth: 640 }}>
        <Flex vertical gap={10}>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 700, lineHeight: 1.2, letterSpacing: -0.5 }}>{title}</h1>
          <span style={{ fontSize: 16, lineHeight: 1.6, opacity: 0.9 }}>{description}</span>
        </Flex>
        {stats && stats.length > 0 && (
          <Flex gap={10} wrap>
            {stats.map((stat) => (
              <Flex
                key={stat.label}
                vertical
                style={{
                  minWidth: 110,
                  padding: "10px 16px",
                  borderRadius: 14,
                  background: "rgba(255, 255, 255, 0.14)",
                  border: "1px solid rgba(255, 255, 255, 0.24)",
                }}
              >
                <span style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.15 }}>{stat.value}</span>
                <span style={{ fontSize: 12, opacity: 0.85 }}>{stat.label}</span>
              </Flex>
            ))}
          </Flex>
        )}
        {children}
      </Flex>
    </div>
  );
}
