"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { loginAdminAction } from "./actions";

export default function AdminLoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    null
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-5">
      <div className="w-full max-w-md bg-white border border-foreground/10 p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="font-serif text-xl font-semibold tracking-[0.22em] uppercase">
              CYNWEAR
            </span>
            <span className="bg-camel/15 text-camel text-[9px] font-semibold tracking-[0.16em] uppercase px-2 py-0.5">
              ADMIN
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-normal text-foreground">
            Store Management
          </h1>
          <p className="text-xs text-foreground/60 mt-1.5">
            Enter your admin password to manage products and variants.
          </p>
        </div>

        <form action={formAction} className="space-y-5">
          <div>
            <label
              htmlFor="password"
              className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-foreground mb-2"
            >
              ADMIN PASSWORD
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoFocus
                placeholder="••••••••••••"
                className="w-full border border-foreground/20 pl-4 pr-11 py-3 text-sm text-foreground focus:outline-none focus:border-foreground"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-foreground/45 hover:text-foreground transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {state?.error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 px-3.5 py-2.5">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-foreground text-background text-[11px] font-semibold tracking-[0.18em] uppercase py-4 hover:bg-espresso transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isPending ? "SIGNING IN..." : "SIGN IN TO DASHBOARD"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-foreground/10 text-center">
          <Link
            href="/"
            className="text-[10px] font-medium tracking-[0.16em] uppercase text-foreground/55 hover:text-foreground transition-colors"
          >
            ← BACK TO LIVE STORE
          </Link>
        </div>
      </div>
    </main>
  );
}
