/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiHome, FiMonitor, FiTool } from "react-icons/fi";
import { useGetServicesQuery } from "@/store/servicesApi";
import { useLanguage } from "@/providers/LanguageContext";

/*
  Palette
  Gold   : #FFD700
  Indigo : #1E1B6B
*/

const GOLD = "bg-[#FFD700]";
const GOLD_TEXT = "text-[#FFD700]";

type Localized = { en?: string; ar?: string };
type Lang = "en" | "ar";

/* Shape of one item in the services API response */
interface ApiService {
  _id: string;
  title?: Localized;
  subTitle?: Localized;
  shortDesc?: Localized;
  desc?: Localized;
  SliderImages?: string[];
  HangingImages?: string[];
  status?: string;
  isDeleted?: boolean;
}

/* The API has no icon field, so icons rotate by position */
const ICONS: React.ElementType[] = [FiHome, FiTool, FiMonitor];

/* Current language, falling back to English, then Arabic */
const pick = (v: Localized | undefined, lang: Lang): string =>
  v?.[lang] || v?.en || v?.ar || "";

/* "Property Management" -> "property-management" (built from the English title) */
const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/* ------------------------- Loading skeleton ------------------------- */

const SkeletonCard = () => (
  <div
    aria-hidden="true"
    className="flex min-h-96 animate-pulse flex-col rounded-3xl border border-[#FFD700]/30 bg-[#1E1B6B] p-6 sm:p-7"
  >
    <div className="flex items-start justify-between">
      <div className="h-12 w-12 rounded-full bg-white/10" />
      <div className="h-7 w-10 rounded-md bg-white/10" />
    </div>
    <div className="mt-auto pt-24">
      <div className="h-7 w-3/4 rounded-md bg-white/10" />
      <div className="mt-3 h-0.5 w-8 rounded-full bg-white/10" />
      <div className="mt-5 space-y-2.5">
        <div className="h-3.5 w-full rounded bg-white/10" />
        <div className="h-3.5 w-5/6 rounded bg-white/10" />
      </div>
      <div className="mt-6 h-5 w-32 rounded bg-white/10" />
    </div>
  </div>
);

/* ---------------------------- Error state --------------------------- */

const ErrorBox = ({ onRetry }: { onRetry: () => void }) => (
  <div
    role="alert"
    className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-[#FFD700]/60 bg-white/90 px-6 py-10 text-center shadow-lg"
  >
    <div
      aria-hidden
      className="mb-4 grid size-12 place-items-center rounded-full bg-[#FFD700] text-xl font-bold text-[#1E1B6B]"
    >
      !
    </div>
    <h3 className="text-base font-bold text-[#1E1B6B]">
      Couldn&apos;t load services
    </h3>
    <p className="mt-1 text-sm text-[#1E1B6B]/60">
      Check your connection and try again.
    </p>
    <button
      type="button"
      onClick={onRetry}
      className={`mt-5 cursor-pointer rounded-xl px-6 py-2.5 text-sm font-bold text-[#1E1B6B] transition hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-8px_rgba(255,215,0,0.9)] ${GOLD}`}
    >
      Retry
    </button>
  </div>
);

/* ---------------------------- section ---------------------------- */

const Services: React.FC = () => {
  const { t, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useGetServicesQuery();

  // Server and first client render always show the skeleton, so the HTML
  // matches even when RTK Query already has cached data on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const loading = !mounted || isLoading;

  // Response is { data: [...], meta }; also works if it is a plain array
  const services = useMemo(() => {
    const raw = data as unknown as
      | ApiService[]
      | { data?: ApiService[] }
      | undefined;
    const list = Array.isArray(raw) ? raw : (raw?.data ?? []);
    return list.filter(
      (s) => !s.isDeleted && (!s.status || s.status === "active"),
    );
  }, [data]);

  // Loaded fine but nothing to show
  if (!loading && !isError && services.length === 0) return null;

  return (
    <section
      dir={lang === "ar" ? "rtl" : "ltr"}
      aria-busy={loading}
      className="relative isolate bg-white py-14 sm:py-20 lg:py-24"
    >
      {/* Background image */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/img/banner/services.avif')" }}
      />
      {/* Soft white wash */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-white/80" />

      {/* Gold glow, top center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-112.5"
        style={{
          background:
            "radial-gradient(ellipse 55% 75% at 50% 0%, rgba(255,215,0,0.24), transparent 75%)",
        }}
      />
      {/* Faint grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(30,27,107,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,27,107,0.06) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 80%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* error */}
        {isError && <ErrorBox onRetry={() => void refetch()} />}

        {/* loading skeleton */}
        {loading && !isError && (
          <div
            role="status"
            aria-label="Loading services"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
          >
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* cards */}
        {!loading && !isError && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {services.map((service, index) => {
              const Icon = ICONS[index % ICONS.length];
              const title = pick(service.title, lang);
              const text = pick(service.shortDesc, lang);
              const image =
                service.SliderImages?.[0] ?? service.HangingImages?.[0];
              const slug = slugify(service.title?.en ?? "") || "service";

              return (
                <Link
                  key={service._id}
                  href={`/services/${slug}/${service._id}`}
                  className="group relative isolate flex min-h-96 flex-col overflow-hidden rounded-3xl border border-[#FFD700]/40 bg-[#1E1B6B] p-6 text-white shadow-[0_10px_40px_-18px_rgba(30,27,107,0.6)] transition duration-300 hover:-translate-y-1.5 hover:border-[#FFD700] hover:shadow-[0_28px_60px_-20px_rgba(255,215,0,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700] sm:p-7"
                >
                  {/* image, shown at full strength */}
                  {image && (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="-z-20 object-cover transition duration-700 group-hover:scale-110"
                    />
                  )}
                  {/* light at the top so the image shows, darker at the bottom for the text */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-linear-to-t from-[#1E1B6B] via-[#1E1B6B]/70 via-45% to-[#1E1B6B]/5"
                  />
                  {/* top accent line */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-[#FFD700] to-transparent opacity-0 transition duration-300 group-hover:opacity-100"
                  />

                  {/* top row */}
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-full border border-[#FFD700]/60 bg-[#1E1B6B]/60 text-[#FFD700] backdrop-blur transition duration-300 group-hover:bg-[#FFD700] group-hover:text-[#1E1B6B]">
                      <Icon size={20} aria-hidden />
                    </span>
                    <span
                      className={`text-2xl font-bold tracking-wide drop-shadow ${GOLD_TEXT}`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* bottom content */}
                  <div className="mt-auto pt-24">
                    <h3 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                      {title}
                    </h3>
                    <span
                      aria-hidden="true"
                      className={`mt-3 block h-0.5 w-8 rounded-full transition-all duration-300 group-hover:w-16 ${GOLD}`}
                    />
                    <p className="mt-4 text-sm leading-7 text-white/80">
                      {text}
                    </p>

                    <div className="mt-5 flex items-center gap-3 text-sm font-semibold text-[#FFD700]">
                      {t("services.explore")}
                      <span className="grid h-7 w-7 place-items-center rounded-full border border-[#FFD700]/60 transition duration-300 group-hover:translate-x-1 group-hover:bg-[#FFD700] group-hover:text-[#1E1B6B] rtl:rotate-180 rtl:group-hover:-translate-x-1">
                        <FiArrowRight size={14} aria-hidden />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default Services;
