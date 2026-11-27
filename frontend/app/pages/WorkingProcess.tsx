"use client";

import type { CSSProperties } from "react";
import { HiArrowRight } from "react-icons/hi2";
import ThemeBtn from "../components/ThemeBtn";
import { useGetOurProcessQuery } from "@/store/ourProcessApi";
import { useLanguage } from "@/providers/LanguageContext";

type Localized = { en: string; ar: string };

export interface ProcessStepItem {
  _id?: string;
  title: Localized;
  shortDesc: Localized;
  img?: string;
}

export interface OurProcess {
  _id: string;
  bgImg?: string;
  title: Localized;
  subTitle: Localized;
  highlightText: Localized;
  shortDesc: Localized;
  desc: Localized;
  buttonText: Localized;
  buttonLink: Localized;
  processSteps: ProcessStepItem[];
  isDeleted?: boolean;
}

const FALLBACK_BG = "/img/banner/bg3.avif";
const FALLBACK_ICON = "/img/banner/1.jpg";

/* Only accept real paths or URLs, otherwise fall back to /contact */
const safeLink = (v: string) =>
  v.startsWith("/") || v.startsWith("http") ? v : "/contact";

/* ------------------------ Connecting lines -------------------------- */

const BADGE_X = 600;
const SVG_H = 120;

const linePath = (x: number) =>
  `M ${BADGE_X} 0 C ${BADGE_X} 70, ${x} 50, ${x} ${SVG_H}`;

// Same width rule as the grid below so the lines meet the cards
const gridWidth = (cols: number) => ({
  maxWidth: `min(${cols * 24}rem, 72rem)`,
});

// Lines only show at `xl`, where the cards sit in one row.
const ConnectingLines = ({ cols }: { cols: number }) => {
  const centers = Array.from(
    { length: cols },
    (_, i) => ((i + 0.5) * 1200) / cols,
  );

  return (
    <svg
      viewBox={`0 0 1200 ${SVG_H}`}
      aria-hidden="true"
      style={gridWidth(cols)}
      className="mx-auto hidden w-full xl:block"
    >
      {centers.map((x, i) => (
        <g key={x}>
          <path
            id={`process-path-${i}`}
            d={linePath(x)}
            className="fill-none stroke-[#FFD700] opacity-70"
            strokeWidth="1.5"
          />
          <circle
            r="4"
            className="fill-[#FFD700] drop-shadow-[0_0_4px_#0174ad] motion-reduce:hidden"
          >
            <animateMotion
              dur="2.6s"
              begin={`${i * 0.45}s`}
              repeatCount="indefinite"
            >
              <mpath href={`#process-path-${i}`} />
            </animateMotion>
          </circle>
        </g>
      ))}
    </svg>
  );
};

const GRID_CLASS =
  "mx-auto mt-20 grid grid-cols-1 gap-x-6 gap-y-16 md:grid-cols-[repeat(var(--cols),minmax(0,1fr))] xl:mt-0 xl:gap-x-0";

const SECTION_CLASS =
  "relative isolate grid grid-cols-1 text-[#111] xl:grid-cols-[1.8fr_1fr]";

/* Loading skeleton (the whole section, since the text comes from the API) */
const ProcessSkeleton = ({ label }: { label: string }) => (
  <section
    role="status"
    aria-busy="true"
    aria-label={label}
    className={SECTION_CLASS}
  >
    <div className="relative px-4 py-12 sm:px-8 xl:py-14 xl:pb-24 xl:ps-14 xl:pe-12">
      <div className="absolute inset-x-0 top-0 h-84 animate-pulse bg-black/10" />
      <div className="relative">
        <div className="mx-auto h-11 w-60 animate-pulse rounded-full bg-black/20 sm:h-14 sm:w-80" />
        <div
          style={{ "--cols": 3 } as CSSProperties}
          className={`${GRID_CLASS} max-w-6xl`}
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="relative animate-pulse rounded-3xl border border-[#FFD700] bg-white px-5 pb-7 pt-14 shadow-lg xl:mx-3"
            >
              <div className="absolute -top-12 left-1/2 size-24 -translate-x-1/2 rounded-full bg-black/10" />
              <div className="mx-auto h-4 w-8 rounded bg-black/10" />
              <div className="mx-auto mt-3 h-5 w-40 rounded bg-black/10" />
              <div className="mx-auto my-3 h-0.5 w-10 bg-black/10" />
              <div className="space-y-2">
                <div className="h-3 w-full rounded bg-black/10" />
                <div className="h-3 w-5/6 rounded bg-black/10" />
                <div className="h-3 w-2/3 rounded bg-black/10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    <aside className="flex animate-pulse flex-col justify-center px-4 py-12 sm:px-8 xl:px-12">
      <div className="mb-4 h-1 w-14 rounded-full bg-black/10" />
      <div className="h-8 w-4/5 rounded bg-black/10 xl:h-10" />
      <div className="mt-3 h-8 w-3/5 rounded bg-black/10 xl:h-10" />
      <div className="mt-5 h-4 w-full max-w-xl rounded bg-black/10" />
      <div className="mt-2 h-4 w-2/3 rounded bg-black/10" />
      <div className="mt-7 h-13 w-full rounded-xl bg-black/10 sm:w-56" />
    </aside>
  </section>
);

/* Error state */
const ProcessError = ({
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
  <section role="alert" className="px-4 py-16 sm:px-8">
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-[#FFD700] bg-white px-6 py-10 text-center shadow-lg">
      <div
        aria-hidden
        className="mb-4 grid size-12 place-items-center rounded-full border border-[#FFD700] bg-[#FFD700]/10 text-xl text-[#FFD700]"
      >
        !
      </div>
      <h3 className="text-base font-bold">{title}</h3>
      <p className="mt-1 text-sm text-[#111]/60">{description}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 cursor-pointer rounded-xl bg-linear-to-r from-[#D9A441] to-[#F2D07A] px-6 py-2.5 text-sm font-bold text-[#081114] transition hover:-translate-y-0.5"
      >
        {retryLabel}
      </button>
    </div>
  </section>
);

/* ---------------------------- Component ----------------------------- */

const WorkingProcess = () => {
  const { t, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useGetOurProcessQuery();

  if (isLoading) return <ProcessSkeleton label={t("process.loading")} />;

  if (isError) {
    return (
      <ProcessError
        title={t("process.errorTitle")}
        description={t("process.errorDesc")}
        retryLabel={t("process.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  // First record that is not deleted
  const process = data?.find((p) => !p.isDeleted);

  // Request succeeded but there is no record
  if (!process) return null;

  // Current language, falling back to English
  const loc = (v?: Localized) => v?.[lang] || v?.en || "";

  const steps = process.processSteps ?? [];
  const cols = Math.min(Math.max(steps.length, 1), 3);

  return (
    <section className={SECTION_CLASS}>
      {/* LEFT (right side in Arabic) */}
      <div className="relative px-4 py-12 sm:px-8 xl:py-14 xl:pb-24 xl:ps-14 xl:pe-12">
        {/* pointer-shaped image, top part only; the point flips in RTL */}
        <div
          className="absolute inset-x-0 top-0 h-84 bg-cover bg-top xl:[clip-path:polygon(0_0,94%_0,100%_50%,94%_100%,0_100%)] xl:rtl:[clip-path:polygon(6%_0,100%_0,100%_100%,6%_100%,0_50%)]"
          style={{ backgroundImage: `url('${process.bgImg || FALLBACK_BG}')` }}
        >
          <div className="absolute inset-0 bg-linear-to-b from-[#1E40AF]/55 via-[#1E3A8A]/35 to-[#1E1B6B]/55" />
        </div>

        <div className="relative">
          {/* badge */}
          <div className="mx-auto flex w-fit items-center gap-3 rounded-full border border-[#FFD700]/50 bg-black px-6 py-2 text-base font-bold uppercase tracking-[0.12em] text-white shadow-lg rtl:tracking-normal sm:px-10 sm:py-2.5 sm:text-2xl">
            <span className="h-px w-8 bg-[#FFD700]" />
            <span className="text-[#FFD700]">{loc(process.subTitle)}</span>
            <span className="h-px w-8 bg-[#FFD700]" />
          </div>

          <ConnectingLines cols={cols} />

          {/* steps */}
          {steps.length > 0 && (
            <div
              style={{ "--cols": cols, ...gridWidth(cols) } as CSSProperties}
              className={GRID_CLASS}
            >
              {steps.map((step, i) => (
                <article
                  key={step._id ?? i}
                  className="group relative rounded-3xl border border-[#FFD700]/30 bg-white px-5 pb-7 pt-14 text-center shadow-lg transition duration-300 hover:-translate-y-1 hover:border-[#0174ad]/40 hover:shadow-xl xl:mx-3"
                >
                  <div className="absolute -top-12 left-1/2 size-24 -translate-x-1/2 overflow-hidden rounded-full border-[3px] border-[#FFD700] bg-black shadow-md">
                    {/* Plain <img> so Cloudinary URLs work without next.config domains */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={step.img || FALLBACK_ICON}
                      alt={loc(step.title)}
                      width={160}
                      height={160}
                      className="size-full object-cover"
                    />
                  </div>

                  <span className="bg-linear-to-r from-[#1E1B6B] to-[#1E1B6B] bg-clip-text text-sm font-extrabold tracking-widest text-transparent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1 text-lg font-semibold leading-snug">
                    {loc(step.title)}
                  </h3>
                  <span className="mx-auto my-3 block h-0.5 w-10 bg-linear-to-r from-[#1E1B6B] to-[#1E1B6B]" />
                  <p className="text-sm leading-relaxed text-[#111]/65">
                    {loc(step.shortDesc)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT (left side in Arabic) */}
      <aside className="flex flex-col justify-center px-4 py-12 sm:px-8 xl:border-[#FFD700]/30 xl:px-12">
        <span className="mb-4 block h-1 w-14 rounded-full bg-linear-to-r from-[#0174ad] to-[#FFD700]" />
        <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl xl:text-4xl">
          {loc(process.title)}{" "}
          <span className=" bg-[#1E1B6B] bg-clip-text text-transparent">
            {loc(process.highlightText)}
          </span>
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-[#111]/70">
          {loc(process.shortDesc)}
        </p>

        <div className="mt-7 w-full sm:w-fit">
          <ThemeBtn
            text={loc(process.buttonText) || t("process.cta")}
            icon={
              <HiArrowRight className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            }
            url={safeLink(loc(process.buttonLink))}
            className="group flex h-13 w-full min-w-0 items-center justify-center gap-3 rounded-xl bg-linear-to-r from-[#FFD700] via-[#FFDF40] to-[#FFC107] px-8 text-sm font-bold text-[#1E1B6B] shadow-[0_8px_25px_rgba(255,215,0,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(255,215,0,0.4)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-56"
          />
        </div>
      </aside>
    </section>
  );
};

export default WorkingProcess;
