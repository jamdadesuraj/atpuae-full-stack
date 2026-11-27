"use client";

import { Fragment, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import type { IconType } from "react-icons";

import {
  FaFacebookF,
  FaGlobe,
  FaInstagram,
  FaLinkedinIn,
  FaSnapchat,
  FaTelegram,
  FaThreads,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

import ThemeBtn from "./ThemeBtn";
import { Lang, TKey, useLanguage } from "@/providers/LanguageContext";
import { useGetSettingsQuery } from "@/store/settingApi";

/* ------------------------ Utility Links ------------------------ */

export const UTILITY: {
  name: string;
  key: TKey;
  href: string;
}[] = [
  { name: "Why ATP?", key: "top.whyAtp", href: "/why-atp" },
  { name: "FAQ's", key: "top.faqs", href: "/faq" },
  { name: "Our Team", key: "top.ourTeam", href: "/our-team" },
];

/* ------------------------ Social Types ------------------------ */

export type Social = {
  name: string;
  href: string;
  Icon?: IconType;
  img?: string;
  box?: string;
  menuBox?: string;
};

/* ------------------------ Platform Configuration ------------------------ */

type Platform = {
  name: string;
  match: RegExp;
  Icon?: IconType;
  img?: string;
  box?: string;
  menuBox?: string;
};

/* Social icons first, image logos afterward */

const PLATFORMS: Platform[] = [
  // Social Media
  { name: "Facebook", match: /facebook|^fb$/, Icon: FaFacebookF },
  { name: "Instagram", match: /instagram|insta/, Icon: FaInstagram },
  { name: "TikTok", match: /tiktok/, Icon: FaTiktok },
  { name: "Threads", match: /threads?/, Icon: FaThreads },
  {
    name: "X",
    match: /^x$|^x(url|link)|twitter/,
    Icon: FaXTwitter,
  },
  { name: "LinkedIn", match: /linkedin/, Icon: FaLinkedinIn },
  { name: "YouTube", match: /youtube/, Icon: FaYoutube },
  { name: "WhatsApp", match: /whatsapp/, Icon: FaWhatsapp },
  { name: "Snapchat", match: /snapchat/, Icon: FaSnapchat },
  { name: "Telegram", match: /telegram/, Icon: FaTelegram },

  // Image-based logos
  {
    name: "Dubizzle",
    match: /dubizzle/,
    img: "/img/icons/s1.png",
    box: "h-5 w-20",
    menuBox: "h-6 w-24",
  },
  {
    name: "Bayut",
    match: /bayut/,
    img: "/img/icons/s2.png",
    box: "h-5 w-20",
    menuBox: "h-6 w-24",
  },
];

/* ------------------------ Helpers ------------------------ */

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj =>
  !!v && typeof v === "object" && !Array.isArray(v);

/* Extract plain text from strings or bilingual objects */

const toText = (v: unknown, lang: string, depth = 0): string => {
  if (typeof v === "string") return v.trim();

  if (typeof v === "number") return String(v);

  if (!isObj(v) || depth > 2) return "";

  return toText(
    v[lang] ?? v.en ?? v.ar ?? Object.values(v)[0],
    lang,
    depth + 1,
  );
};

/* Normalize URLs */

const normalizeUrl = (v: string) => {
  const url = v.trim();

  if (!url) return "";

  return /^(https?:)?\/\//i.test(url) ? url : `https://${url}`;
};

/* Validate URLs */

const looksLikeUrl = (v: string) =>
  /[./]/.test(v) && !/^(mailto|tel):/i.test(v) && !/\s/.test(v);

/* Normalize platform names */

const letters = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

/* Find matching platform */

const findPlatform = (key: string) =>
  PLATFORMS.find((p) => p.match.test(letters(key)));

/* Build social item */

const build = (name: string, rawUrl: string, img?: string): Social | null => {
  const url = rawUrl.trim();

  if (!url || !looksLikeUrl(url)) return null;

  const platform = findPlatform(name);

  return {
    name: platform?.name ?? (name || "Link"),
    href: normalizeUrl(url),

    Icon: platform?.Icon ?? (platform?.img || img ? undefined : FaGlobe),

    img: img || platform?.img,

    box: platform?.box,
    menuBox: platform?.menuBox,
  };
};

/* ------------------------ Settings Groups ------------------------ */

const GROUP_KEYS = [
  "socials",
  "socialLinks",
  "socialMedia",
  "socialMediaLinks",
];

/* ------------------------ Parse Social Links ------------------------ */

export const parseSocials = (
  settings: Obj | undefined,
  lang: string,
): Social[] => {
  if (!settings) return [];

  const out: Social[] = [];

  for (const groupKey of GROUP_KEYS) {
    const group = settings[groupKey];

    // Array format
    if (Array.isArray(group)) {
      for (const item of group) {
        if (!isObj(item)) continue;

        const name = toText(
          item.name ??
            item.platform ??
            item.title ??
            item.label ??
            item.key ??
            item.type,
          lang,
        );

        const url = toText(item.url ?? item.link ?? item.href, lang);

        const rawImg = toText(item.img ?? item.icon ?? item.logo, lang);

        const img =
          /^(https?:)?\/\//i.test(rawImg) || /^\/[^/]/.test(rawImg)
            ? rawImg
            : undefined;

        const social = build(name, url, img);

        if (social) out.push(social);
      }
    }

    // Object format
    else if (isObj(group)) {
      for (const [key, value] of Object.entries(group)) {
        const social = build(key, toText(value, lang));

        if (social) out.push(social);
      }
    }
  }

  // Flat settings format
  for (const [key, value] of Object.entries(settings)) {
    if (GROUP_KEYS.includes(key)) continue;

    if (typeof value !== "string") continue;

    if (!findPlatform(key)) continue;

    const social = build(key, value);

    if (social) out.push(social);
  }

  // Remove duplicate URLs
  const seen = new Set<string>();

  const unique = out.filter((social) => {
    if (seen.has(social.href)) return false;

    seen.add(social.href);

    return true;
  });

  // Social icons first, image logos afterward
  return unique.sort((a, b) => {
    const aIsImage = !a.Icon;
    const bIsImage = !b.Icon;

    return Number(aIsImage) - Number(bIsImage);
  });
};

/* ------------------------ Hydration helper ------------------------ */

// false on the server and during hydration, true afterwards
const subscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

/* ------------------------ Dynamic Social Hook ------------------------ */

export const useSocials = (): Social[] => {
  const { lang } = useLanguage();
  const { data } = useGetSettingsQuery();
  const isClient = useIsClient();

  // empty on the server and during hydration, so the HTML matches
  if (!isClient) return [];

  const settings = (Array.isArray(data) ? data[0] : data) as Obj | undefined;

  return parseSocials(settings, lang);
};

/* ------------------------ Quote Configuration ------------------------ */

export const QUOTE: {
  text: string;
  key: TKey;
  href: string;
} = {
  text: "Get A Quote",
  key: "top.getQuote",
  href: "/contact",
};

/* ------------------------ Languages ------------------------ */

const LANGS: {
  code: Lang;
  label: string;
}[] = [
  { code: "en", label: "EN" },
  { code: "ar", label: "العربية" },
];

/* ------------------------ Social Icon Component ------------------------ */

export const SocialIcon = ({
  Icon,
  img,
  name,
  box = "h-5 w-20",
  menuBox = "h-6 w-24",
  variant = "bar",
}: Social & { variant?: "bar" | "menu" }) => {
  // Render social media icon
  if (Icon) {
    return <Icon size={variant === "menu" ? 20 : 16} className="shrink-0" />;
  }

  // Render image logo
  if (!img) return null;

  return (
    <span
      className={`relative block shrink-0 ${
        variant === "menu" ? menuBox : box
      }`}
    >
      <Image
        src={img}
        alt={name}
        fill
        sizes="95px"
        className="object-contain"
      />
    </span>
  );
};

/* ------------------------ Separator ------------------------ */

const Sep = () => (
  <span aria-hidden="true" className="h-3.5 w-px shrink-0 bg-black/10" />
);

/* ------------------------ Middle Bar ------------------------ */

const MiddleBar = () => {
  const { t, lang, setLang } = useLanguage();

  const socials = useSocials();

  return (
    <div className="flex h-16 items-center justify-between border-b border-black/10 bg-white px-8 text-[#111]">
      {/* Left Utility Links */}

      <div className="flex items-center">
        {UTILITY.map(({ key, href }, i) => (
          <Fragment key={href}>
            {i > 0 && <Sep />}

            <Link
              href={href}
              className="group px-6 text-[11px] font-medium uppercase tracking-wider transition-colors first:ps-0 hover:text-[#FFD700] rtl:tracking-normal"
            >
              <span className="relative inline-block py-1">
                {t(key)}

                <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#FFD700] transition-transform duration-300 group-hover:scale-x-100 rtl:origin-right" />
              </span>
            </Link>
          </Fragment>
        ))}
      </div>

      {/* Right Social Links + Actions */}

      <div className="flex items-center">
        {/* Dynamic Social Media Icons and Image Logos */}

        {socials.map((social, i) => (
          <Fragment key={`${social.name}-${i}`}>
            {i > 0 && <Sep />}

            <Link
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.name}
              title={social.name}
              className="grid h-9 min-w-9 place-items-center px-3 transition duration-300 hover:text-[#FFD700]"
            >
              <SocialIcon {...social} variant="bar" />
            </Link>
          </Fragment>
        ))}

        {socials.length > 0 && <Sep />}

        {/* Get A Quote */}

        <div className="px-6">
          <ThemeBtn
            text={t(QUOTE.key)}
            url={QUOTE.href}
            className="group flex h-13 w-full min-w-0 items-center justify-center gap-3 rounded-xl bg-linear-to-r from-[#FFD700] via-[#FFDF40] to-[#FFC107] px-8 text-sm font-bold text-[#1E1B6B] shadow-[0_8px_25px_rgba(255,215,0,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(255,215,0,0.4)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-56"
          />
        </div>

        <Sep />

        {/* Language Switcher */}

        <div className="flex items-center gap-1 ps-6 text-[11px] font-semibold uppercase tracking-wider rtl:tracking-normal">
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLang(l.code)}
              aria-pressed={lang === l.code}
              className={`cursor-pointer rounded-full px-3 py-1.5 transition-colors ${
                lang === l.code
                  ? "bg-linear-to-r from-[#FFD700] via-[#FFDF40] to-[#FFC107] text-black"
                  : "hover:text-[#FFD700]"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MiddleBar;
