import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { AppFooter, AppHeader } from "@/components/app-header";
import { AuthProvider } from "@/components/auth-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { VocabularyProvider } from "@/components/vocabulary-provider";
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { VOCABULARY_COOKIE } from "@/lib/terms";
import { CONTAINER_WIDTH, THEME_COOKIE, THEME_SCRIPT, type ThemeMode } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://runeforge.boseriko.com",
  ),
  title: { default: `${SITE_NAME}: engineering challenges, three times a week`, template: `%s · ${SITE_NAME}` },
  applicationName: SITE_NAME,
  keywords: ["software engineering", "coding challenges", "portfolio projects", "developer community", "GitHub"],
  ...pageMetadata({ description: SITE_DESCRIPTION, path: "/" }),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f5fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0f15" },
  ],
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
