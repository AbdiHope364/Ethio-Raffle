"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@raffle/shared";
import {
  Ticket,
  Trophy,
  BookOpen,
  Menu,
  X,
  Search,
  Globe,
  ChevronRight,
} from "lucide-react";

export default function Navbar() {
  const { language, setLanguage } = useI18n();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAmharic = language === "AM";

  const navLinks = [
    {
      href: "/",
      label: isAmharic ? "መነሻ" : "Home",
      icon: BookOpen,
    },
    {
      href: "/raffles",
      label: isAmharic ? "ዕጣዎች" : "Raffles",
      icon: Ticket,
    },
    {
      href: "/how-it-works",
      label: isAmharic ? "እንዴት ይሰራል" : "How It Works",
      icon: BookOpen,
    },
    {
      href: "/winners",
      label: isAmharic ? "አሸናፊዎች" : "Winners",
      icon: Trophy,
    },
    {
      href: "/seller/register",
      label: isAmharic ? "ሻጭ ይሁኑ" : "Become a Seller",
    },
    {
      href: "/agent",
      label: isAmharic ? "የወኪል ፖርታል" : "Agent Portal",
    },
  ];

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-[72px] w-full max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10 xl:px-14">

        {/* Brand */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center gap-2.5"
        >
          <div className="leading-tight">
            <div className="text-xl font-black tracking-tight text-slate-900">
              Ethio<span className="text-emerald-600">Luck</span>
            </div>
            <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">
              {isAmharic
                ? "የኢትዮጵያ ዲጂታል ዕጣ መድረክ"
                : "Ethiopia's Raffle Platform"}
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1">
            <Globe className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
            <button
              onClick={() => setLanguage("EN")}
              className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition ${
                !isAmharic
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage("AM")}
              className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition ${
                isAmharic
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              አማ
            </button>
          </div>

          <Link
            href="/track"
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Search className="h-4 w-4" />
            {isAmharic ? "ቲኬት ይከታተሉ" : "Track Ticket"}
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={() => setLanguage(isAmharic ? "EN" : "AM")}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700"
            aria-label="Change language"
          >
            {isAmharic ? "EN" : "አማ"}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl border border-slate-200 p-2.5 text-slate-700 transition hover:bg-slate-50"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <>
          <button
            aria-label="Close navigation menu"
            onClick={closeMobileMenu}
            className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
          />

          <div className="absolute left-0 right-0 top-full z-50 border-b border-slate-200 bg-white p-4 shadow-xl lg:hidden">
            <nav className="space-y-1">
              {navLinks.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className={`flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/track"
              onClick={closeMobileMenu}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <Search className="h-4 w-4" />
              {isAmharic ? "ቲኬት ይከታተሉ" : "Track Ticket"}
            </Link>
          </div>
        </>
      )}
    </header>
  );
}
