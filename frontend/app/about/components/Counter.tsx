/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import Logo from "@/app/components/Logo";
import { useLanguage } from "@/providers/LanguageContext";
import { useGetServicesQuery } from "@/store/servicesApi";
import Image from "next/image";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  HiArrowUpRight,
  HiOutlineBuildingOffice2,
  HiOutlineWrenchScrewdriver,
  HiOutlineCog6Tooth,
} from "react-icons/hi2";

const GOLD = "text-[#FFD700]";
const LOGO_CARD_BG = "/img/banner/bg3.avif";

/* Map an icon key coming from the API to a react-icon. Falls back to a default. */
const ICONS: Record<string, IconType> = {
  maintenance: HiOutlineWrenchScrewdriver,
  "real-estate": HiOutlineBuildingOffice2,
  default: HiOutlineCog6Tooth,
};

/* Adjust these to match your API response. */
type Localized = string | { en?: string; ar?: string };

type Service = {
  id: string | number;
  icon?: string;
  slug?: string;
  link?: string;
  title?: Localized;
  description?: Localized;
  shortDesc?: Localized;
};

/* Always returns a string, whether the API sends "text" or { en, ar } */
const localize = (
  value: Localized | undefined | null,
  lang: string,
): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  const key = lang === "ar" ? "ar" : "en";
  return value[key] ?? value.en ?? value.ar ?? "";
};

const Counter = () => {
  const { t, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useGetServicesQuery();

  // Supports both `data = [...]` and `data = { data: [...] }` shapes
  const services: Service[] = Array.isArray(data)
    ? (data as Service[])
    : ((data as { data?: Service[] } | undefined)?.data ?? []);

  const isAr = lang === "ar";

  // Use translation if it exists, otherwise fallback text
  const tr = (key: string, fallback: string) => {
    // @ts-ignore
    const v: unknown = t?.(key);
    return typeof v === "string" && v && v !== key ? v : fallback;
  };

  const heading = tr("services.title", "Our Services");
  const headingWords = heading.split(" ");
  const headingLast = headingWords.pop() ?? "";
  const headingRest = headingWords.join(" ");

  return (
    <section
      dir={isAr ? "rtl" : "ltr"}
      className="relative isolate overflow-x-clip py-10 text-white lg:pb-24 lg:pt-0"
    >
      {/* backgrounds */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[#0B123D] [clip-path:polygon(0_111px,15%_241px,85%_241px,100%_111px,100%_100%,0_100%)] lg:[clip-path:polygon(0_143px,15%_273px,85%_273px,100%_143px,100%_100%,0_100%)]"
      >
        <div className="absolute inset-0 bg-[url('/img/banner/bg7.avif')] bg-cover bg-center" />

        {/* Royal blue overlay */}
        <div className="absolute inset-0 bg-linear-to-b from-[#1E40AF]/65 via-[#1E3A8A]/55 to-[#0B123D]/80" />

        {/* Soft blue side overlay */}
        <div className="absolute inset-0 bg-linear-to-r from-[#1E1B6B]/35 via-transparent to-[#1E1B6B]/35" />

        {/* Light golden glow */}
        <div className="absolute left-1/2 top-1/3 h-72 w-[70%] -translate-x-1/2 rounded-full bg-[#FFD700]/10 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-370 space-y-12 px-4 sm:px-6 lg:space-y-16 xl:px-0">
        <div className="grid items-stretch gap-6 lg:grid-cols-[1fr_1.6fr]">
          {/* logo card */}
          <div className="relative isolate flex min-h-80 flex-col items-center justify-center overflow-hidden rounded-3xl px-8 py-12 text-center shadow-[0_30px_70px_-25px_rgba(10,25,80,0.55)]">
            <Image
              src={LOGO_CARD_BG}
              alt=""
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="-z-20 object-cover object-center transition-transform duration-700 hover:scale-105"
            />

            {/* Light royal blue overlay */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-linear-to-b from-[#1E40AF]/55 via-[#1E3A8A]/65 to-[#0B123D]/85"
            />

            {/* Soft golden glow */}
            <div
              aria-hidden="true"
              className="absolute -top-20 left-1/2 -z-10 h-56 w-56 -translate-x-1/2 rounded-full bg-[#FFD700]/15 blur-[80px]"
            />

            {/* Golden corner accents */}
            <span
              aria-hidden="true"
              className="absolute left-5 top-5 h-8 w-8 border-l-2 border-t-2 border-[#FFD700]"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-5 right-5 h-8 w-8 border-b-2 border-r-2 border-[#FFD700]"
            />

            <div className="flex w-full items-center justify-center">
              <div className="flex items-center justify-center rounded-2xl border border-white/25 bg-[#1E3A8A]/30 p-6 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)] backdrop-blur-md">
                <div className="relative mx-auto flex h-24 w-48 items-center justify-center sm:h-28 sm:w-56 [&_a]:flex [&_a]:h-full [&_a]:w-full [&_a]:items-center [&_a]:justify-center [&_img]:object-contain [&_img]:object-center [&_svg]:mx-auto">
                  <Logo />
                </div>
              </div>
            </div>

            <span
              aria-hidden="true"
              className="mt-8 h-px w-24 bg-linear-to-r from-transparent via-[#FFD700] to-transparent"
            />

            <h2 className="mt-6 text-[28px] font-bold leading-9.5 text-white">
              {headingRest} <span className={GOLD}>{headingLast}</span>
            </h2>

            <p className="mt-2 max-w-xs text-[13px] leading-5 text-white/90">
              {tr(
                "services.shortDesc",
                "Trusted solutions across technology, maintenance and real estate.",
              )}
            </p>
          </div>

          {/* services list */}
          <ul className="grid gap-4">
            {isLoading &&
              [0, 1].map((n) => (
                <li
                  key={n}
                  className="h-28 animate-pulse rounded-2xl border border-[#FFD700]/20 bg-[#101D50]"
                />
              ))}

            {isError && !isLoading && (
              <li className="flex items-center justify-between gap-4 rounded-2xl border border-[#FFD700]/30 bg-[#101D50] p-6">
                <p className="text-sm text-white/75">
                  {tr("common.error", "Couldn't load services.")}
                </p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="rounded-full border border-[#FFD700] px-4 py-1.5 text-sm text-[#FFD700] transition hover:bg-[#FFD700] hover:text-[#101D50]"
                >
                  {tr("common.retry", "Retry")}
                </button>
              </li>
            )}

            {!isLoading && !isError && services.length === 0 && (
              <li className="rounded-2xl border border-[#FFD700]/30 bg-[#101D50] p-6 text-sm text-white/75">
                {tr("services.empty", "No services available right now.")}
              </li>
            )}

            {services.map((service, i) => {
              const Icon =
                ICONS[service.icon ?? service.slug ?? ""] ?? ICONS.default;
              const title = localize(service.title, lang);
              const shortDesc = localize(
                service.shortDesc ?? service.description,
                lang,
              );
              const href = service.link || "#";
              const external = /^https?:\/\//.test(href);

              return (
                <li key={service.id ?? i}>
                  <Link
                    href={href}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="group relative flex h-full items-center gap-5 overflow-hidden rounded-2xl border border-[#FFD700]/25 bg-linear-to-r from-[#101D50] via-[#162A68] to-[#101D50] py-5 pl-7 pr-5 shadow-[0_15px_40px_-20px_rgba(10,25,80,0.6)] transition duration-300 hover:border-[#FFD700]/70 hover:from-[#1A347D] hover:via-[#203F91] hover:to-[#162A68] sm:py-6 sm:pl-8 sm:pr-6"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-4 right-16 select-none text-[88px] font-black leading-none text-white/5 transition-colors duration-300 group-hover:text-[#FFD700]/15"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-[#FFD700]/50 bg-[#FFD700]/10 text-[#FFD700] transition duration-300 group-hover:bg-[#FFD700] group-hover:text-[#101D50]">
                      <Icon className="h-7 w-7" aria-hidden="true" />
                    </span>

                    <div className="relative min-w-0 flex-1">
                      <h3 className="text-base font-bold leading-6 text-white transition-colors group-hover:text-[#FFE680]">
                        {title}
                      </h3>
                      <p className="mt-1 text-[13px] leading-5 text-white/75">
                        {shortDesc}
                      </p>
                    </div>

                    <HiArrowUpRight
                      className="relative h-5 w-5 shrink-0 text-[#FFD700] transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 rtl:-scale-x-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Counter;
