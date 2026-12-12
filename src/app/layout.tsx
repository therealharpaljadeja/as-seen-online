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
    colorPrimary: "#0061ef",
    colorBackground: "#ffffff",
    colorInputBackground: "#ffffff",
    colorInputText: "#2d2c2b",
    colorText: "#2d2c2b",
    colorTextSecondary: "#63605d",
    colorNeutral: "#2d2c2b",
    colorDanger: "#d9381e",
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
      "w-full rounded-xl border border-[#e2ded9] bg-white shadow-[0_1px_2px_rgba(45,44,43,0.04)] overflow-hidden",
    card: "rounded-xl border-0 bg-white p-7 shadow-none",
    headerTitle:
      "text-lg font-semibold tracking-[-0.025em] text-[#2d2c2b] text-left",
    headerSubtitle: "text-xs text-[#63605d] text-left mt-1",
    socialButtonsBlockButton:
      "rounded-lg border border-[#e2ded9] bg-white text-xs font-medium text-[#2d2c2b] shadow-none transition-colors hover:bg-[#f9f4f2]",
    socialButtonsBlockButtonText: "text-xs font-medium text-[#2d2c2b]",
    dividerLine: "bg-[#e2ded9]",
    dividerText: "text-[11px] font-medium text-[#63605d] uppercase tracking-wider",
    formFieldLabel: "text-xs font-medium text-[#2d2c2b] mb-1.5",
    formFieldInput:
      "rounded-lg border border-[#d0d0d0] bg-white px-3 py-2 text-sm text-[#2d2c2b] placeholder:text-[#63605d] shadow-none transition-all focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15",
    formFieldInputShowPasswordButton:
      "text-[#63605d] hover:text-[#2d2c2b]",
    formButtonPrimary:
      "w-full rounded-lg bg-[#0061ef] py-2.5 text-sm font-medium text-white shadow-[0_2px_0_rgba(65,61,69,0.18)] transition-colors hover:bg-[#0052cc]",
    formButtonReset:
      "rounded-lg text-xs font-medium text-[#44423f] hover:bg-[#f9f4f2] hover:text-[#2d2c2b]",
    otpCodeFieldInput:
      "rounded-lg border border-[#d0d0d0] bg-white text-sm font-semibold text-[#2d2c2b] focus:border-[#0061ef] focus:ring-2 focus:ring-[#0061ef]/15",
    alert:
      "rounded-lg border border-[#f47d31]/40 bg-[#f9f4f2] px-3 py-2 text-xs text-[#2d2c2b]",
    alertText: "text-xs text-[#2d2c2b]",
    identityPreview:
      "rounded-lg border border-[#e2ded9] bg-[#f9f4f2] px-3 py-2",
    identityPreviewText: "text-xs font-medium text-[#2d2c2b]",
    identityPreviewEditButton:
      "text-xs font-medium text-[#f47d31] hover:underline",
    footer:
      "border-t border-[#e2ded9] bg-[#f9f4f2] px-7 py-4",
    footerActionText: "text-xs text-[#63605d]",
    footerActionLink:
      "text-xs font-medium text-[#f47d31] hover:underline",
    userButtonPopoverCard:
      "rounded-xl border border-[#e2ded9] bg-white shadow-[0_4px_16px_rgba(45,44,43,0.08)]",
    userButtonPopoverActionButton:
      "rounded-lg text-xs font-medium text-[#2d2c2b] hover:bg-[#f9f4f2]",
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
      <body className="min-h-full flex flex-col bg-[#f9f4f2] text-[#2d2c2b]">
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
