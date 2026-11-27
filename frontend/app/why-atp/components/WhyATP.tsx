"use client";

import Image from "next/image";
import { useGetWhyAtpQuery } from "@/store/whyAtpApi";
import { useLanguage } from "@/providers/LanguageContext";

type Localized = { en: string; ar: string };

export interface WhyAtpPoint {
  _id?: string;
  icon?: string;
  title: Localized;
  desc: Localized;
}

export interface WhyAtp {
  _id: string;
  badgeText: Localized;
  heading: Localized;
  desc: Localized;
  mainImg?: string;
  points: WhyAtpPoint[];
  isDeleted?: boolean;
}

const BG_IMAGE = "/img/banner/bg13.avif";
const FALLBACK_MAIN = "/img/banner/why-atp.webp";

const leaves = [
  { x: 14, y: 72, r: -20 },
  { x: 10, y: 60, r: -10 },
  { x: 8, y: 48, r: 0 },
  { x: 9, y: 36, r: 12 },
  { x: 13, y: 25, r: 25 },
  { x: 19, y: 15, r: 40 },
];

const Laurel = ({ flip = false }: { flip?: boolean }) => (
  <svg
    viewBox="0 0 40 90"
    aria-hidden="true"
    className="h-16 w-7 shrink-0"
    style={{ transform: flip ? "scaleX(-1)" : undefined }}
    fill="#D9A441"
  >
    <path
      d="M16 82 C6 66 4 42 12 22 C14 17 17 12 22 8"
      fill="none"
      stroke="#D9A441"
      strokeWidth="1.2"
    />
    {leaves.map((l, i) => (
      <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.r})`}>
        <ellipse cx="-4" cy="0" rx="2.6" ry="6.5" transform="rotate(-35)" />
        <ellipse cx="4" cy="-2" rx="2.4" ry="6" transform="rotate(35)" />
      </g>
    ))}
  </svg>
);

const SECTION = "relative isolate bg-[#F4F8F5] px-4 pb-28 pt-12 text-[#111]";

/* Shared background (sits behind all content) */
const Background = () => (
  <>
    <Image
      src={BG_IMAGE}
      alt=""
      aria-hidden
      fill
      sizes="100vw"
      className="-z-20 object-cover object-center"
    />
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-linear-to-b from-[#F4F8F5]/65 to-[#F4F8F5]/80"
    />
  </>
);

/* Loading skeleton */
const WhySkeleton = ({ label }: { label: string }) => (
  <section
    role="status"
    aria-busy="true"
    aria-label={label}
    className={SECTION}
  >
    <Background />
    <div className="relative z-10 mx-auto max-w-5xl animate-pulse">
      <div className="mx-auto h-9 w-40 rounded-full bg-black/10" />
      <div className="mt-6 grid items-start gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <div className="h-10 w-4/5 rounded bg-black/10" />
          <div className="mt-4 h-3 w-full max-w-md rounded bg-black/10" />
          <div className="mt-2 h-3 w-2/3 rounded bg-black/10" />
          <div className="mt-6 h-88 w-full rounded-2xl bg-black/10 sm:h-110" />
        </div>
        <div className="mt-10 space-y-9">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-start gap-4">
              <div className="size-9 shrink-0 rounded-full bg-black/10" />
              <div className="size-12 shrink-0 rounded-full bg-black/10" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-4 w-3/4 rounded bg-black/10" />
                <div className="h-3 w-full rounded bg-black/10" />
                <div className="h-3 w-5/6 rounded bg-black/10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

/* Error state */
const WhyError = ({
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
    <Background />
    <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-[#FFD700]/40 bg-white px-6 py-10 text-center shadow-lg">
      <div
        aria-hidden
        className="mb-4 grid size-12 place-items-center rounded-full border border-[#FFD700]/50 bg-[#FFD700]/10 text-xl text-[#FFD700]"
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

const WhyATP = () => {
  const { t, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useGetWhyAtpQuery();

  if (isLoading) return <WhySkeleton label={t("why.loading")} />;

  if (isError) {
    return (
      <WhyError
        title={t("why.errorTitle")}
        description={t("why.errorDesc")}
        retryLabel={t("why.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  const why = data?.find((w) => !w.isDeleted);

  // Request succeeded but there is no record
  if (!why) return null;

  // Current language, falling back to English
  const loc = (v?: Localized) => v?.[lang] || v?.en || "";

  // Heading is one string: last two words get the gradient
  const words = loc(why.heading).trim().split(/\s+/).filter(Boolean);
  const split = Math.max(words.length - 2, 0);
  const headLead = words.slice(0, split).join(" ");
  const headAccent = words.slice(split).join(" ");

  const points = why.points ?? [];

  return (
    <section className={SECTION}>
      <Background />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Badge */}
        <div className="flex justify-center">
          <span className="rounded-full border border-[#D9A441]/50 bg-[#FFF8E6] px-6 py-2 text-xs font-bold uppercase tracking-[0.25em] text-[#8A6414] shadow-sm rtl:tracking-normal">
            {loc(why.badgeText)}
          </span>
        </div>

        <div className="mt-6 grid items-start gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          {/* Left */}
          <div>
            <h2 className="text-3xl font-bold leading-tight text-[#111] sm:text-4xl">
              {headLead}{" "}
              <span className="bg-linear-to-r from-[#1E1B6B] to-[#1E1B6B] bg-clip-text text-transparent">
                {headAccent}
              </span>
            </h2>

            <p className="mt-4 max-w-md text-xs leading-6 text-slate-600 sm:text-[13px]">
              {loc(why.desc)}
            </p>

            <div className="relative mt-6 overflow-hidden rounded-2xl shadow-[0_18px_45px_rgba(0,0,0,0.18)]">
              {/* Plain <img> so Cloudinary URLs work without next.config domains */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={why.mainImg || FALLBACK_MAIN}
                alt={t("why.imgAlt")}
                width={820}
                height={646}
                className="h-88 w-full object-cover object-center sm:h-110"
              />

              {/* Trusted badge */}
              <div className="absolute bottom-3 start-3 flex items-center gap-1 rounded-xl border border-[#D9A441]/40 bg-[#FFF8E6]/95 px-3 py-2 shadow-lg backdrop-blur-sm">
                <Laurel />
                <div className="text-center">
                  <p className="text-[9px] font-bold uppercase leading-4 tracking-[0.15em] text-[#222] rtl:tracking-normal">
                    {t("why.trusted1")}
                    <br />
                    {t("why.trusted2")}
                    <br />
                    {t("why.trusted3")}
                  </p>
                  <span className="mx-auto mt-1 block h-0.5 w-4 rounded-full bg-[#D9A441]" />
                </div>
                <Laurel flip />
              </div>
            </div>
          </div>

          {/* Right: timeline */}
          {points.length > 0 && (
            <ol className="relative mt-10 space-y-9">
              <span
                aria-hidden="true"
                className="absolute bottom-5 start-4.5 top-5 w-px -translate-x-1/2 bg-[#D9A441]/40 rtl:translate-x-1/2"
              />

              {points.map((item, i) => (
                <li
                  key={item._id ?? i}
                  className="relative flex items-start gap-4"
                >
                  {/* Number */}
                  <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#1E1B6B] text-[10px] font-bold text-[#FFD700] shadow-md">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  {/* Icon */}
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#FFF3D6] shadow-[0_6px_18px_rgba(217,164,65,0.25)]">
                    {item.icon && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.icon}
                        alt=""
                        width={28}
                        height={28}
                        onError={(e) => (e.currentTarget.hidden = true)}
                        className="h-7 w-7 object-contain"
                      />
                    )}
                  </span>

                  {/* Text */}
                  <div className="min-w-0 pt-0.5">
                    <h3 className="text-base font-semibold text-[#111]">
                      {loc(item.title)}
                    </h3>
                    <p className="mt-1.5 text-justify text-xs leading-5 text-slate-600">
                      {loc(item.desc)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
};

export default WhyATP;
