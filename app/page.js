
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

import logo from "../public/images/logo.png";

import {
  Eye,
  Activity,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Menu,
  X
} from "lucide-react";

const words = [
  "Government Networks",
  "Critical Infrastructure",
  "Digital Nepal"
];

// Typing animation
function TypingText() {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(words[0]);
  const [deleting, setDeleting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const update = () => setReducedMotion(media.matches);
    update();

    media.addEventListener("change", update);

    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const word = words[index];

    const timer = setTimeout(() => {
      if (!deleting && text === word) {
        setDeleting(true);
      } else if (deleting && text === "") {
        setDeleting(false);
        setIndex(prev => (prev + 1) % words.length);
      } else {
        setText(
          word.substring(
            0,
            text.length + (deleting ? -1 : 1)
          )
        );
      }
    }, !deleting && text === word ? 2500 : deleting ? 50 : 100);

    return () => clearTimeout(timer);

  }, [text, deleting, index, reducedMotion]);

  return (
    <span className="mt-3 block min-h-[2.5em] lg:min-h-[1.3em]">

      <span className="sr-only">
        Government Networks in Nepal
      </span>

      <span
        aria-hidden="true"
        style={{
          color: "#C084FC",
          backgroundImage:
            "linear-gradient(90deg, #C084FC, #818CF8, #60A5FA)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          WebkitTextFillColor: "transparent"
        }}
      >
        {reducedMotion ? words[0] : text}
      </span>

      {!reducedMotion && (
        <span
          aria-hidden="true"
          className="ml-1 animate-pulse font-light text-purple-400"
        >
          |
        </span>
      )}

    </span>
  );
}

export default function Home() {

  const [menuOpen, setMenuOpen] = useState(false);

  const navigation = [
    { name: "Overview", href: "#overview" },
    { name: "How it works", href: "#features" },
    { name: "About", href: "#about" }
  ];

  const features = [
    {
      icon: Eye,
      title: "Detect",
      color: "#60A5FA",
      text: "Monitor live server activity and identify suspicious security indicators."
    },
    {
      icon: Activity,
      title: "Analyse",
      color: "#C084FC",
      text: "Perform multi-source behavioural analysis and intelligent risk classification."
    },
    {
      icon: ShieldAlert,
      title: "Respond",
      color: "#818CF8",
      text: "Support controlled automated responses with ethical guardrails and administrator approval."
    }
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#07070D] text-white">

      {/* ================= HERO ================= */}

      <div
        id="overview"
        className="relative flex min-h-screen flex-col"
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

        {/* ================= NAVBAR ================= */}

        <header
          className="relative z-30 mx-auto flex w-full
          max-w-7xl items-center justify-between
          gap-3 px-4 py-5 sm:px-8 lg:px-12"
        >

          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2">

            <Image
              src={logo}
              alt="ZYNX Cyber Defence"
              width={80}
              height={80}
              priority
              unoptimized
              className="h-10 w-auto object-contain
              sm:h-14 lg:h-16"
            />

            <span className="text-lg font-bold tracking-widest sm:text-xl">
              ZYNX
            </span>

          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-10 lg:flex">

            {navigation.map(item => (
              <a
                key={item.name}
                href={item.href}
                className="text-sm font-medium text-gray-300
                transition-colors hover:text-purple-400"
              >
                {item.name}
              </a>
            ))}

          </nav>

          {/* Login and Menu */}
          <div className="flex items-center gap-3">

            <Link
              href="/login"
              className="rounded-md px-5 py-2.5
              text-sm font-semibold text-white
              transition hover:opacity-80 sm:px-7"
              style={{
                background:
                  "linear-gradient(110deg, #7C3AED, #2563EB)"
              }}
            >
              Login
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className="rounded-md border border-white/20
              p-2.5 lg:hidden"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

          </div>

          {/* Mobile Navigation */}
          {menuOpen && (
            <nav
              id="mobile-navigation"
              className="absolute left-4 right-4 top-full
              flex flex-col gap-2 rounded-xl
              border border-purple-500/20
              bg-[#10101C] p-4 lg:hidden"
            >

              {navigation.map(item => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-4 py-3
                  text-sm text-gray-300
                  hover:bg-purple-500/10"
                >
                  {item.name}
                </a>
              ))}

            </nav>
          )}

        </header>

        {/* ================= HERO CONTENT ================= */}

        <section
          className="mx-auto flex w-full max-w-7xl
          flex-1 flex-col items-center justify-center
          px-5 py-16 text-center sm:px-8 lg:py-24"
        >

          {/* Framework Label */}
          <div
            className="mb-10 inline-flex items-center gap-3
            rounded-md border border-purple-500/20
            bg-white/5 px-4 py-3 text-xs sm:text-sm"
          >
            <Sparkles size={18} className="shrink-0 text-purple-400" />

            Intelligent Cyber Defence Framework

          </div>

          {/* Main Heading */}
          <h1
            className="w-full max-w-6xl
            text-[clamp(2rem,5.2vw,4.75rem)]
            font-extrabold leading-tight tracking-tight"
          >

            Intelligent Cyber Defence for

            <TypingText />

          </h1>

          {/* Description */}
          <p
            className="mt-8 max-w-2xl text-sm
            leading-relaxed text-gray-400
            sm:text-base md:text-lg"
          >
            An intelligent ransomware detection and automated
            response framework with SQL injection monitoring,
            multi-source behavioural analysis and ethical guardrails
            designed for Nepal&apos;s government infrastructure.
          </p>

          {/* Login Button */}
          <Link
            href="/login"
            className="mt-10 inline-flex items-center
            justify-center gap-3 rounded-md px-8 py-4
            text-sm font-semibold text-white
            transition-all duration-300
            hover:shadow-[0_0_30px_rgba(139,92,246,0.4)]
            motion-safe:hover:-translate-y-1 sm:text-base"
            style={{
              background:
                "linear-gradient(110deg, #7C3AED, #2563EB)"
            }}
          >

            Login to Console

            <ArrowRight size={20} />

          </Link>

          {/* Tagline */}
          <p
            className="mt-14 font-mono text-[10px]
            tracking-widest text-gray-400 sm:text-xs"
          >
            DETECT • ANALYSE • RESPOND
          </p>

        </section>

      </div>

      {/* ================= FEATURES ================= */}

      <section
        id="features"
        className="border-t border-white/10
        px-5 py-16 sm:px-8 lg:py-24"
      >

        <div className="mx-auto max-w-6xl">

          <div className="mb-12 text-center">

            <p className="text-xs tracking-widest text-purple-400">
              OUR CAPABILITIES
            </p>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Intelligent Security Operations
            </h2>

            <p className="mt-4 text-sm text-gray-400 sm:text-base">
              Threat detection, behavioural analysis and controlled response.
            </p>

          </div>

          {/* Feature Cards */}
          <div
            className="grid grid-cols-1 gap-5
            sm:grid-cols-2 lg:grid-cols-3"
          >

            {features.map(({ icon: Icon, title, color, text }) => (

              <div
                key={title}
                className="rounded-xl border border-white/10
                bg-[#10101C] p-6 transition-all duration-300
                hover:border-purple-500/40
                motion-safe:hover:-translate-y-1 sm:p-8"
              >

                <div
                  className="flex h-12 w-12 items-center
                  justify-center rounded-lg"
                  style={{
                    color: color,
                    backgroundColor: `${color}15`
                  }}
                >
                  <Icon size={24} />
                </div>

                <h3 className="mt-5 text-xl font-semibold">
                  {title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-gray-400">
                  {text}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* ================= ABOUT ================= */}

      <section
        id="about"
        className="border-t border-white/10
        px-5 py-16 text-center sm:px-8 lg:py-24"
      >

        <div className="mx-auto max-w-3xl">

          <h2 className="text-3xl font-bold sm:text-4xl">
            About ZYNX
          </h2>

          <p className="mt-6 leading-relaxed text-gray-400">
            ZYNX is a cybersecurity research framework designed
            to support intelligent ransomware detection,
            multi-source security monitoring and ethical automated
            response for government networks in Nepal.
          </p>

        </div>

      </section>

      {/* ================= FOOTER ================= */}

      <footer className="border-t border-white/10 px-5 py-8">

        <div
          className="mx-auto flex max-w-6xl flex-col
          items-center justify-between gap-4
          text-center sm:flex-row"
        >

          <span className="font-bold tracking-widest">
            ZYNX
          </span>

          <p className="text-xs text-gray-400">
            ZYNX — Intelligent Cyber Defence Framework
          </p>

        </div>

      </footer>

    </main>
  );
}
