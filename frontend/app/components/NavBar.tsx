"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaEnvelope, FaPhone } from "react-icons/fa6";
import { CONTACT } from "./TopBar";
import { QUOTE, SocialIcon, useSocials, UTILITY } from "./Middlebar";
import ThemeBtn from "./ThemeBtn";
import { TKey, useLanguage } from "@/providers/LanguageContext";
import { useGetSettingsQuery } from "@/store/settingApi";

const NAV: { name: string; key: TKey; href: string }[] = [
  { name: "Home", key: "nav.home", href: "/" },
  { name: "Location", key: "nav.location", href: "/location" },
  { name: "Projects", key: "nav.projects", href: "/projects" },
  { name: "Developers", key: "nav.developers", href: "/developers" },
  { name: "Services", key: "nav.services", href: "/services" },
  { name: "About Us", key: "nav.about", href: "/about" },
  { name: "Contact Us", key: "nav.contact", href: "/contact" },
];

const gold = "hover:text-[#FFD700]";

type Obj = Record<string, unknown>;

/* Plain string from a string or a bilingual { en, ar } value */
const toText = (v: unknown, lang: string, depth = 0): string => {
  if (typeof v === "string") return v.trim();
  if (typeof v === "number") return String(v);
  if (!v || typeof v !== "object" || Array.isArray(v) || depth > 2) return "";
  const o = v as Obj;
  return toText(
    o[lang] ?? o.en ?? o.ar ?? Object.values(o)[0],
    lang,
    depth + 1,
  );
};

// false on the server and during hydration, true afterwards
const subscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

const useActive = () => {
  const pathname = usePathname();
  return (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
};

/* Desktop row */
const NavBar = () => {
  const isActive = useActive();
  const { t } = useLanguage();

  return (
    <nav
      aria-label="Main"
      className="flex h-16 items-stretch justify-start gap-12 bg-[#1E1B6B] px-8"
    >
      {NAV.map(({ href, key }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`group relative flex items-center whitespace-nowrap text-xs font-medium uppercase tracking-widest rtl:tracking-normal transition-colors ${gold} ${
              active ? "text-[#FFD700]" : "text-white"
            }`}
          >
            {t(key)}
            <span
              className={`absolute inset-x-0 bottom-0 h-0.5 origin-left rtl:origin-right bg-[#FFD700] transition-transform duration-300 ${
                active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
};

/* Mobile / tablet slide-down menu */
export const MobileMenu = ({
  open,
  onNavigate,
}: {
  open: boolean;
  onNavigate: () => void;
}) => {
  const isActive = useActive();
  const { t, lang } = useLanguage();
  const socials = useSocials();
  const { data } = useGetSettingsQuery();
  const isClient = useIsClient();

  // ignore settings until hydration is done, so server and client text match
  const settings = (
    isClient ? (Array.isArray(data) ? data[0] : data) : undefined
  ) as Obj | undefined;
  const email = toText(settings?.mail, lang) || CONTACT.email;
  const phone = toText(settings?.mobileNo, lang) || CONTACT.phone;

  const contacts = [
    { href: `mailto:${email}`, text: email, Icon: FaEnvelope },
    {
      href: `tel:${phone.replace(/\s/g, "")}`,
      text: phone,
      Icon: FaPhone,
    },
  ];

  return (
    <div
      className={`overflow-hidden border-t border-white/10 bg-[#1E1B6B] text-white transition-all duration-300 xl:hidden ${
        open ? "max-h-[85dvh] opacity-100" : "invisible max-h-0 opacity-0"
      }`}
    >
      <div className="max-h-[85dvh] overflow-y-auto p-4 sm:p-6">
        <div className="grid gap-2 sm:grid-cols-2">
          {NAV.map(({ href, key }) => (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`rounded-lg border px-4 py-3.5 text-xs font-medium uppercase tracking-widest rtl:tracking-normal transition ${
                isActive(href)
                  ? "border-[#FFD700]/60 bg-[#FFD700]/10 text-[#FFD700]"
                  : `border-white/10 text-white/85 hover:border-[#FFD700]/40 ${gold}`
              }`}
            >
              {t(key)}
            </Link>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {UTILITY.map(({ href, key }) => (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`rounded-full border border-white/15 px-4 py-2 text-[11px] uppercase tracking-wider rtl:tracking-normal text-white/80 hover:border-[#FFD700] ${gold}`}
            >
              {t(key)}
            </Link>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 text-sm">
          {contacts.map(({ href, text, Icon }) => (
            <a
              key={href}
              href={href}
              className={`flex items-center gap-3 text-white/85 ${gold}`}
            >
              <Icon className="text-[#FFD700]" /> {text}
            </a>
          ))}

          {socials.length > 0 && (
            <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-gray-300 bg-gray-300">
              {socials.map((social, i) => (
                <a
                  key={`${social.name}-${i}`}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className="flex h-14 items-center justify-center bg-white text-[#111] transition-colors duration-300 hover:bg-[#FFD700]/10 hover:text-[#FFD700]"
                >
                  <SocialIcon {...social} variant="menu" />
                </a>
              ))}
            </div>
          )}

          <ThemeBtn
            text={t(QUOTE.key)}
            url={QUOTE.href}
            className="group flex h-13 w-full min-w-0 items-center justify-center gap-3 rounded-xl bg-linear-to-r from-[#FFD700] via-[#FFDF40] to-[#FFC107] px-8 text-sm font-bold text-[#1E1B6B] shadow-[0_8px_25px_rgba(255,215,0,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(255,215,0,0.4)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-56"
          />
        </div>
      </div>
    </div>
  );
};

export default NavBar;
