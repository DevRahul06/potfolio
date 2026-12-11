"use client";

import { getApiErrorMessage } from "@/lib/getApiErrorMessage";
import { useState, useEffect } from "react";
import { useRouter }           from "next/navigation";
import { useLoginMutation }    from "@/store/api/portfolioApi";
import { useAppSelector }      from "@/store/hooks";
import { toast }               from "sonner";
import { Eye, EyeOff, Activity, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input }  from "@/components/ui/input";
import { Label }  from "@/components/ui/label";
import Link from "next/link";

export default function LoginPage() {
  const router              = useRouter();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const [login, { isLoading }] = useLoginMutation();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);

  // Already authenticated → send to dashboard
  useEffect(() => {
    if (isAuthenticated) router.replace("/admin-routes/dashboard");
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter your email and password");
      return;
    }
    try {
      await login({ email: email.trim(), password }).unwrap();
      toast.success("Welcome back!");
      router.replace("/admin-routes/dashboard");
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Invalid credentials"));
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#080808] px-4">

      {/* Subtle grid texture */}
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.011)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.011)_1px,transparent_1px)] bg-[size:72px_72px]" />

      <div className="relative w-full max-w-[360px]">
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-8 backdrop-blur-sm">

          {/* Logo mark */}
          <div className="mb-8 flex flex-col items-center gap-3 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.05]">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-base font-semibold text-white">Portfolio CMS</p>
              <p className="mt-0.5 text-xs text-zinc-600">Sign in to your dashboard</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-medium text-zinc-400">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="admin@yoursite.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="border-white/[0.08] bg-white/[0.03] text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-medium text-zinc-400">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  className="border-white/[0.08] bg-white/[0.03] pr-10 text-sm text-white placeholder:text-zinc-700 focus-visible:border-white/20 focus-visible:ring-0"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 transition-colors hover:text-zinc-300"
                >
                  {showPw
                    ? <EyeOff className="h-4 w-4" />
                    : <Eye    className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="mt-1 w-full bg-white text-sm font-semibold text-black hover:bg-zinc-100 disabled:opacity-50"
            >
              {isLoading
                ? <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </span>
                : "Sign In"
              }
            </Button>
          </form>

          <div className="mt-5 text-center">
            <Link
              href="/admin-routes/forgot-password"
              className="text-xs text-zinc-600 transition-colors hover:text-zinc-400"
            >
              Forgot your password?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}