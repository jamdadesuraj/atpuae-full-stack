"use client";

import { useGetSlidingTextQuery } from "@/store/slidingTextApi";
import { useLanguage } from "@/providers/LanguageContext";

type Localized = { en: string; ar: string };

export interface SlidingTextItem {
  _id: string;
  values: Localized[];
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const FALLBACK = "AL THARWANEYA";

type StripProps = {
  text: string;
  outline?: boolean;
  direction?: "left" | "right";
};

const Strip = ({ text, outline = false, direction = "left" }: StripProps) => (
  // dir="ltr" keeps the marquee animation direction the same in Arabic
  <div dir="ltr" className="marquee flex select-none overflow-hidden">
    {[0, 1].map((copy) => (
      <div
        key={copy}
        aria-hidden={copy === 1}
        className={`flex shrink-0 ${
          direction === "left" ? "marquee-left" : "marquee-right"
        }`}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className="flex items-center gap-8 whitespace-nowrap pr-8 text-6xl font-black uppercase leading-tight sm:text-8xl"
          >
            <span
              className={
                outline
                  ? `text-transparent ${
                      i % 2
                        ? "[-webkit-text-stroke:2px_#FFD700]"
                        : "[-webkit-text-stroke:2px_#0174ad]"
                    }`
                  : "bg-linear-to-r from-[#1E1B6B] via-[#FFD700] via-25% to-[#FFD700] bg-clip-text text-transparent"
              }
            >
              {text}
            </span>
            <span
              className={`size-3 rounded-full ${
                outline && i % 2 ? "bg-[#1E1B6B]" : "bg-[#FFD700]"
              }`}
            />
          </span>
        ))}
      </div>
    ))}
  </div>
);

/* Loading skeleton */
const StripSkeleton = ({ label }: { label: string }) => (
  <section
    role="status"
    aria-busy="true"
    aria-label={label}
    className="space-y-4 py-10"
  >
    <div className="h-16 w-full animate-pulse bg-black/10 sm:h-24" />
    <div className="h-16 w-full animate-pulse bg-black/10 sm:h-24" />
  </section>
);

const SlidingText = () => {
  const { t, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useGetSlidingTextQuery();

  if (isLoading) return <StripSkeleton label={t("sliding.loading")} />;

  if (isError) {
    return (
      <section role="alert" className="py-10 text-center">
        <p className="text-sm text-[#111]/60">{t("sliding.errorDesc")}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-3 cursor-pointer rounded-xl bg-linear-to-r from-[#FFD700] to-[#F2D07A] px-6 py-2.5 text-sm font-bold text-[#081114] transition hover:-translate-y-0.5"
        >
          {t("sliding.retry")}
        </button>
      </section>
    );
  }

  // Current language, falling back to English
  const loc = (v?: Localized) => v?.[lang] || v?.en || "";

  // Every record has a `values` array of { en, ar }; flatten them all
  const parts = (data ?? [])
    .filter((d) => !d.isDeleted)
    .flatMap((d) => d.values ?? [])
    .map(loc)
    .filter(Boolean);

  // Request succeeded but there is no text: render nothing
  if (parts.length === 0) return null;

  const text = parts.join(" · ") || FALLBACK;

  return (
    <section className="py-10">
      <Strip text={text} direction="left" />
      <Strip text={text} direction="right" outline />
    </section>
  );
};

export default SlidingText;
