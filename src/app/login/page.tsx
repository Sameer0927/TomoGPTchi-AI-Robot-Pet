"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type AuthMode = "login" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function redirectIfAuthenticated() {
      const { data } = await supabase.auth.getSession();
      if (!isCancelled && data.session) {
        router.replace("/");
      }
    }

    redirectIfAuthenticated();

    return () => {
      isCancelled = true;
    };
  }, [router]);

  function handleModeChange(nextMode: AuthMode) {
    if (nextMode === mode) {
      return;
    }
    setMode(nextMode);
    setError(null);
    setNotice(null);
    setConfirmPassword("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setError("Please enter your pilot email address.");
      return;
    }

    if (!password) {
      setError("Please enter your access passcode.");
      return;
    }

    if (mode === "signup") {
      if (password.length < 6) {
        setError("Passcode must be at least 6 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passcodes do not match. Verify and try again.");
        return;
      }
    }

    setIsLoading(true);
    try {
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (signInError) {
          setError(signInError.message);
          return;
        }

        router.push("/");
        router.refresh();
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        router.push("/");
        router.refresh();
        return;
      }

      setNotice(
        "Unit registered. Check your inbox to verify your email, then log in to initialize your TomoGPTchi."
      );
      setMode("login");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("Neural link interrupted. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleJudgeDemoLogin() {
    if (isLoading || isDemoLoading) {
      return;
    }
    setError(null);
    setNotice(null);
    setIsDemoLoading(true);
    try {
      const { error: demoError } = await supabase.auth.signInWithPassword({
        email: "judge@tomogptchi.app",
        password: "TomoJudge2026!",
      });
      if (demoError) {
        setError(demoError.message);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Demo neural link interrupted. Please try again.");
    } finally {
      setIsDemoLoading(false);
    }
  }

  const isSignup = mode === "signup";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAF6F0] px-4 py-12 text-[#1E1A16]">
      {/* Warm creamy studio backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(168,150,128,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(168,150,128,0.08)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_85%)]" />
        <div className="absolute -top-36 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-teal-200/35 blur-3xl" />
        <div className="absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-amber-200/35 blur-3xl" />
      </div>

      <section className="relative z-10 w-full max-w-md">
        <div className="relative overflow-hidden rounded-3xl border border-[#E6DDD0] bg-[#FFFDF9]/95 p-7 shadow-[0_18px_44px_-12px_rgba(62,46,30,0.14)] backdrop-blur-xl sm:p-8">
          {/* Top warm accent hairline */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-400/70 via-amber-300/70 to-teal-400/70"
          />

          {/* Brand header */}
          <div className="mb-7 flex flex-col items-center text-center">
            <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50 to-emerald-100/70 shadow-[0_8px_20px_-6px_rgba(13,148,136,0.22)]">
              <Bot className="h-8 w-8 text-teal-700" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 shadow-sm"
              />
            </div>

            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-teal-800 uppercase">
              <Sparkles className="h-3 w-3 text-teal-600" aria-hidden="true" />
              <span>Neural Link // Ready</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#1E1A16] sm:text-3xl">
              TomoGPTchi
            </h1>
            <p className="mt-1 text-sm text-[#786E62]">
              AI Robot Pet Companion Studio
            </p>
          </div>

          {/* Mode switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="mb-6 grid grid-cols-2 rounded-2xl border border-[#E6DDD0] bg-[#F3ECE1] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isSignup}
              onClick={() => handleModeChange("login")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                !isSignup
                  ? "border border-[#E6DDD0] bg-white text-[#1E1A16] shadow-sm"
                  : "text-[#786E62] hover:text-[#1E1A16]"
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSignup}
              onClick={() => handleModeChange("signup")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                isSignup
                  ? "border border-[#E6DDD0] bg-white text-[#1E1A16] shadow-sm"
                  : "text-[#786E62] hover:text-[#1E1A16]"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Status banners */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-900"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span>{notice}</span>
            </div>
          )}

          {/* Auth form */}
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block font-mono text-xs font-semibold tracking-wider text-[#4A4238] uppercase"
              >
                Pilot Email
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9C8F7E]"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="commander@tomogptchi.ai"
                  disabled={isLoading}
                  className="w-full rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] py-2.5 pr-4 pl-10 text-sm text-[#1E1A16] placeholder-[#9C8F7E] transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block font-mono text-xs font-semibold tracking-wider text-[#4A4238] uppercase"
              >
                Access Passcode
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9C8F7E]"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    isSignup ? "Minimum 6 characters" : "Enter your passcode"
                  }
                  disabled={isLoading}
                  className="w-full rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] py-2.5 pr-11 pl-10 text-sm text-[#1E1A16] placeholder-[#9C8F7E] transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide passcode" : "Show passcode"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-[#786E62] transition hover:text-teal-700 focus:ring-2 focus:ring-teal-500/30 focus:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {isSignup && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="mb-1.5 block font-mono text-xs font-semibold tracking-wider text-[#4A4238] uppercase"
                >
                  Confirm Passcode
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9C8F7E]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-confirm-password"
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your passcode"
                    disabled={isLoading}
                    className="w-full rounded-xl border border-[#DFD5C7] bg-[#FBF8F3] py-2.5 pr-4 pl-10 text-sm text-[#1E1A16] placeholder-[#9C8F7E] transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || isDemoLoading}
              className="group mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(13,148,136,0.45)] transition hover:brightness-105 focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-[#FAF6F0] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>
                    {isSignup ? "Initializing Unit..." : "Authenticating..."}
                  </span>
                </>
              ) : (
                <>
                  <span>
                    {isSignup ? "Create Companion Link" : "Engage Neural Link"}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </form>

          {/* Instant Judge Demo Account */}
          <div className="mt-4">
            <div className="relative my-3 flex items-center">
              <div className="grow border-t border-[#E6DDD0]" />
              <span className="mx-3 shrink font-mono text-[10px] font-semibold tracking-widest text-[#786E62] uppercase">
                Quick Evaluation
              </span>
              <div className="grow border-t border-[#E6DDD0]" />
            </div>
            <button
              type="button"
              onClick={handleJudgeDemoLogin}
              disabled={isLoading || isDemoLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 shadow-sm transition hover:border-amber-400 hover:bg-amber-100/80 focus:ring-2 focus:ring-amber-400/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isDemoLoading ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Launching Judge Demo...</span>
                </>
              ) : (
                <>
                  <Zap
                    className="h-4 w-4 text-amber-600"
                    aria-hidden="true"
                  />
                  <span>Instant Judge Demo Login</span>
                </>
              )}
            </button>
          </div>

          {/* Footer */}
          <div className="mt-6 border-t border-[#EAE2D6] pt-5 text-center">
            <p className="text-xs text-[#786E62]">
              {isSignup
                ? "Already synced with a robot unit?"
                : "New pilot joining the deck?"}{" "}
              <button
                type="button"
                onClick={() =>
                  handleModeChange(isSignup ? "login" : "signup")
                }
                className="font-semibold text-teal-700 transition hover:text-teal-800 hover:underline"
              >
                {isSignup ? "Log in instead" : "Register new unit"}
              </button>
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#786E62]">
              <ShieldCheck
                className="h-3.5 w-3.5 text-cyan-500/80"
                aria-hidden="true"
              />
              <span>ENCRYPTED SUPABASE AUTH PROTOCOL</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
