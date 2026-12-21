import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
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
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k="kairo-portfolio-theme-v1",s=localStorage.getItem(k);var t=(s==="light"||s==="dark")?s:(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--accent-primary)] selection:text-[var(--accent-on-primary)]">
        {children}
      </body>
    </html>
  );
}
