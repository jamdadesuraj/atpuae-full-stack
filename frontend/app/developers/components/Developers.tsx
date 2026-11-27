/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useGetDevelopersQuery } from "@/store/developersAPI";
import { useLanguage } from "@/providers/LanguageContext";

/*
  Palette
  Gold   : #FFD700
  Indigo : #1E1B6B
*/

const GOLD = "bg-[#FFD700]";

type Localized = { en?: string; ar?: string };
type Lang = "en" | "ar";

/* Shape of one item returned by the developers API */
interface Developer {
  _id?: string;
  developerName?: Localized;
  shortDesc?: Localized;
  img?: string;
  status?: string;
}

/* Current language, falling back to English, then Arabic */
const pick = (v: Localized | undefined, lang: Lang): string =>
  v?.[lang] || v?.en || v?.ar || "";

/* ------------------------- Loading skeleton ------------------------- */

const SkeletonCard = () => (
  <li>
    <div className="flex h-full animate-pulse flex-col overflow-hidden rounded-3xl border border-[#FFD700]/40 bg-white/90">
      <div className="flex h-44 items-center justify-center bg-linear-to-b from-white to-[#FFD700]/10 sm:h-52">
        <div className="h-20 w-40 rounded-xl bg-[#1E1B6B]/10" />
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="h-6 w-1/2 rounded-md bg-[#1E1B6B]/10" />
        <div className="mt-3 h-0.5 w-8 rounded-full bg-[#1E1B6B]/10" />
        <div className="mt-5 space-y-2.5">
          <div className="h-3.5 w-full rounded bg-[#1E1B6B]/10" />
          <div className="h-3.5 w-full rounded bg-[#1E1B6B]/10" />
          <div className="h-3.5 w-11/12 rounded bg-[#1E1B6B]/10" />
          <div className="h-3.5 w-2/3 rounded bg-[#1E1B6B]/10" />
        </div>
      </div>
    </div>
  </li>
);

/* ---------------------------- Error state --------------------------- */

const ErrorBox = ({ onRetry }: { onRetry: () => void }) => (
  <div
    role="alert"
    className="mx-auto mt-12 flex max-w-xl flex-col items-center rounded-3xl border border-[#FFD700]/60 bg-white/90 px-6 py-10 text-center shadow-lg"
  >
    <div
      aria-hidden
      className="mb-4 grid size-12 place-items-center rounded-full bg-[#FFD700] text-xl font-bold text-[#1E1B6B]"
    >
      !
    </div>
    <h3 className="text-base font-bold text-[#1E1B6B]">
      Couldn&apos;t load developers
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

const Developers = () => {
  const { t, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useGetDevelopersQuery();

  // Server and first client render always show the skeleton, so the HTML
  // matches even when RTK Query already has cached data on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const loading = !mounted || isLoading;

  // Works whether the query returns an array or { data: [...] }
  const developers = useMemo(() => {
    const raw = data as unknown as
      | Developer[]
      | { data?: Developer[] }
      | undefined;
    const list = Array.isArray(raw) ? raw : (raw?.data ?? []);
    return list.filter((d) => !d.status || d.status === "active");
  }, [data]);

  // Loaded fine but nothing to show
  if (!loading && !isError && developers.length === 0) return null;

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
        style={{ backgroundImage: "url('/img/banner/bg13.avif')" }}
      />
      {/* Soft white wash */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-white/80" />

      {/* Gold glow, top center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-112.5"
        style={{
          background:
            "radial-gradient(ellipse 55% 75% at 50% 0%, rgba(255,215,0,0.2), transparent 75%)",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* heading */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD700] bg-[#FFD700]/20 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E1B6B] rtl:tracking-normal">
            <span className={`h-1.5 w-1.5 rounded-full ${GOLD}`} />
            {t("developers.badge")}
          </span>

          <h2 className="mt-3 text-2xl font-extrabold leading-tight text-[#1E1B6B] sm:text-3xl xl:text-4xl">
            {t("developers.titlePrefix")}{" "}
            <span className="underline decoration-[#FFD700] decoration-4 underline-offset-8">
              {t("developers.titleAccent")}
            </span>
          </h2>

          <div className={`mx-auto mt-5 h-1 w-14 rounded-full ${GOLD}`} />
        </div>

        {/* error */}
        {isError && <ErrorBox onRetry={() => void refetch()} />}

        {/* loading skeleton */}
        {loading && !isError && (
          <ul
            role="status"
            aria-label="Loading developers"
            className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </ul>
        )}

        {/* cards */}
        {!loading && !isError && (
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
            {developers.map((dev, index) => {
              const name = pick(dev.developerName, lang);
              return (
                <li key={dev._id ?? `${name}-${index}`}>
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#FFD700]/40 bg-white/90 shadow-[0_10px_40px_-20px_rgba(30,27,107,0.3)] backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-[#FFD700] hover:shadow-[0_30px_60px_-25px_rgba(255,215,0,0.6)]">
                    {/* gold top line */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 z-10 h-1 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 ${GOLD}`}
                    />

                    {/* logo tile */}
                    <div className="relative flex h-44 items-center justify-center bg-linear-to-b from-white to-[#FFD700]/10 px-8 sm:h-52">
                      {dev.img && (
                        <Image
                          src={dev.img}
                          alt={`${name} logo`}
                          width={320}
                          height={160}
                          className="h-full max-h-28 w-auto max-w-full object-contain transition duration-500 group-hover:scale-105 sm:max-h-32"
                        />
                      )}
                      <span className="absolute right-5 top-4 text-sm font-bold tracking-wider text-[#1E1B6B] rtl:left-5 rtl:right-auto">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    {/* body */}
                    <div className="flex flex-1 flex-col p-6 sm:p-7">
                      <h3 className="text-lg font-bold uppercase tracking-tight text-[#1E1B6B] sm:text-xl rtl:tracking-normal">
                        {name}
                      </h3>
                      <span
                        aria-hidden="true"
                        className={`mt-3 block h-0.5 w-8 rounded-full transition-all duration-300 group-hover:w-14 ${GOLD}`}
                      />
                      <p className="mt-4 text-sm leading-7 text-[#1E1B6B]/70">
                        {pick(dev.shortDesc, lang)}
                      </p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
};

export default Developers;
