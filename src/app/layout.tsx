import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "As Seen Online — Embeddable Social Video Walls",
  description:
    "Discover authentic product review videos across TikTok, Instagram, and YouTube with Oriane, cache them once, and embed a fast video wall anywhere.",
};

const clerkAppearance = {
  variables: {
    colorPrimary: "#111111",
    colorText: "#111111",
    colorTextSecondary: "#737373",
    borderRadius: "8px",
    fontFamily: '"Intern", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  elements: {
    card: "rounded-xl border border-black/[0.07] shadow-[0_4px_20px_rgba(0,0,0,0.04)]",
    formButtonPrimary:
      "rounded-lg bg-[#111111] hover:bg-neutral-800 text-sm font-medium shadow-xs",
    formFieldInput:
      "rounded-lg border-black/[0.1] focus:border-[#111111] focus:ring-2 focus:ring-black/[0.06]",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  const body = (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#111111]">
        {children}
      </body>
    </html>
  );

  if (!clerkEnabled) {
    return body;
  }

  return (
    <ClerkProvider
      appearance={clerkAppearance}
      signInUrl="/login"
      signUpUrl="/signup"
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
      afterSignOutUrl="/"
    >
      {body}
    </ClerkProvider>
  );
}
