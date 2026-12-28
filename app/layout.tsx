import { GAME, IS_WUWA } from '@/lib/game'
import type { Metadata } from "next";
import { Geist, Geist_Mono, Saira } from "next/font/google";
import "./globals.css";
import { DevAuthProvider } from "@/contexts/DevAuthContext";
import DevPanel from "@/components/DevPanel";
import VisitorAnalytics from "@/components/VisitorAnalytics";
import Footer from "@/components/Footer";
import BackgroundManager from "@/components/BackgroundManager";
import { DEFAULT_BG, backgroundVars } from "@/lib/backgrounds";
import { SEASON_SCRIPT } from "@/lib/season";
import { preload } from "react-dom";
import type { CSSProperties } from "react";
import GameSwitch from "@/components/GameSwitch";
import { iconSprite as sprite } from "@/lib/gameData";
import { SITE_URL } from "@/lib/links";
import { SITE_NAME, DEFAULT_TITLE, DEFAULT_DESCRIPTION } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// WuWa theme only (globals.css). Not preloaded, so the ZZZ site never downloads it.
const saira = Saira({
  variable: "--font-saira",
  subsets: ["latin"],
  preload: false,
});

// Pages set their own title/canonical/Open Graph via pageMetadata (lib/seo.ts).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: DEFAULT_TITLE, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: IS_WUWA
    ? { icon: '/images/wuwa/mark.svg', apple: '/images/wuwa/mark-180.png' }
    : { icon: [{ url: '/favicon.ico', sizes: '48x48' }, '/icon.png'], apple: '/apple-icon.png' },
};

// Structured data so Google knows the site's name (also as "ZZZ Wordle") and
// that it's a free browser game.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: SITE_NAME,
      alternateName: [`${GAME.shortName} Wordle`, `${GAME.gameName} Wordle`],
      url: SITE_URL,
    },
    {
      "@type": "WebApplication",
      name: SITE_NAME,
      url: SITE_URL,
      description: DEFAULT_DESCRIPTION,
      applicationCategory: "GameApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ],
};

const DEFAULT_BG_VARS = backgroundVars(DEFAULT_BG)

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Start fetching the agent icon sprite with the page, so icons in search
  // results and guess rows are already there on the first keystroke.
  preload(sprite.url, { as: "image" });

  return (
    <html
      lang="en"
      data-game={GAME.id}
      className={`${geistSans.variable} ${geistMono.variable} ${saira.variable} h-full antialiased`}
      // SEASON_SCRIPT adds data-season before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SEASON_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Full-page background image + dark overlay */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
          <div
            id="zzz-bg-image"
            className="bg-image absolute inset-0"
            style={{
              backgroundImage: DEFAULT_BG_VARS['background-image'],
              '--bg-x': DEFAULT_BG_VARS['--bg-x'],
              '--bg-x-narrow': DEFAULT_BG_VARS['--bg-x-narrow'],
            } as CSSProperties}
          />
          <div className="bg-shade absolute inset-0" />
        </div>

        <DevAuthProvider>
          {/* While the agent list is open, the game goes above the footer and the
              button row, so the list is never covered. */}
          <div className="relative z-10 has-[[data-agent-list]]:z-[60] flex flex-col flex-1">
            <GameSwitch />
            {children}
          </div>
          <Footer />
          {/* Phones: a row below the footer, so the buttons never cover the
              game. Larger screens: each one is fixed in its own corner. */}
          <div className="relative z-50 flex items-center justify-center gap-2 px-4 pb-4 sm:static sm:p-0">
            <BackgroundManager />
            <DevPanel />
          </div>
        </DevAuthProvider>
        {process.env.VERCEL_ENV === "production" && <VisitorAnalytics />}
      </body>
    </html>
  );
}
