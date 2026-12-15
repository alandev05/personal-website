import type { Metadata } from "next";
import { Fraunces, Geist_Mono } from "next/font/google";
import Pond from "@/pond/Pond";
import "./globals.css";

const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500", "600"] });
const fraunces = Fraunces({ variable: "--font-serif", subsets: ["latin"], style: ["italic"], weight: ["600", "700", "800"] });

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
