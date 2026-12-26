import type { Metadata, Viewport } from "next";
import { Orbitron, Outfit } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BRAND } from "@/lib/constants/brand";
import "./globals.css";

const display = Orbitron({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const body = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} | ${BRAND.subtitle}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "A premium cinematic New Year celebration universe — countdown, fireworks, world celebrations, wishes, and more for 2027.",
  keywords: [
    "New Year 2027",
    "HELLO 2027",
    "countdown",
    "celebration",
    "fireworks",
  ],
  openGraph: {
    title: BRAND.fullName,
    description: BRAND.tagline,
    type: "website",
    siteName: BRAND.name,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#080817",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-[family-name:var(--font-body)]">
        <AppProviders>
          <SiteHeader />
          <main className="flex flex-1 flex-col pt-16">{children}</main>
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}
