import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, DM_Sans, Outfit, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Holomap - Holokratisches Kreisdiagramm",
  description: "Visualisieren Sie Ihre Organisationsstruktur mit holokratischen Kreisen",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${plusJakartaSans.variable} ${dmSans.variable} ${outfit.variable} ${sora.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
