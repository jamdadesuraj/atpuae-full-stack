"use client";

import ThemeBtn from "@/app/components/ThemeBtn";
import { useGetFaqsQuery } from "@/store/faqApi";
import { useLanguage } from "@/providers/LanguageContext";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  HiOutlinePlus,
  HiOutlineMinus,
  HiOutlineChatBubbleLeftRight,
} from "react-icons/hi2";

type Localized = { en: string; ar: string };

/* Adjust these fields to match your API response */
export interface FaqItem {
  _id: string;
  question: Localized;
  answer: Localized;
  isDeleted?: boolean;
}

/*
  Palette
  Gold   : #FFD700
  Indigo : #1E1B6B
*/

const SECTION = "relative isolate bg-white py-16 sm:py-20 lg:py-24";

/* Shared background layers */
const Background = () => (
  <>
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/img/banner/bg1.avif')" }}
    />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-white/85" />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-112.5"
      style={{
        background:
          "radial-gradient(ellipse 55% 75% at 50% 0%, rgba(255,215,0,0.2), transparent 75%)",
      }}
    />
  </>
);

/* Loading skeleton */
const FaqSkeleton = ({ label }: { label: string }) => (
  <section
    role="status"
    aria-busy="true"
    aria-label={label}
    className={SECTION}
  >
    <Background />
    <div className="mx-auto max-w-4xl animate-pulse px-4 sm:px-6 lg:px-8">
      <div className="mb-5 h-10 w-64 rounded bg-[#1E1B6B]/10" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-2xl border border-[#1E1B6B]/10 bg-white px-6 py-5"
          >
            <div className="size-9 shrink-0 rounded-xl bg-[#1E1B6B]/10" />
            <div className="h-4 flex-1 rounded bg-[#1E1B6B]/10" />
            <div className="size-9 shrink-0 rounded-full bg-[#1E1B6B]/10" />
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* Error state */
const FaqError = ({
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

const Faq = () => {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState<number | null>(0);

  const { data, isLoading, isError, refetch } = useGetFaqsQuery();

  if (isLoading) return <FaqSkeleton label={t("faq.loading")} />;

  if (isError) {
    return (
      <FaqError
        title={t("faq.errorTitle")}
        description={t("faq.errorDesc")}
        retryLabel={t("faq.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  // Current language, falling back to English
  const loc = (v?: Localized) => v?.[lang] || v?.en || "";

  const items = (data ?? []).filter((f) => !f.isDeleted);

  return (
    <section className={SECTION}>
      <Background />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          {/* Title */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="inline-block border-b-2 border-[#FFD700] pb-0.5 text-xs font-semibold uppercase tracking-widest text-[#1E1B6B] rtl:tracking-normal">
                {t("faq.explore")}
              </p>
              <h3 className="mt-2 text-xl font-bold text-[#1E1B6B] sm:text-2xl">
                {t("faq.title")}
              </h3>
            </div>

            {items.length > 0 && (
              <span className="shrink-0 rounded-full border border-[#FFD700] bg-[#FFD700]/20 px-3 py-1.5 text-xs font-semibold text-[#1E1B6B]">
                {items.length} {t("faq.questions")}
              </span>
            )}
          </div>

          {/* Accordion */}
          <div className="space-y-3">
            {items.length === 0 && (
              <div className="rounded-2xl border border-[#1E1B6B]/10 bg-white px-5 py-12 text-center shadow-sm">
                <HiOutlineChatBubbleLeftRight className="mx-auto h-9 w-9 text-[#FFD700]" />
                <h4 className="mt-4 font-semibold text-[#1E1B6B]">
                  {t("faq.emptyTitle")}
                </h4>
                <p className="mt-2 text-sm text-[#1E1B6B]/60">
                  {t("faq.emptyDesc")}
                </p>
              </div>
            )}

            {items.map((item, i) => {
              const isOpen = open === i;

              return (
                <div
                  key={item._id}
                  className={`group overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                    isOpen
                      ? "border-[#FFD700] shadow-[0_8px_30px_rgba(30,27,107,0.12)]"
                      : "border-[#1E1B6B]/10 shadow-sm hover:border-[#FFD700] hover:shadow-md"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-5 text-start sm:gap-5 sm:px-6"
                  >
                    {/* Number */}
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-colors duration-300 ${
                        isOpen
                          ? "bg-[#FFD700] text-[#1E1B6B]"
                          : "bg-[#1E1B6B]/5 text-[#1E1B6B]/60 group-hover:bg-[#FFD700]/30 group-hover:text-[#1E1B6B]"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    {/* Question */}
                    <span
                      className={`flex-1 text-sm font-semibold leading-6 text-[#1E1B6B] transition-opacity sm:text-base ${
                        isOpen ? "opacity-100" : "opacity-80"
                      }`}
                    >
                      {loc(item.question)}
                    </span>

                    {/* Toggle */}
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isOpen
                          ? "rotate-180 bg-[#1E1B6B] text-[#FFD700]"
                          : "bg-[#FFD700]/20 text-[#1E1B6B] group-hover:bg-[#FFD700]"
                      }`}
                    >
                      {isOpen ? (
                        <HiOutlineMinus className="h-4 w-4" />
                      ) : (
                        <HiOutlinePlus className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {/* Answer */}
                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="ms-15 me-4 border-t border-[#1E1B6B]/10 pb-5 pt-4 sm:ms-19.5 sm:me-6">
                        <p className="text-sm leading-7 text-[#1E1B6B]/75">
                          {loc(item.answer)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Support CTA */}
          <div className="mt-12 flex flex-col items-center justify-between gap-5 rounded-2xl bg-[#1E1B6B] p-6 text-center text-white sm:flex-row sm:p-8 sm:text-start">
            <div>
              <h3 className="text-lg font-bold text-[#FFD700] sm:text-xl">
                {t("faq.stillTitle")}
              </h3>
              <p className="mt-2 text-sm leading-6 text-white/70">
                {t("faq.stillDesc")}
              </p>
            </div>

            <ThemeBtn
              text={t("faq.contact")}
              onClick={() => router.push("/contact")}
              className="min-w-0! rounded-xl border-[#FFD700] bg-[#FFD700] px-5 py-3 font-bold text-[#1E1B6B] shadow-[0_8px_20px_-8px_rgba(255,215,0,0.6)] hover:bg-white hover:shadow-[0_10px_24px_-8px_rgba(255,215,0,0.85)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faq;
