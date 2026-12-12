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
    colorPrimary: "#ffffff",
    colorBackground: "#061a1c",
    colorInputBackground: "#02090a",
    colorInputText: "#ffffff",
    colorText: "#ffffff",
    colorTextSecondary: "#99b3ad",
    colorNeutral: "#ffffff",
    colorDanger: "#f87171",
    colorSuccess: "#36f4a4",
    borderRadius: "8px",
    spacingUnit: "1rem",
    fontFamily: '"Intern", -apple-system, BlinkMacSystemFont, sans-serif',
    fontFamilyButtons: '"Intern", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: "0.875rem",
  },
  elements: {
    rootBox: "w-full",
    cardBox:
      "w-full rounded-xl border border-[#1e2c31] bg-[#061a1c] shadow-[0_20px_60px_rgba(0,0,0,0.45)] overflow-hidden",
    card: "rounded-xl border-0 bg-[#061a1c] p-7 shadow-none",
    headerTitle:
      "text-lg font-semibold tracking-[-0.02em] text-white text-left",
    headerSubtitle: "text-xs text-[#99b3ad] text-left mt-1",
    socialButtonsBlockButton:
      "rounded-lg border border-[#1e2c31] bg-[#072720] text-xs font-medium text-white shadow-none transition-colors hover:border-[#36f4a4]/50 hover:bg-[#0b332a]",
    socialButtonsBlockButtonText: "text-xs font-medium text-white",
    dividerLine: "bg-[#1e2c31]",
    dividerText: "text-[11px] font-medium text-[#9797a2] uppercase tracking-wider",
    formFieldLabel: "text-xs font-medium text-[#99b3ad] mb-1.5",
    formFieldInput:
      "rounded-lg border border-[#1e2c31] bg-[#02090a] px-3 py-2 text-sm text-white placeholder:text-[#71717a] shadow-none transition-all focus:border-[#36f4a4] focus:ring-2 focus:ring-[#36f4a4]/20",
    formFieldInputShowPasswordButton:
      "text-[#99b3ad] hover:text-white",
    formButtonPrimary:
      "w-full rounded-lg bg-white py-2.5 text-sm font-medium text-[#02090a] shadow-xs transition-colors hover:bg-neutral-200",
    formButtonReset:
      "rounded-lg text-xs font-medium text-[#99b3ad] hover:bg-[#072720] hover:text-white",
    otpCodeFieldInput:
      "rounded-lg border border-[#1e2c31] bg-[#02090a] text-sm font-semibold text-white focus:border-[#36f4a4] focus:ring-2 focus:ring-[#36f4a4]/20",
    alert:
      "rounded-lg border border-red-500/30 bg-red-950/50 px-3 py-2 text-xs text-red-200",
    alertText: "text-xs text-red-200",
    identityPreview:
      "rounded-lg border border-[#1e2c31] bg-[#072720] px-3 py-2",
    identityPreviewText: "text-xs font-medium text-white",
    identityPreviewEditButton:
      "text-xs font-medium text-[#36f4a4] hover:underline",
    footer:
      "border-t border-[#1e2c31] bg-[#072720] px-7 py-4",
    footerActionText: "text-xs text-[#99b3ad]",
    footerActionLink:
      "text-xs font-medium text-[#36f4a4] hover:text-[#36f4a4] hover:underline",
    userButtonPopoverCard:
      "rounded-xl border border-[#1e2c31] bg-[#061a1c] shadow-[0_12px_40px_rgba(0,0,0,0.45)]",
    userButtonPopoverActionButton:
      "rounded-lg text-xs font-medium text-[#99b3ad] hover:bg-[#072720] hover:text-white",
    userButtonAvatarBox: "rounded-lg",
    avatarBox: "rounded-lg",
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
      <body className="min-h-full flex flex-col bg-[#02090a] text-white">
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
