import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const displayFont = localFont({
  src: "./fonts/cormorant-garamond.ttf",
  variable: "--font-display",
  weight: "300 700",
  display: "swap"
});

const bodyFont = localFont({
  src: "./fonts/manrope.ttf",
  variable: "--font-body",
  weight: "200 800",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Kumneger Media",
  description:
    "Independent multimedia journalism platform for in-depth stories, trusted reporting, and subscriber-supported public interest media."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${displayFont.variable} ${bodyFont.variable}`}>{children}</body>
    </html>
  );
}
