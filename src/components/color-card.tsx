"use client";

import type { CSSProperties, ReactNode } from "react";
import { Flex } from "antd";
import { usePalette } from "./theme-provider";

export function tint(color: string, amount = 14) {
  return `color-mix(in srgb, ${color} ${amount}%, transparent)`;
}

export function IconBadge({ color, size = 28, children }: { color: string; size?: number; children: ReactNode }) {
  return (
    <span
      style={{
        flex: "none",
        width: size,
        height: size,
        display: "inline-grid",
        placeItems: "center",
        fontSize: Math.round(size * 0.5),
        fontWeight: 600,
        color,
        borderRadius: Math.round(size * 0.3),
        background: tint(color, 16),
      }}
    >
      {children}
    </span>
  );
}

export function ColorCard({
  color,
  icon,
  title,
  extra,
  band = false,
  padding = 24,
  className,
  style,
  children,
}: {
  color: string;
  icon?: ReactNode;
  title?: ReactNode;
  extra?: ReactNode;
  band?: boolean;
  padding?: number | string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const palette = usePalette();
  return (
    <div
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: palette.surface,
        border: `1px solid ${palette.borderMuted}`,
        borderRadius: 16,
        boxShadow: "var(--gh-shadow)",
        ...style,
      }}
    >
      {band && <div style={{ height: 6, background: `linear-gradient(90deg, ${color}, ${tint(color, 45)})` }} />}
      {title && (
        <Flex
          align="center"
          justify="space-between"
          gap={12}
          wrap
          style={{ padding: "14px 20px", background: tint(color, 8), borderBottom: `1px solid ${tint(color, 18)}` }}
        >
          <Flex align="center" gap={12} style={{ minWidth: 0 }}>
            {icon && (
              <IconBadge color={color} size={30}>
                {icon}
              </IconBadge>
            )}
            <span style={{ fontSize: 16, fontWeight: 600, color: palette.fg }}>{title}</span>
          </Flex>
          {extra && <span style={{ fontSize: 13, color: palette.fgMuted }}>{extra}</span>}
        </Flex>
      )}
      <div style={{ flex: 1, padding }}>{children}</div>
    </div>
  );
}
