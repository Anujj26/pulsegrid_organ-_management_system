import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Dither from "@/components/Dither";

const displayFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
});

const monoFont = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "PulseGrid Organ Management System",
  description:
    "MongoDB-backed organ donation and management system for donors, patients, doctors, hospitals, organ banks, and admins.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${displayFont.variable} ${monoFont.variable}`}>
        <div className="fixed inset-0 -z-20 opacity-55">
          <Dither
            waveColor={[0.4274509804, 0.937254902, 0.6156862745]}
            disableAnimation={false}
            enableMouseInteraction
            mouseRadius={0.34}
            colorNum={5}
            pixelSize={2}
            waveAmplitude={0.28}
            waveFrequency={2.7}
            waveSpeed={0.06}
          />
        </div>
        <div className="aurora-overlay" />
        {children}
      </body>
    </html>
  );
}
