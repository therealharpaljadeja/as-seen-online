"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignIn } from "@clerk/nextjs";
import { ArrowRight, Loader, Play } from "kubai-icons-react/line";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-4 py-12">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#111111]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] text-white shadow-xs">
              <Play size={13} strokeWidth={2.2} />
            </span>
            <span>As Seen Online</span>
          </Link>
        </div>

        {clerkEnabled ? (
          <div className="flex justify-center">
            <SignIn
              routing="path"
              path="/login"
              signUpUrl="/signup"
              fallbackRedirectUrl="/dashboard"
            />
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-black/[0.07] bg-white p-7 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
              <h1 className="text-lg font-semibold tracking-[-0.02em] text-[#111111]">
                Sign in to your workspace
              </h1>
              <p className="mt-1 text-xs text-neutral-500">
                Manage your cached video walls and embed snippets.
              </p>

              <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-700">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-all placeholder:text-neutral-400 focus:border-[#111111] focus:ring-2 focus:ring-black/[0.06]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1.5 w-full rounded-lg border border-black/[0.1] bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-all placeholder:text-neutral-400 focus:border-[#111111] focus:ring-2 focus:ring-black/[0.06]"
                  />
                </div>

                {error && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#111111] py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader size={15} strokeWidth={2} className="animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight size={15} strokeWidth={2} />
                    </>
                  )}
                </button>
              </form>
            </div>

            <p className="mt-5 text-center text-xs text-neutral-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-medium text-[#111111] hover:underline"
              >
                Sign up
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
