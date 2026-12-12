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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f4f8] px-4 py-12 text-[#0e0f10]">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#0e0f10]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ff5065] text-white">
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
            <div className="rounded-xl border border-[#e6e6ec] bg-white p-7 shadow-[0_5px_25px_rgba(38,42,62,0.06)]">
              <h1 className="text-lg font-semibold tracking-[-0.02em] text-[#0e0f10]">
                Create your account
              </h1>
              <p className="mt-1 text-xs text-[#666666]">
                Curate and embed social video walls for your product.
              </p>

              <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#0e0f10]">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="mt-1.5 w-full rounded-lg border border-[#e6e6ec] bg-white px-3 py-2 text-sm text-[#0e0f10] outline-none transition-all placeholder:text-[#7a7b7c] focus:border-[#ff5065] focus:ring-2 focus:ring-[#ff5065]/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#0e0f10]">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-1.5 w-full rounded-lg border border-[#e6e6ec] bg-white px-3 py-2 text-sm text-[#0e0f10] outline-none transition-all placeholder:text-[#7a7b7c] focus:border-[#ff5065] focus:ring-2 focus:ring-[#ff5065]/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#0e0f10]">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="mt-1.5 w-full rounded-lg border border-[#e6e6ec] bg-white px-3 py-2 text-sm text-[#0e0f10] outline-none transition-all placeholder:text-[#7a7b7c] focus:border-[#ff5065] focus:ring-2 focus:ring-[#ff5065]/15"
                  />
                </div>

                {error && (
                  <p className="rounded-lg border border-[#ff5065]/30 bg-[#ffe9eb] px-3 py-2 text-xs text-[#0e0f10]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#ff5065] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#ff5c35] disabled:opacity-50 cursor-pointer"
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

            <p className="mt-5 text-center text-xs text-[#666666]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-[#ff5065] hover:underline"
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
