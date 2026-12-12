"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignUp } from "@clerk/nextjs";
import { ArrowRight, Loader, Play } from "kubai-icons-react/line";

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create account.");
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#02090a] px-4 py-12 text-white">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#133b32] bg-[#072720] text-[#36f4a4]">
              <Play size={13} strokeWidth={2.2} />
            </span>
            <span>As Seen Online</span>
          </Link>
        </div>

        {clerkEnabled ? (
          <div className="flex justify-center">
            <SignUp
              routing="path"
              path="/signup"
              signInUrl="/login"
              fallbackRedirectUrl="/dashboard"
            />
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-[#1e2c31] bg-[#061a1c] p-7 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
              <h1 className="text-lg font-semibold tracking-[-0.02em] text-white">
                Create your account
              </h1>
              <p className="mt-1 text-xs text-[#99b3ad]">
                Curate and embed social video walls for your product.
              </p>

              <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#99b3ad]">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="mt-1.5 w-full rounded-lg border border-[#1e2c31] bg-[#02090a] px-3 py-2 text-sm text-white outline-none transition-all placeholder:text-[#71717a] focus:border-[#36f4a4] focus:ring-2 focus:ring-[#36f4a4]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#99b3ad]">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1.5 w-full rounded-lg border border-[#1e2c31] bg-[#02090a] px-3 py-2 text-sm text-white outline-none transition-all placeholder:text-[#71717a] focus:border-[#36f4a4] focus:ring-2 focus:ring-[#36f4a4]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#99b3ad]">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="mt-1.5 w-full rounded-lg border border-[#1e2c31] bg-[#02090a] px-3 py-2 text-sm text-white outline-none transition-all placeholder:text-[#71717a] focus:border-[#36f4a4] focus:ring-2 focus:ring-[#36f4a4]/20"
                  />
                </div>

                {error && (
                  <p className="rounded-lg border border-red-500/30 bg-red-950/50 px-3 py-2 text-xs text-red-200">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2.5 text-sm font-medium text-[#02090a] transition-colors hover:bg-neutral-200 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader size={15} strokeWidth={2} className="animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight size={15} strokeWidth={2} />
                    </>
                  )}
                </button>
              </form>
            </div>

            <p className="mt-5 text-center text-xs text-[#99b3ad]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-[#36f4a4] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
