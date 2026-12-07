import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { JetBrains_Mono, Noto_Sans_Bengali, Sofia_Sans } from "next/font/google";
import "./globals.css";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { DEFAULT_VERSION, VERSION_INIT_SCRIPT } from "@/lib/fundamentals/version";
import { VOICE_INIT_SCRIPT } from "@/lib/voice";
import { SIDEBAR_INIT_SCRIPT } from "@/lib/sidebar";
import { INSTALL_CAPTURE_SCRIPT } from "@/lib/pwa-install";
import { MOTION_INIT_SCRIPT } from "@/lib/motion";
import { RegisterServiceWorker } from "@/components/layout/RegisterServiceWorker";
import { GA_ID, OWNER, SITE_DESCRIPTION, SITE_NAME, SITE_SHORT_NAME, SITE_URL } from "@/lib/site";

// One variable font for headings and text, so every weight (500, 600, 700) exists.
// display "optional": the browser uses the font only when it is ready in the first ~100 ms, and keeps the
// fallback (size-adjusted by next/font) for that page view otherwise. A swap after the first paint moved
// the text and gave a layout shift of 0.165 on a phone with a slow network (QA-010). The font is cached,
// so the next page view uses it from the start.
const sofia = Sofia_Sans({
  variable: "--font-sofia",
  subsets: ["latin"],
  display: "optional",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono-jb",
  subsets: ["latin"],
  // "optional" for the same reason as Sofia Sans (QA-010).
  display: "optional",
  // Code and small labels only: no preload, so it does not compete with the text fonts.
  preload: false,
});

// The Bengali font draws only Bengali letters. It comes after each Latin font
// in the font lists of globals.css.
const notoBengali = Noto_Sans_Bengali({
  variable: "--font-noto-bengali",
  subsets: ["bengali"],
  display: "swap",
  // The browser loads the font when Bengali text first shows. The header
  // button shows বাংলা on every page, so every reader downloads it one time.
  // No preload: it prevents a preload warning and a high-priority fetch.
  // The service worker caches the font at its first use, not at install.
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: SITE_NAME,
    template: `%s – ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  authors: [OWNER],
  // The manifest link comes from app/manifest.ts. These tags are for iOS,
  // which reads the home-screen title from them.
  appleWebApp: { capable: true, title: SITE_SHORT_NAME, statusBarStyle: "default" },
  // Canonical and Open Graph URLs need an absolute base, so they exist only
  // when NEXT_PUBLIC_SITE_URL is set.
  ...(SITE_URL && {
    metadataBase: new URL(SITE_URL),
    alternates: { canonical: "./" },
    openGraph: {
      siteName: SITE_NAME,
      type: "website",
      url: "./",
      images: ["/resources/mermaid-diagram.png"],
    },
    twitter: { card: "summary_large_image" },
  }),
};

// The browser colors its title bar to match the page background (globals.css).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0e1115" },
    { media: "(prefers-color-scheme: light)", color: "#faf7f2" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline scripts change data-theme, data-fundamentals-version, and
    // data-voice-default before React hydrates, so React must accept the DOM
    // values (suppressHydrationWarning). The server value of the voice is
    // technical. The sidebar script adds data-sidebar-left and
    // data-sidebar-right ("closed"). The server HTML has neither: both open.
    <html
      lang="en"
      data-theme="dark"
      data-fundamentals-version={DEFAULT_VERSION}
      data-voice-default="technical"
      suppressHydrationWarning
      className={`${sofia.variable} ${jetbrainsMono.variable} ${notoBengali.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: VERSION_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: VOICE_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: SIDEBAR_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: INSTALL_CAPTURE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: MOTION_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-bg text-text">
        {children}
        <RegisterServiceWorker />
      </body>
      {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
