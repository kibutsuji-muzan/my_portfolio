import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kaifi.dev"),
  title: "Kaifi Ansari | Software Engineer - Flutter, Python & Full-Stack",
  description:
    "Portfolio of Kaifi Ansari, Software Engineer building Flutter applications, reusable Dart packages, Python REST APIs, Next.js web apps, and AI-integrated products.",
  keywords: [
    "Kaifi Ansari",
    "Software Engineer",
    "Flutter",
    "Dart",
    "Python",
    "Next.js",
    "NyayBhakt",
    "AnsarOud",
  ],
  openGraph: {
    title: "Kaifi Ansari | Software Engineer - Flutter, Python & Full-Stack",
    description:
      "Interactive 3D developer portfolio showcasing NyayBhakt, AnsarOud, Story Editor Package, live GitHub telemetry, and full-stack architecture.",
    url: "https://kaifi.dev",
    siteName: "kaifi.dev",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kaifi Ansari | Software Engineer",
    description:
      "Interactive 3D developer portfolio featuring Flutter packages, offline legal OS systems, Python backends, and full-stack apps.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={inter.variable}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased selection:bg-[var(--accent-primary)] selection:text-[var(--accent-on-primary)]">
        {children}
      </body>
    </html>
  );
}
