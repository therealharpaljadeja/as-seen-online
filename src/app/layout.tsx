import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "As Seen Online — Embeddable Social Video Walls",
  description:
    "Discover authentic product review videos across TikTok, Instagram, and YouTube with Oriane, cache them once, and embed a fast video wall anywhere.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#111111]">
        {children}
      </body>
    </html>
  );
}
