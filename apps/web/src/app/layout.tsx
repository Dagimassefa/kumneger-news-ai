import type { Metadata } from "next";
import "./globals.css";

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
      <body>{children}</body>
    </html>
  );
}
