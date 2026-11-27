"use client";

import { useState } from "react";
import TopBar from "./TopBar";
import NavBar, { MobileMenu } from "./NavBar";
import MiddleBar from "./Middlebar";
import Logo from "./Logo";
import { Lang, useLanguage } from "@/providers/LanguageContext";

const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "ar", label: "العربية" },
];

const Header = () => {
  const [open, setOpen] = useState(false);
  const { t, lang, setLang } = useLanguage();

  return (
    <header className="sticky top-0 z-50 bg-black text-white">
      <div className="flex items-stretch">
        <Logo onClick={() => setOpen(false)} />

        {/* Desktop: TopBar / MiddleBar (has its own language switcher) / NavBar */}
        <div className="hidden min-w-0 flex-1 flex-col xl:flex">
          <TopBar />
          <MiddleBar />
          <NavBar />
        </div>

        {/* Mobile / tablet: language switcher + burger */}
        <div className="ms-auto me-4 flex items-center gap-3 xl:hidden">
          <div className="flex items-center gap-1 rounded-full border border-white/20 p-1 text-[11px] font-semibold uppercase tracking-wider rtl:tracking-normal">
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                aria-pressed={lang === l.code}
                className={`cursor-pointer rounded-full px-3 py-1.5 transition-colors ${
                  lang === l.code
                    ? "bg-[#FFD700] text-white"
                    : "text-white/80 hover:text-[#FFD700]"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid size-11 cursor-pointer place-items-center rounded-md border border-white/20"
          >
            <span className="text-xl leading-none">{open ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>

      <MobileMenu open={open} onNavigate={() => setOpen(false)} />
    </header>
  );
};

export default Header;
