import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthButton } from "@/components/auth-button";
import { AuthProvider } from "@/components/auth-provider";
import { ThemeToggle } from "@/components/theme-toggle";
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

const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <AuthProvider>
          <header className="sticky top-0 z-10 border-b border-line bg-bg/80 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
              <Link href="/" className="font-mono text-sm font-semibold tracking-tight">
                runeforge<span className="text-accent">/</span>
              </Link>
              <div className="flex items-center gap-1">
                <ThemeToggle />
                <AuthButton />
              </div>
            </div>
          </header>
          <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">{children}</main>
          <footer className="border-t border-line py-6 text-center text-xs text-muted">
            A new weekend challenge every week.
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
