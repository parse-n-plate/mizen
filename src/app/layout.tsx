import type { Metadata } from "next";
import { Domine, Albert_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { AppShell } from "@/components/AppShell";
import { PUBLIC_PAGE_PATHS } from "@/lib/public-pages";
import { DevTools } from "@/components/DevTools";
import { Toaster } from "@/components/ui/sonner";
import { ThemeSync } from "@/components/ThemeSync";
import { TooltipProvider } from "@/components/ui/tooltip";
import { sunsetEdgesHeadScript } from "@/lib/sunset-edge-colors";
import { siteUrl } from "@/lib/site-url";
import { themeHeadScript } from "@/lib/theme";
import "./globals.css";

/* eslint-disable @next/next/no-img-element */

const domine = Domine({
  variable: "--font-domine",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const albertSans = Albert_Sans({
  variable: "--font-albert",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const url = siteUrl();

export const metadata: Metadata = {
  ...(url && { metadataBase: new URL(url) }),
  title: "Mizen",
  description: "Save any recipe you find, for free. Prep the ingredients, then cook step by step.",
  // Each page is its own canonical address, whichever domain it was opened on.
  alternates: { canonical: "./" },
  // Links use each page's own title and description, with opengraph-image.png beside this file.
  openGraph: { siteName: "Mizen", type: "website" },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#242424" media="(prefers-color-scheme: dark)" />
        <script dangerouslySetInnerHTML={{ __html: themeHeadScript }} />
        <script dangerouslySetInnerHTML={{ __html: sunsetEdgesHeadScript }} />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(${JSON.stringify(PUBLIC_PAGE_PATHS)}.includes(location.pathname))return;if(localStorage.getItem('mizen:core-app-seen')==='true'&&sessionStorage.getItem('mizen:splash-seen')!=='true'){document.documentElement.dataset.earlySplash='true'}}catch(e){}})()`,
          }}
        />
      </head>
      <body className={`${domine.variable} ${albertSans.variable} antialiased`}>
        {/* Mobile Safari edge strips for the signed-out homepage (hidden elsewhere). */}
        <div aria-hidden="true" className="edge-top" />
        <div aria-hidden="true" className="edge-bottom" />
        <div id="mizen-early-splash" aria-hidden="true">
          <div className="mizen-early-splash-scale">
            <div className="mizen-early-splash-icons">
              <div className="mizen-early-splash-icon mizen-early-splash-icon-0">
                <div className="mizen-early-splash-clip">
                  <img
                    alt=""
                    draggable={false}
                    src="/assets/splash/tomato.webp"
                    className="mizen-early-splash-img mizen-early-splash-img-tomato"
                  />
                </div>
              </div>
              <div className="mizen-early-splash-icon mizen-early-splash-icon-1">
                <img
                  alt=""
                  draggable={false}
                  src="/assets/splash/tomato-slice.webp"
                  className="mizen-early-splash-img mizen-early-splash-img-slice"
                />
              </div>
              <div className="mizen-early-splash-icon mizen-early-splash-icon-2">
                <div className="mizen-early-splash-clip">
                  <img
                    alt=""
                    draggable={false}
                    src="/assets/splash/tomato-half.webp"
                    className="mizen-early-splash-img mizen-early-splash-img-half"
                  />
                </div>
              </div>
              <div className="mizen-early-splash-icon mizen-early-splash-icon-3">
                <div className="mizen-early-splash-clip">
                  <img
                    alt=""
                    draggable={false}
                    src="/assets/splash/pan.webp"
                    className="mizen-early-splash-img mizen-early-splash-img-pan"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <TooltipProvider>
          <AppShell>{children}</AppShell>
        </TooltipProvider>
        <ThemeSync />
        <Toaster />
        <Analytics />
        <SpeedInsights />
        <DevTools />
      </body>
    </html>
  );
}
