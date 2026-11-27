/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import { useSyncExternalStore } from "react";
import { useGetSettingsQuery } from "@/store/settingApi";
import { useLanguage } from "@/providers/LanguageContext";
import Link from "next/link";
import type { IconType } from "react-icons";
import { FaEnvelope, FaLocationDot, FaPhone } from "react-icons/fa6";

// Static defaults: used if the settings API has no value or fails
export const CONTACT = {
  address:
    "F8CW+4M8 - Khalidiyah St - Al Khalidiyah - W9 - Abu Dhabi - United Arab Emirates",
  email: "info@atpuae.com",
  phone: "+971 25 175 127",
};

// settings values can be plain strings or bilingual { en, ar } objects
type Settings = {
  address?: unknown;
  mail?: unknown;
  mobileNo?: unknown;
};

// Always returns a plain string, so an object can never reach JSX.
function toText(value: unknown, lang: string, depth = 0): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  // @ts-ignore
  if (!value || typeof value !== "object" || depth > 2) return "";
  const obj = value as Record<string, unknown>;
  const next = obj[lang] ?? obj.en ?? obj.ar ?? Object.values(obj)[0];
  return toText(next, lang, depth + 1);
}

// false on the server and during hydration, true afterwards
const subscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

type Item = { key: string; href: string; text: string; Icon: IconType };

const TopBar = () => {
  const { lang } = useLanguage();
  const { data, isLoading } = useGetSettingsQuery();
  const isClient = useIsClient();

  // settings may be a single object or a list
  const settings = (Array.isArray(data) ? data[0] : data) as
    | Settings
    | undefined;

  const address = toText(settings?.address, lang) || CONTACT.address;
  const email = toText(settings?.mail, lang) || CONTACT.email;
  const phone = toText(settings?.mobileNo, lang) || CONTACT.phone;

  const items: Item[] = [
    {
      key: "address",
      href: `https://maps.google.com/?q=${encodeURIComponent(address)}`,
      text: address,
      Icon: FaLocationDot,
    },
    {
      key: "email",
      href: `mailto:${email}`,
      text: email,
      Icon: FaEnvelope,
    },
    {
      key: "phone",
      href: `tel:${phone.replace(/\s/g, "")}`,
      text: phone,
      Icon: FaPhone,
    },
  ];

  // Render nothing until hydration is done and settings are loaded,
  // so the first client render matches the server HTML.
  const ready = isClient && !isLoading;

  return (
    <div className="flex h-10 items-center justify-end divide-x divide-white/20 border-b border-white/15 bg-[#1E1B6B] px-8 text-xs font-medium tracking-wide text-white">
      {ready &&
        items.map(({ key, href, text, Icon }) => (
          <Link
            key={key}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noreferrer" : undefined}
            className="flex items-center gap-2 px-5 transition-colors first:pl-0 last:pr-0 hover:text-[#FFD700]"
          >
            <Icon className="shrink-0 text-[#FFD700]" />
            {text}
          </Link>
        ))}
    </div>
  );
};

export default TopBar;
