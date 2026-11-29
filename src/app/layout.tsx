import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { AppFooter, AppHeader } from "@/components/app-header";
import { AuthProvider } from "@/components/auth-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { VocabularyProvider } from "@/components/vocabulary-provider";
import { VOCABULARY_COOKIE } from "@/lib/terms";
import { CONTAINER_WIDTH, THEME_COOKIE, THEME_SCRIPT, type ThemeMode } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://runeforge.boseriko.com",
  ),
  title: { default: "Runeforge — Weekly engineering challenges", template: "%s · Runeforge" },
  description: "Weekend-sized software engineering challenges based on current job market demand.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const jar = await cookies();
  const stored = jar.get(THEME_COOKIE)?.value;
  const vocabulary = jar.get(VOCABULARY_COOKIE)?.value === "magic" ? "magic" : "plain";
  const mode: ThemeMode | undefined = stored === "dark" || stored === "light" ? stored : undefined;

  return (
    <html lang="en" data-theme={mode} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <AntdRegistry>
          <ThemeProvider initialMode={mode ?? "light"}>
            <VocabularyProvider initial={vocabulary}>
            <AuthProvider>
              <AppHeader />
              <main style={{ flex: 1, width: "100%", maxWidth: CONTAINER_WIDTH, margin: "0 auto", padding: "24px 16px 48px", boxSizing: "border-box" }}>
                {children}
              </main>
              <AppFooter />
            </AuthProvider>
            </VocabularyProvider>
          </ThemeProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
