"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";
import { resolveImageUrl } from "@portfoliobharat/util";

const navItems = [
  { href: "/research-area", label: "Research Area" },
  { href: "/projects", label: "Projects" },
  { href: "/research-group", label: "Research Group" },
  { href: "/publications", label: "Publications" },
  { href: "/professional-activities", label: "Awards and Professional Activity" },
  { href: "/talks-and-training-program", label: "Talk & Training Program" },
  { href: "/contact", label: "Contact" },
];

export interface NavbarProps {
  shortName?: string;
  iitkgpLogoUrl?: string;
  eurgLogoUrl?: string;
}

export default function Navbar({
  shortName = "Bharath H Aithal",
  iitkgpLogoUrl = "https://ik.imagekit.io/krishdheniya/images/alumni/iitkgp-logo.jpg",
  eurgLogoUrl = "https://ik.imagekit.io/krishdheniya/images/alumni/eurg-logo.png",
}: NavbarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const resolvedIitLogo = resolveImageUrl(iitkgpLogoUrl);
  const resolvedEurgLogo = resolveImageUrl(eurgLogoUrl);

  // Lock body scroll when sidebar is open, close on Escape or desktop resize
  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1280px)");
    const onMqChange = (e: MediaQueryListEvent) => {
      if (e.matches) setIsOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    mq.addEventListener("change", onMqChange);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      mq.removeEventListener("change", onMqChange);
    };
  }, [isOpen]);

  return (
    <>
      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/75 backdrop-blur">
        <div className="mx-auto flex w-full max-w-screen-2xl items-center justify-between gap-3 px-4 py-2 md:px-6 lg:px-8">

          {/* Left branding: IIT Kharagpur logo + Site wordmark */}
          <div className="flex shrink-0 items-center gap-3">
            {resolvedIitLogo && (
              <Link href="/" className="shrink-0" aria-label="Home">
                <div className="relative h-9 w-9">
                  <Image
                    src={resolvedIitLogo}
                    alt="IIT Kharagpur"
                    fill
                    sizes="36px"
                    className="object-contain"
                  />
                </div>
              </Link>
            )}

            <Link
              href="/"
              className="shrink-0 text-lg font-black tracking-tight text-slate-900 hover:text-sky-600"
              style={{ minHeight: "44px", display: "flex", alignItems: "center" }}
            >
              {shortName}
            </Link>
          </div>

          {/* Desktop nav — visible on desktop (xl: 1280px+) */}
          <nav className="hidden flex-1 flex-nowrap items-center justify-center gap-1 xl:flex 2xl:gap-1.5">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[13px] font-medium transition-colors 2xl:px-3.5 2xl:py-2 2xl:text-sm ${
                    isActive
                      ? "bg-sky-50 text-sky-600 font-semibold"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Hamburger — visible below xl */}
          <button
            onClick={() => setIsOpen(true)}
            className="hamburger-btn ml-auto flex items-center justify-center rounded-lg hover:bg-slate-100 xl:hidden"
            style={{
              width: "44px",
              height: "44px",
              visibility: isOpen ? "hidden" : "visible",
              pointerEvents: isOpen ? "none" : "auto",
            }}
            aria-label="Open navigation menu"
            aria-expanded={isOpen}
            aria-controls="mobile-sidebar"
            tabIndex={isOpen ? -1 : 0}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6 text-slate-700"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 6h16" />
              <path d="M4 12h16" />
              <path d="M4 18h16" />
            </svg>
          </button>

          {/* EURG logo — extreme right (desktop only) */}
          {resolvedEurgLogo && (
            <div className="relative hidden h-8 w-20 shrink-0 xl:block">
              <Image
                src={resolvedEurgLogo}
                alt="Energy and Urban Research Group"
                fill
                sizes="80px"
                className="object-contain object-right"
              />
            </div>
          )}
        </div>
      </header>

      {/* ── BACKDROP OVERLAY ── */}
      <div
        aria-hidden="true"
        onClick={() => setIsOpen(false)}
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm xl:hidden"
        style={{
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none",
          transition: "opacity 0.3s ease",
        }}
      />

      {/* ── SLIDE-IN DRAWER ── */}
      <div
        id="mobile-sidebar"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        inert={!isOpen ? true : undefined}
        className={`fixed left-0 top-0 z-50 flex h-full w-72 max-w-[85vw] flex-col justify-between overflow-y-auto bg-white shadow-2xl xl:hidden ${
          isOpen ? "visible" : "invisible"
        }`}
        style={{
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s ease-in-out",
        }}
      >
        <div>
          {/* Drawer header — logos + close button */}
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-3">
              {resolvedIitLogo && (
                <div className="relative h-8 w-8 shrink-0">
                  <Image
                    src={resolvedIitLogo}
                    alt="IIT Kharagpur"
                    fill
                    sizes="32px"
                    className="object-contain"
                  />
                </div>
              )}
              <Link
                href="/"
                onClick={() => setIsOpen(false)}
                className="text-xl font-black tracking-tight text-slate-900 hover:text-sky-600"
              >
                {shortName}
              </Link>
            </div>

            {/* THE ONLY CLOSE BUTTON */}
            <button
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center rounded-lg hover:bg-slate-100"
              style={{ width: "44px", height: "44px" }}
              aria-label="Close navigation menu"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-slate-600"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M18 6L6 18" />
                <path d="M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Nav links */}
          <nav className="flex flex-col gap-1 p-4" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center rounded-xl px-4 text-base font-medium ${
                    isActive
                      ? "bg-sky-50 text-sky-600"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                  style={{ minHeight: "48px" }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* EURG logo at bottom of mobile drawer */}
        {resolvedEurgLogo && (
          <div className="flex justify-center px-6 py-6 shrink-0">
            <div className="relative h-10 w-32">
              <Image
                src={resolvedEurgLogo}
                alt="Energy and Urban Research Group"
                fill
                sizes="128px"
                className="object-contain"
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
