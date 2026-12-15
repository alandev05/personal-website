import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import Pond from "@/pond/Pond";
import "./globals.css";

const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500", "600"] });
/* Fraunces ships with the site (SIL OFL): fetched from Google at build time, its URL sometimes came back
   in a dynamic form Turbopack cannot resolve, and the production build failed */
const fraunces = localFont({
  src: "../fonts/fraunces-italic-latin.woff2",
  variable: "--font-serif",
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
      <body className={`${mono.variable} ${fraunces.variable}`}>
        <Pond nameFamily={fraunces.style.fontFamily} monoFamily={mono.style.fontFamily}>
          {children}
        </Pond>
      </body>
    </html>
  );
}
