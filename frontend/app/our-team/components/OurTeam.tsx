"use client";

import { useState, useSyncExternalStore } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import Title from "@/app/components/Title";
import { useGetOurTeamQuery } from "@/store/ourTeamApi";
import { useLanguage } from "@/providers/LanguageContext";

type Localized = { en: string; ar: string };

export interface TeamMember {
  _id: string;
  name: Localized;
  designation: Localized;
  shortDesc: Localized;
  img?: string;
  isDeleted?: boolean;
}

/*
  Palette
  Gold   : #FFD700
  Indigo : #1E1B6B
*/
const ACCENT = "#FFD700"; // lines, borders, active dot
const ACCENT_DARK = "#1E1B6B"; // text on light backgrounds
const FALLBACK_IMG = "/img/team/ADHAM.webp";

const SECTION = "relative isolate py-12 sm:py-16";
const STAGE =
  "relative mt-8 h-80 [--step:62px] sm:mt-10 sm:h-96 sm:[--step:120px] lg:[--step:160px]";

/* false on the server and during hydration, true after that */
const subscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

/* Loading skeleton */
const TeamSkeleton = ({ label }: { label: string }) => (
  <section
    role="status"
    aria-busy="true"
    aria-label={label}
    className={SECTION}
  >
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <div className="mx-auto h-10 w-64 animate-pulse rounded bg-[#1E1B6B]/10" />
      <div className={STAGE}>
        {[-1, 0, 1].map((d) => (
          <div
            key={d}
            className="absolute left-1/2 top-1/2 w-44 animate-pulse overflow-hidden rounded-xl border border-[#1E1B6B]/10 bg-white sm:w-48"
            style={{
              transform: `translate(-50%, -50%) translateX(calc(var(--step) * ${d})) scale(${d === 0 ? 1.15 : 0.92})`,
              zIndex: 10 - Math.abs(d),
            }}
          >
            <div className="h-40 w-full bg-[#1E1B6B]/10" />
            <div className="space-y-2 px-3 py-3">
              <div className="h-2 w-3/4 rounded bg-[#1E1B6B]/10" />
              <div className="h-4 w-1/2 rounded bg-[#1E1B6B]/10" />
              <div className="h-3 w-2/3 rounded bg-[#1E1B6B]/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* Error state */
const TeamError = ({
  title,
  description,
  retryLabel,
  onRetry,
}: {
  title: string;
  description: string;
  retryLabel: string;
  onRetry: () => void;
}) => (
  <section role="alert" className={SECTION}>
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-[#FFD700]/60 bg-white px-6 py-10 text-center shadow-lg">
      <div
        aria-hidden
        className="mb-4 grid size-12 place-items-center rounded-full bg-[#FFD700] text-xl font-bold text-[#1E1B6B]"
      >
        !
      </div>
      <h3 className="text-base font-bold text-[#1E1B6B]">{title}</h3>
      <p className="mt-1 text-sm text-[#1E1B6B]/60">{description}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 cursor-pointer rounded-xl bg-[#FFD700] px-6 py-2.5 text-sm font-bold text-[#1E1B6B] transition hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-8px_rgba(255,215,0,0.9)]"
      >
        {retryLabel}
      </button>
    </div>
  </section>
);

/* ---------------------------- Component ----------------------------- */

const OurTeam = () => {
  const { t, lang } = useLanguage();
  const [active, setActive] = useState(2);
  const { data, isLoading, isError, refetch } = useGetOurTeamQuery();
  const isClient = useIsClient();

  // Fixed label so the server and browser HTML are the same
  if (!isClient) return <TeamSkeleton label="Loading" />;

  if (isLoading) return <TeamSkeleton label={t("team.loading")} />;

  if (isError) {
    return (
      <TeamError
        title={t("team.errorTitle")}
        description={t("team.errorDesc")}
        retryLabel={t("team.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  const members = (data ?? []).filter((m) => !m.isDeleted);
  const total = members.length;

  // Request succeeded but there are no members
  if (total === 0) return null;

  // Current language, falling back to English
  const loc = (v?: Localized) => v?.[lang] || v?.en || "";

  // Keep the active index valid if the list is shorter than the default
  const current = Math.min(active, total - 1);

  const go = (index: number) => setActive((index + total) % total);

  // shortest circular distance from the active card
  const offsetOf = (i: number) => {
    let d = i - current;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };

  const textDir = lang === "ar" ? "rtl" : "ltr";

  return (
    <section className={SECTION}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Title
          title={t("team.title")}
          colorTitle={t("team.colorTitle")}
          subtitle=""
          watermark={t("team.watermark")}
        />

        {/* The carousel keeps a fixed left-to-right layout in both languages;
            only the text inside each card follows the language direction. */}
        <div dir="ltr">
          {/* coverflow */}
          <div className={STAGE}>
            {members.map((m, i) => {
              const d = offsetOf(i);
              const abs = Math.abs(d);
              const isActive = d === 0;
              const scale = isActive ? 1.15 : abs === 1 ? 0.92 : 0.82;

              return (
                <article
                  key={m._id}
                  onClick={() => !isActive && go(i)}
                  className={`absolute left-1/2 top-1/2 w-44 overflow-hidden rounded-xl border bg-white transition-all duration-500 sm:w-48 ${
                    isActive
                      ? "shadow-[0_18px_40px_rgba(30,27,107,0.25)]"
                      : "cursor-pointer shadow-sm hover:border-[#FFD700]"
                  } ${
                    abs > 2
                      ? "pointer-events-none opacity-0"
                      : abs === 2
                        ? "max-sm:pointer-events-none max-sm:opacity-0"
                        : ""
                  }`}
                  style={{
                    transform: `translate(-50%, -50%) translateX(calc(var(--step) * ${d})) scale(${scale})`,
                    zIndex: 10 - abs,
                    borderColor: isActive ? ACCENT : undefined,
                  }}
                >
                  {/* Plain <img> so Cloudinary URLs work without next.config domains */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.img || FALLBACK_IMG}
                    alt={loc(m.name)}
                    width={300}
                    height={300}
                    className={`h-40 w-full object-cover object-top transition ${
                      isActive ? "" : "grayscale"
                    }`}
                  />

                  <div dir={textDir} className="space-y-1 px-3 py-3 text-start">
                    <p className="flex items-center gap-2 text-[9px] font-medium uppercase tracking-widest text-[#1E1B6B]/60 rtl:tracking-normal">
                      {isActive && (
                        <span
                          className="h-0.5 w-3 shrink-0"
                          style={{ backgroundColor: ACCENT }}
                        />
                      )}
                      {loc(m.shortDesc)}
                    </p>
                    <h3 className="text-sm font-bold uppercase leading-tight text-[#1E1B6B]">
                      {loc(m.name)}
                    </h3>
                    <p
                      className="text-xs font-medium uppercase"
                      style={{
                        color: ACCENT_DARK,
                        opacity: isActive ? 1 : 0.7,
                      }}
                    >
                      {loc(m.designation)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* controls */}
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => go(current - 1)}
              aria-label={t("team.prev")}
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#1E1B6B]/20 bg-white text-[#1E1B6B] transition hover:border-[#FFD700] hover:bg-[#FFD700]"
            >
              <HiChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2.5">
              {members.map((m, i) => (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`${t("team.show")}: ${loc(m.name)}`}
                  aria-current={i === current}
                  className={`h-1.5 cursor-pointer rounded-full transition-all ${
                    i === current ? "w-5" : "w-1.5 bg-[#1E1B6B]/20"
                  }`}
                  style={
                    i === current ? { backgroundColor: ACCENT } : undefined
                  }
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => go(current + 1)}
              aria-label={t("team.next")}
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#1E1B6B]/20 bg-white text-[#1E1B6B] transition hover:border-[#FFD700] hover:bg-[#FFD700]"
            >
              <HiChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurTeam;
