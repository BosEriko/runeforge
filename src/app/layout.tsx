import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { AppFooter, AppHeader } from "@/components/app-header";
import { AuthProvider } from "@/components/auth-provider";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Runeforge — Weekly engineering challenges", template: "%s · Runeforge" },
  description: "Weekend-sized software engineering challenges based on current job market demand.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <AntdRegistry>
          <ThemeProvider>
            <AuthProvider>
              <AppHeader />
              <main style={{ flex: 1, width: "100%", maxWidth: 1040, margin: "0 auto", padding: "32px 16px 64px", boxSizing: "border-box" }}>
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
