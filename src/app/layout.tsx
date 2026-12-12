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
    colorBackground: "#FFFFFF",
    colorInputBackground: "#FFFFFF",
    colorInputText: "#111111",
    colorText: "#111111",
    colorTextSecondary: "#737373",
    colorNeutral: "#111111",
    colorDanger: "#DC2626",
    colorSuccess: "#059669",
    borderRadius: "8px",
    spacingUnit: "1rem",
    fontFamily: '"Intern", -apple-system, BlinkMacSystemFont, sans-serif',
    fontFamilyButtons: '"Intern", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: "0.875rem",
  },
  elements: {
    rootBox: "w-full",
    cardBox:
      "w-full rounded-xl border border-black/[0.07] bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)] overflow-hidden",
    card: "rounded-xl border-0 bg-white p-7 shadow-none",
    headerTitle:
      "text-lg font-semibold tracking-[-0.02em] text-[#111111] text-left",
    headerSubtitle: "text-xs text-neutral-500 text-left mt-1",
    socialButtonsBlockButton:
      "rounded-lg border border-black/[0.1] bg-white text-xs font-medium text-[#111111] shadow-none transition-colors hover:bg-[#FAFAFA] hover:border-black/[0.16]",
    socialButtonsBlockButtonText: "text-xs font-medium text-[#111111]",
    dividerLine: "bg-black/[0.07]",
    dividerText: "text-[11px] font-medium text-neutral-400 uppercase tracking-wider",
    formFieldLabel: "text-xs font-medium text-neutral-700 mb-1.5",
    formFieldInput:
      "rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#111111] placeholder:text-neutral-400 shadow-none transition-all focus:border-[#111111] focus:ring-2 focus:ring-black/[0.06]",
    formFieldInputShowPasswordButton:
      "text-neutral-400 hover:text-[#111111]",
    formButtonPrimary:
      "w-full rounded-lg bg-[#111111] py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 active:bg-black",
    formButtonReset:
      "rounded-lg text-xs font-medium text-neutral-600 hover:bg-[#FAFAFA] hover:text-[#111111]",
    otpCodeFieldInput:
      "rounded-lg border border-black/[0.12] bg-white text-sm font-semibold text-[#111111] focus:border-[#111111] focus:ring-2 focus:ring-black/[0.06]",
    alert:
      "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700",
    alertText: "text-xs text-red-700",
    identityPreview:
      "rounded-lg border border-black/[0.08] bg-[#FAFAFA] px-3 py-2",
    identityPreviewText: "text-xs font-medium text-[#111111]",
    identityPreviewEditButton:
      "text-xs font-medium text-neutral-600 hover:text-[#111111]",
    footer:
      "border-t border-black/[0.06] bg-[#FAFAFA] px-7 py-4",
    footerActionText: "text-xs text-neutral-500",
    footerActionLink:
      "text-xs font-medium text-[#111111] hover:text-[#111111] hover:underline",
    userButtonPopoverCard:
      "rounded-xl border border-black/[0.08] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.08)]",
    userButtonPopoverActionButton:
      "rounded-lg text-xs font-medium text-neutral-700 hover:bg-[#FAFAFA] hover:text-[#111111]",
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
