
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import logo from "../../public/images/logo.png";

import {
  ShieldCheck,
  LockKeyhole,
  User,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Loader2
} from "lucide-react";

export default function Login() {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Login functionality
  async function handleLogin(e) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          username,
          password
        })
      });

      if (response.ok) {
        window.location.href = "/dashboard";
        return;
      }

      setError("Unable to sign in. Please check your credentials.");

    } catch (error) {

      setError("Unable to connect. Please try again.");

    } finally {

      setLoading(false);

    }
  }

  return (
    <main
      className="relative flex min-h-screen flex-col
      items-center justify-center overflow-hidden
      px-4 py-24 text-white sm:px-6"
      style={{
        background: `
          radial-gradient(
            ellipse at bottom left,
            rgba(124, 58, 237, 0.22),
            transparent 50%
          ),
          radial-gradient(
            ellipse at bottom right,
            rgba(37, 99, 235, 0.22),
            transparent 50%
          ),
          #07070D
        `
      }}
    >

      {/* Back to Homepage */}
      <Link
        href="/"
        className="absolute left-5 top-6 inline-flex
        items-center gap-2 text-sm text-gray-400
        transition hover:text-purple-400
        sm:left-10 sm:top-10"
      >
        <ArrowLeft size={18} />

        Back to Home

      </Link>

      {/* Login Card */}
      <div
        className="w-full max-w-[440px]
        rounded-2xl border border-purple-500/20
        bg-[#10101C] p-6 shadow-2xl sm:p-9"
      >

        {/* Logo and Admin Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3">

          <Image
            src={logo}
            alt="ZYNX Cyber Defence"
            width={80}
            height={80}
            priority
            unoptimized
            className="h-16 w-auto object-contain"
          />

          <span
            className="inline-flex items-center gap-2
            rounded-full border border-purple-500/30
            bg-purple-500/10 px-3 py-1.5
            text-[10px] font-medium text-purple-400"
          >

            <ShieldCheck size={14} />

            ADMIN ACCESS

          </span>

        </div>

        {/* Login Heading */}
        <div className="mt-6">

          <h1 className="text-2xl font-extrabold sm:text-3xl">

            Welcome to{" "}

            <span className="gradient-text">
              ZYNX
            </span>

          </h1>

          <p className="mt-3 text-sm leading-relaxed text-gray-400">

            Sign in to access the intelligent
            cyber defence console.

          </p>

        </div>

        {/* Login Form */}
        <form
          onSubmit={handleLogin}
          className="mt-8 space-y-5"
        >

          {/* Username */}
          <div>

            <label
              htmlFor="username"
              className="mb-2 block text-sm
              font-medium text-gray-300"
            >

              Username

            </label>

            <div className="relative">

              <User
                size={18}
                className="pointer-events-none absolute
                left-4 top-1/2 -translate-y-1/2
                text-gray-500"
              />

              <input
                id="username"
                name="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                autoComplete="username"
                required
                disabled={loading}
                className="w-full rounded-lg
                border border-white/10 bg-[#181827]
                py-3.5 pl-11 pr-4 text-sm text-white
                outline-none transition
                placeholder:text-gray-500
                focus:border-purple-500
                focus:ring-2 focus:ring-purple-500/20"
              />

            </div>

          </div>

          {/* Password */}
          <div>

            <label
              htmlFor="password"
              className="mb-2 block text-sm
              font-medium text-gray-300"
            >

              Password

            </label>

            <div className="relative">

              <LockKeyhole
                size={18}
                className="pointer-events-none absolute
                left-4 top-1/2 -translate-y-1/2
                text-gray-500"
              />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                disabled={loading}
                className="w-full rounded-lg
                border border-white/10 bg-[#181827]
                py-3.5 pl-11 pr-12 text-sm text-white
                outline-none transition
                placeholder:text-gray-500
                focus:border-purple-500
                focus:ring-2 focus:ring-purple-500/20"
              />

              {/* Show or Hide Password */}
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                className="absolute right-4 top-1/2
                -translate-y-1/2 text-gray-500
                transition hover:text-purple-400"
              >

                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}

              </button>

            </div>

          </div>

          {/* Error Message */}
          {error && (

            <div
              role="alert"
              className="rounded-lg border border-red-500/20
              bg-red-500/10 p-3 text-xs text-red-400"
            >

              {error}

            </div>

          )}

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center
            justify-center gap-3 rounded-lg
            py-3.5 text-sm font-semibold text-white
            transition-all duration-300
            hover:shadow-[0_0_30px_rgba(139,92,246,0.4)]
            disabled:cursor-not-allowed
            disabled:opacity-60"
            style={{
              background:
                "linear-gradient(110deg, #7C3AED, #2563EB)"
            }}
          >

            {loading ? (

              <>
                <Loader2
                  size={18}
                  className="animate-spin motion-reduce:animate-none"
                />

                Signing in...
              </>

            ) : (

              <>
                Sign In

                <ArrowRight size={18} />
              </>

            )}

          </button>

        </form>

        {/* Security Information */}
        <div className="mt-7 border-t border-white/10 pt-5">

          <div className="flex items-center justify-center gap-2">

            <LockKeyhole
              size={14}
              className="text-purple-400"
            />

            <p className="text-xs text-gray-400">

              Authorised administrators only

            </p>

          </div>

        </div>

      </div>

      {/* Footer */}
      <p
        className="mt-8 text-center text-[10px]
        tracking-wide text-gray-500 sm:text-xs"
      >

      

      </p>

    </main>
  );
}
