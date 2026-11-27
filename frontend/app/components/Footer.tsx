"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import type { IconType } from "react-icons";
import { FaFacebookF, FaInstagram, FaTiktok } from "react-icons/fa";
import { FaThreads } from "react-icons/fa6";
import {
  FiArrowUpRight,
  FiBriefcase,
  FiClock,
  FiInfo,
  FiMail,
  FiMapPin,
  FiPhone,
} from "react-icons/fi";
import { LuFileQuestion } from "react-icons/lu";
import Logo from "./Logo";
import { useGetSettingsQuery, type ILocalizedText } from "@/store/settingApi";

/* ------------------------------ Data ------------------------------ */

type LinkItem = { label: string; href: string; icon: IconType };

type ContactItem = {
  icon: IconType;
  label: string;
  lines: { text: string; href?: string; external?: boolean }[];
};

type SocialItem = {
  label: string;
  href?: string;
  icon?: IconType;
  img?: string;
};

const FOOTER_BG = "/img/banner/bg5.avif";
const TOP_FILL = "#ffffff";

const GOLD = "#FFD700";

// TODO: Replace with your actual locale source.
const LOCALE: "en" | "ar" = "en";

const quickLinks: LinkItem[] = [
  { label: "Services", href: "/services", icon: FiInfo },
  { label: "Projects", href: "/projects", icon: FiBriefcase },
  { label: "Developers", href: "/developers", icon: LuFileQuestion },
];

/* ----------------------------- Helpers ---------------------------- */

const pick = (text?: ILocalizedText, locale: "en" | "ar" = LOCALE) =>
  text?.[locale] || text?.en || "";

const telHref = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`;

// Uses the saved map link, otherwise searches Google Maps for the address
const mapHref = (address: string, savedValue?: string) => {
  const value = savedValue?.trim() ?? "";

  const isNormalMapLink =
    /^https:\/\/(maps\.app\.goo\.gl\/|goo\.gl\/maps\/|maps\.google\.[a-z.]+\/|(www\.)?google\.[a-z.]+\/maps)/i.test(
      value,
    ) && !/\/embed|output=embed/i.test(value);

  if (isNormalMapLink) return value;

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
};

const unique = (values: (string | undefined)[]) =>
  Array.from(new Set(values.filter(Boolean))) as string[];

const subscribe = () => () => {};

const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

/* --------------------------- Small Parts -------------------------- */

const Title = ({ children }: { children: string }) => (
  <div className="mb-6">
    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700]">
      {children}
    </h3>
    <span className="mt-2 block h-0.5 w-10 rounded-full bg-[#FFD700]" />
  </div>
);

/* --------------------------- Component ---------------------------- */

const Footer = () => {
  const { data: settings } = useGetSettingsQuery();
  const isClient = useIsClient();

  const data = isClient ? settings : undefined;

  const phones = unique([data?.mobileNo, data?.alternateMobileNo]);
  const emails = unique([data?.mail, data?.alternateEmail]);

  const primaryPhone = phones[0];
  const primaryEmail = emails[0];

  const address = pick(data?.address);
  const workingHrs = pick(data?.workingHrs);
  const footerDesc = pick(data?.footerDesc);

  const copyrights =
    pick(data?.footerCopyrights) ||
    "© Al Tharwaneya Property & General Maintenance. All rights reserved.";

  const contacts: ContactItem[] = [
    address && {
      icon: FiMapPin,
      label: "Visit us",
      lines: [
        {
          text: address,
          href: mapHref(address, data?.addressIframe),
          external: true,
        },
      ],
    },
    phones.length > 0 && {
      icon: FiPhone,
      label: "Call us",
      lines: phones.map((p) => ({ text: p, href: telHref(p) })),
    },
    emails.length > 0 && {
      icon: FiMail,
      label: "Email us",
      lines: emails.map((e) => ({ text: e, href: `mailto:${e}` })),
    },
    workingHrs && {
      icon: FiClock,
      label: "Working hours",
      lines: [{ text: workingHrs }],
    },
  ].filter(Boolean) as ContactItem[];

  const socials = (
    [
      { label: "Facebook", icon: FaFacebookF, href: data?.facebook },
      { label: "Instagram", icon: FaInstagram, href: data?.instagram },
      { label: "TikTok", icon: FaTiktok, href: data?.tiktok },
      { label: "Threads", icon: FaThreads, href: data?.thread },
      { label: "Bayut", img: "/img/icons/s2.png", href: data?.bayut },
      {
        label: "Dubizzle",
        img: "/img/icons/s1.png",
        href: data?.dubizzle,
      },
    ] as SocialItem[]
  ).filter((s) => s.href);

  return (
    <footer className="relative isolate -mt-px  bg-[#0B123D] pt-24 text-slate-200 lg:pt-28">
      {/* Background Image */}
      <Image
        src={FOOTER_BG}
        alt=""
        fill
        sizes="100vw"
        className="-z-30 object-cover object-center"
      />

      {/* Royal Blue Overlay */}
      <div className="absolute inset-0 -z-20 bg-linear-to-b from-[#1E3A8A]/90 via-[#101D50]/95 to-[#0B123D]/98" />

      {/* Soft Royal Blue Glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-96 w-[70%] -translate-x-1/2 rounded-full bg-[#3B82F6]/20 blur-[130px]" />

      {/* Golden Glow */}
      <div className="pointer-events-none absolute bottom-20 right-0 -z-10 h-72 w-72 rounded-full bg-[#FFD700]/5 blur-[120px]" />

      {/* Top Curve */}
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 -top-px h-10 w-full overflow-visible lg:h-14"
      >
        <path d="M0 0H1440V60Q720 -60 0 60Z" fill={TOP_FILL} />
        <path
          d="M0 60Q720 -60 1440 60"
          fill="none"
          stroke={GOLD}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* CTA Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-[#FFD700]/30 bg-linear-to-r from-[#FFD700] via-[#FFE680] to-[#F5C518] p-6 text-[#0B123D] shadow-2xl shadow-[#FFD700]/15 sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-8 lg:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full border-30 border-white/30"
          />

          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E3A8A]/75">
              Real Estate &amp; Maintenance
            </p>

            <h2 className="mt-2 max-w-xl text-2xl font-extrabold leading-tight sm:text-3xl">
              Looking to buy, sell or maintain a property?
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#1E3A8A]/80">
              Talk to our team today and get reliable advice you can trust.
            </p>
          </div>

          {(primaryPhone || primaryEmail) && (
            <div className="relative mt-6 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
              {primaryPhone && (
                <a
                  href={telHref(primaryPhone)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0B123D] px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#1E3A8A]"
                >
                  <FiPhone size={16} />
                  Call Now
                </a>
              )}

              {primaryEmail && (
                <a
                  href={`mailto:${primaryEmail}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0B123D]/40 px-6 py-3 text-sm font-semibold text-[#0B123D] transition hover:bg-[#0B123D] hover:text-white"
                >
                  Email Us
                  <FiArrowUpRight size={16} />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Footer Columns */}
        <div className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_1fr_1.2fr] lg:gap-0">
          {/* Brand + Socials */}
          <div className="lg:pr-10">
            <Logo />

            {footerDesc && (
              <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
                {footerDesc}
              </p>
            )}

            {socials.length > 0 && (
              <div className="mt-6 inline-flex max-w-full flex-wrap items-center divide-x divide-[#1E3A8A]/15 rounded-2xl border border-[#FFD700]/20 bg-white py-2 shadow-lg shadow-black/10">
                {socials.map(({ label, icon: Icon, img, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-8 items-center justify-center px-4 text-[#1E3A8A] transition hover:bg-[#FFD700]/15 hover:text-[#B8860B]"
                  >
                    {Icon ? (
                      <Icon size={18} />
                    ) : (
                      <Image
                        src={img!}
                        alt={label}
                        width={80}
                        height={24}
                        className="h-5 w-auto"
                      />
                    )}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="lg:border-l lg:border-[#FFD700]/20 lg:px-10">
            <Title>Quick Links</Title>

            <ul className="space-y-1">
              {quickLinks.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-200 transition hover:bg-[#FFD700]/10 hover:text-[#FFE680]"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#FFD700]/20 bg-[#FFD700]/10 text-[#FFD700] transition group-hover:bg-[#FFD700] group-hover:text-[#0B123D]">
                      <Icon className="h-4 w-4" />
                    </span>

                    <span className="flex-1">{label}</span>

                    <FiArrowUpRight className="h-4 w-4 opacity-0 transition group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:border-l lg:border-[#FFD700]/20 lg:pl-10">
            <Title>Contact Info</Title>

            <ul className="space-y-5">
              {contacts.map(({ icon: Icon, label, lines }) => (
                <li key={label} className="flex items-start gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#FFD700]/40 bg-[#FFD700]/10 text-[#FFD700]">
                    <Icon className="h-4 w-4" />
                  </span>

                  <div className="min-w-0 text-sm">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#FFE680]/70">
                      {label}
                    </p>

                    {lines.map(({ text, href, external }, i) =>
                      href ? (
                        <a
                          key={`${text}-${i}`}
                          href={href}
                          target={external ? "_blank" : undefined}
                          rel={external ? "noopener noreferrer" : undefined}
                          className="mt-0.5 block wrap-break-word text-slate-100 transition hover:text-[#FFD700]"
                        >
                          {text}
                        </a>
                      ) : (
                        <p
                          key={`${text}-${i}`}
                          className="mt-0.5 leading-6 text-slate-100"
                        >
                          {text}
                        </p>
                      ),
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Watermark */}
        <p
          aria-hidden="true"
          className="mt-14 select-none overflow-hidden whitespace-nowrap bg-linear-to-b from-[#FFD700]/35 to-[#FFD700]/5 bg-clip-text text-center text-[clamp(1rem,9vw,8rem)] font-extrabold uppercase leading-none tracking-tight text-transparent"
        >
          AL THARWANEYA
        </p>

        {/* Bottom Bar */}
        <div className="flex flex-col gap-3 border-t border-[#FFD700]/20 py-6 text-xs text-slate-400 md:flex-row md:items-center md:justify-between">
          <p>{copyrights}</p>

          <div className="flex gap-6">
            <Link
              href="/privacy-policy"
              className="transition hover:text-[#FFD700]"
            >
              Privacy Policy
            </Link>

            <Link href="/terms" className="transition hover:text-[#FFD700]">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
