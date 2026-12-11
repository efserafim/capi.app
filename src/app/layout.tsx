import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Figtree } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { RegisterServiceWorker } from "@/components/pwa/register-sw";
import {
  APP_DESCRIPTION,
  APP_NAME,
  APP_OG_IMAGE,
  APP_SHARE_TITLE,
} from "@/lib/constants";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://usecapi.netlify.app";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  preload: true,
});

const themeBootstrap = `(function(){try{var k='capi-theme';var s=localStorage.getItem(k);var d=s==='dark'||(s!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: APP_SHARE_TITLE,
    template: `%s · Capi`,
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NAME,
  },
  icons: {
    icon: [{ url: "/brand/capi-logo.jpg", type: "image/jpeg" }],
    apple: [{ url: "/brand/capi-logo.jpg" }],
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "capi.",
    title: APP_SHARE_TITLE,
    description: APP_DESCRIPTION,
    images: [
      {
        url: APP_OG_IMAGE,
        width: 761,
        height: 761,
        alt: "Capivara da Capi acenando",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: APP_SHARE_TITLE,
    description: APP_DESCRIPTION,
    images: [APP_OG_IMAGE],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3ebe6" },
    { media: "(prefers-color-scheme: dark)", color: "#171210" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${figtree.variable} ${cormorant.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: themeBootstrap }}
        />
      </head>
      <body className="min-h-full bg-surface font-sans text-ink-900">
        <ThemeProvider>
          {children}
          <ToastProvider />
          <RegisterServiceWorker />
        </ThemeProvider>
      </body>
    </html>
  );
}
