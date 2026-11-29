import type { Metadata } from "next";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { AppFooter, AppHeader } from "@/components/app-header";
import { AuthProvider } from "@/components/auth-provider";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Runeforge — Weekly engineering challenges", template: "%s · Runeforge" },
  description: "Weekend-sized software engineering challenges based on current job market demand.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <AntdRegistry>
          <ThemeProvider>
            <AuthProvider>
              <AppHeader />
              <main style={{ flex: 1, width: "100%", maxWidth: 1280, margin: "0 auto", padding: "24px 16px 48px", boxSizing: "border-box" }}>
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
