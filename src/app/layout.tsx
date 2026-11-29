import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { AppFooter, AppHeader } from "@/components/app-header";
import { AuthProvider } from "@/components/auth-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { CONTAINER_WIDTH, THEME_COOKIE, THEME_SCRIPT, type ThemeMode } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Runeforge — Weekly engineering challenges", template: "%s · Runeforge" },
  description: "Weekend-sized software engineering challenges based on current job market demand.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const stored = (await cookies()).get(THEME_COOKIE)?.value;
  const mode: ThemeMode | undefined = stored === "dark" || stored === "light" ? stored : undefined;

  return (
    <html lang="en" data-theme={mode} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <AntdRegistry>
          <ThemeProvider initialMode={mode ?? "light"}>
            <AuthProvider>
              <AppHeader />
              <main style={{ flex: 1, width: "100%", maxWidth: CONTAINER_WIDTH, margin: "0 auto", padding: "24px 16px 48px", boxSizing: "border-box" }}>
                {children}
              </main>
              <AppFooter />
            </AuthProvider>
          </ThemeProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
