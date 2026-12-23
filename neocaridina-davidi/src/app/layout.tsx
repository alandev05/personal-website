import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import Pond from "@/pond/Pond";
import "./globals.css";

/* both fonts ship with the site (SIL OFL): fetched from Google at build time, their URLs sometimes came back
   in a dynamic form Turbopack cannot resolve, and the production build failed */
const mono = localFont({
  src: [
    { path: "../fonts/geist-mono-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/geist-mono-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/geist-mono-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});
const fraunces = localFont({
  src: "../fonts/fraunces-italic-latin.woff2",
  style: "italic",
  weight: "600 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://alandev05.com"),
  title: { default: "Alan Nguyen", template: "%s · Alan Nguyen" },
  description: "Alan Nguyen, software engineer in Boston: projects, experience, and a koi pond.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={mono.variable}>
        <Pond nameFamily={fraunces.style.fontFamily} monoFamily={mono.style.fontFamily}>
          {children}
        </Pond>
        <Analytics />
      </body>
    </html>
  );
}
