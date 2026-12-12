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
    colorPrimary: "#ff5065",
    colorBackground: "#ffffff",
    colorInputBackground: "#ffffff",
    colorInputText: "#0e0f10",
    colorText: "#0e0f10",
    colorTextSecondary: "#666666",
    colorNeutral: "#0e0f10",
    colorDanger: "#ff5c35",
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
      "w-full rounded-xl border border-[#e6e6ec] bg-white shadow-[0_5px_25px_rgba(38,42,62,0.06)] overflow-hidden",
    card: "rounded-xl border-0 bg-white p-7 shadow-none",
    headerTitle:
      "text-lg font-semibold tracking-[-0.02em] text-[#0e0f10] text-left",
    headerSubtitle: "text-xs text-[#666666] text-left mt-1",
    socialButtonsBlockButton:
      "rounded-lg border border-[#e6e6ec] bg-white text-xs font-medium text-[#0e0f10] shadow-none transition-colors hover:border-[#ff5065]/40 hover:bg-[#ffe9eb]/40",
    socialButtonsBlockButtonText: "text-xs font-medium text-[#0e0f10]",
    dividerLine: "bg-[#e6e6ec]",
    dividerText: "text-[11px] font-medium text-[#7a7b7c] uppercase tracking-wider",
    formFieldLabel: "text-xs font-medium text-[#0e0f10] mb-1.5",
    formFieldInput:
      "rounded-lg border border-[#e6e6ec] bg-white px-3 py-2 text-sm text-[#0e0f10] placeholder:text-[#7a7b7c] shadow-none transition-all focus:border-[#ff5065] focus:ring-2 focus:ring-[#ff5065]/15",
    formFieldInputShowPasswordButton:
      "text-[#7a7b7c] hover:text-[#0e0f10]",
    formButtonPrimary:
      "w-full rounded-lg bg-[#ff5065] py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#ff5c35]",
    formButtonReset:
      "rounded-lg text-xs font-medium text-[#666666] hover:bg-[#f4f4f8] hover:text-[#0e0f10]",
    otpCodeFieldInput:
      "rounded-lg border border-[#e6e6ec] bg-white text-sm font-semibold text-[#0e0f10] focus:border-[#ff5065] focus:ring-2 focus:ring-[#ff5065]/15",
    alert:
      "rounded-lg border border-[#ff5065]/30 bg-[#ffe9eb] px-3 py-2 text-xs text-[#0e0f10]",
    alertText: "text-xs text-[#0e0f10]",
    identityPreview:
      "rounded-lg border border-[#e6e6ec] bg-[#f4f4f8] px-3 py-2",
    identityPreviewText: "text-xs font-medium text-[#0e0f10]",
    identityPreviewEditButton:
      "text-xs font-medium text-[#ff5065] hover:underline",
    footer:
      "border-t border-[#e6e6ec] bg-[#f4f4f8] px-7 py-4",
    footerActionText: "text-xs text-[#666666]",
    footerActionLink:
      "text-xs font-medium text-[#ff5065] hover:text-[#ff5c35] hover:underline",
    userButtonPopoverCard:
      "rounded-xl border border-[#e6e6ec] bg-white shadow-[0_5px_25px_rgba(38,42,62,0.06)]",
    userButtonPopoverActionButton:
      "rounded-lg text-xs font-medium text-[#0e0f10] hover:bg-[#ffe9eb]/60 hover:text-[#ff5065]",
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
      <body className="min-h-full flex flex-col bg-white text-[#0e0f10]">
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
