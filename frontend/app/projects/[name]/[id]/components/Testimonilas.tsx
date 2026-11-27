/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import React, { useEffect, useRef, useState } from "react";
// @ts-ignore
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import { useGetTestimonialsQuery } from "@/store/testimonialsApi";
import { useLanguage } from "@/providers/LanguageContext";

/*
  Palette
  Gold   : #FFD700
  Indigo : #1E1B6B
  (Google and Trustpilot logos keep their brand colours.)
*/

type Localized = { en: string; ar: string };

export interface Testimonial {
  _id: string;
  clientName: Localized;
  designation: Localized;
  message: Localized;
  image?: string;
  rating?: number;
  status?: string;
  isDeleted?: boolean;
}

const GoogleIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <path
      fill="#FFC107"
      d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
    />
    <path
      fill="#FF3D00"
      d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
    />
  </svg>
);

const StarIcon = ({ filled }: { filled: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    className={`h-4 w-4 ${filled ? "text-[#FFD700]" : "text-[#1E1B6B]/15"}`}
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.6 7.1L12 17.6 5.8 21.3l1.6-7.1L2 9.5l7.1-.6L12 2z" />
  </svg>
);

const ArrowIcon = ({ direction }: { direction: "left" | "right" }) => (
  <svg
    viewBox="0 0 24 24"
    className={`h-3.5 w-3.5 ${direction === "left" ? "rotate-180" : ""}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const arrowClass =
  "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#FFD700] bg-[#1E1B6B] text-[#FFD700] shadow-md transition duration-300 hover:scale-110 hover:bg-[#FFD700] hover:text-[#1E1B6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]";

const SECTION = "relative isolate bg-white py-14 sm:py-20 lg:py-24";
const CARD =
  "relative mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#FFD700]/60 bg-linear-to-b from-white to-[#FFD700]/15 px-6 pb-10 pt-8 shadow-[0_20px_60px_-25px_rgba(255,215,0,0.7)] sm:px-16";

/* Shared background layers */
const Background = () => (
  <>
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-30 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/img/banner/services.avif')" }}
    />
    <div aria-hidden="true" className="absolute inset-0 -z-20 bg-white/80" />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-112.5"
      style={{
        background:
          "radial-gradient(ellipse 55% 75% at 50% 0%, rgba(255,215,0,0.24), transparent 75%)",
      }}
    />
  </>
);

/* Loading skeleton */
const TestimonialsSkeleton = ({ label }: { label: string }) => (
  <section
    role="status"
    aria-busy="true"
    aria-label={label}
    className={SECTION}
  >
    <Background />
    <div className={CARD}>
      <div className="animate-pulse">
        <div className="mx-auto h-3 w-28 rounded bg-[#1E1B6B]/10" />
        <div className="mx-auto mt-3 h-7 w-3/4 rounded bg-[#1E1B6B]/10" />
        <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-[#1E1B6B]/10" />
        <div className="mx-auto mt-8 space-y-2">
          <div className="h-4 w-full rounded bg-[#1E1B6B]/10" />
          <div className="h-4 w-5/6 rounded bg-[#1E1B6B]/10" />
          <div className="mx-auto h-4 w-2/3 rounded bg-[#1E1B6B]/10" />
        </div>
        <div className="mx-auto mt-6 h-10 w-48 rounded-full bg-[#1E1B6B]/10" />
      </div>
    </div>
  </section>
);

/* Error state */
const TestimonialsError = ({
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

const SLIDER_SETTINGS = {
  dots: false,
  arrows: false,
  infinite: true,
  slidesToShow: 1,
  slidesToScroll: 1,
  speed: 800,
  cssEase: "cubic-bezier(0.22, 1, 0.36, 1)",
  autoplay: true,
  autoplaySpeed: 5000,
  pauseOnHover: true,
  swipeToSlide: true,
  touchThreshold: 12,
  useTransform: true,
  waitForAnimate: false,
};

const Testimonials = () => {
  const { t, lang } = useLanguage();
  const sliderRef = useRef<Slider>(null);
  const { data, isLoading, isError, refetch } = useGetTestimonialsQuery();

  // Server and first client render always show the skeleton, so the HTML
  // matches even when RTK Query already has cached data on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isLoading) {
    return <TestimonialsSkeleton label={t("test.loading")} />;
  }

  if (isError) {
    return (
      <TestimonialsError
        title={t("test.errorTitle")}
        description={t("test.errorDesc")}
        retryLabel={t("test.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  const items = (data ?? []).filter(
    (item) => !item.isDeleted && (!item.status || item.status === "active"),
  );

  // Request succeeded but there are no testimonials
  if (items.length === 0) return null;

  // Current language, falling back to English
  const loc = (v?: Localized) => v?.[lang] || v?.en || "";

  return (
    <section className={SECTION}>
      <Background />

      <div className={CARD}>
        {/* decorative quote marks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute start-5 top-0 select-none font-serif text-8xl font-black leading-none text-[#FFD700] opacity-70"
        >
          &ldquo;
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 end-5 select-none font-serif text-8xl font-black leading-none text-[#FFD700] opacity-70"
        >
          &rdquo;
        </span>

        {/* static heading */}
        <div className="relative text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#1E1B6B] rtl:tracking-normal">
            {t("test.label")}
          </p>
          <h2 className="mx-auto mt-2 max-w-md text-2xl font-bold leading-tight tracking-tight text-[#1E1B6B] sm:text-3xl">
            {t("test.heading")}
          </h2>
          <div className="mx-auto mt-4 h-1 w-14 rounded-full bg-[#FFD700]" />
        </div>

        {/* The slider keeps a fixed left-to-right layout so the slide
            animation and arrows behave the same in both languages;
            only the text inside each slide follows the language direction. */}
        <div dir="ltr" className="relative mt-5">
          <button
            type="button"
            aria-label={t("test.prev")}
            onClick={() => sliderRef.current?.slickPrev()}
            className={`${arrowClass} -left-3 sm:-left-12`}
          >
            <ArrowIcon direction="left" />
          </button>
          <button
            type="button"
            aria-label={t("test.next")}
            onClick={() => sliderRef.current?.slickNext()}
            className={`${arrowClass} -right-3 sm:-right-12`}
          >
            <ArrowIcon direction="right" />
          </button>

          <div className="[&_.slick-slide]:h-auto [&_.slick-slide>div]:h-full [&_.slick-track]:flex">
            <Slider ref={sliderRef} {...SLIDER_SETTINGS}>
              {items.map((item) => {
                const rating = Math.min(Math.max(item.rating ?? 0, 0), 5);

                return (
                  <div key={item._id} className="h-full">
                    <figure
                      dir={lang === "ar" ? "rtl" : "ltr"}
                      className="flex h-full flex-col items-center px-8 text-center sm:px-4"
                    >
                      {rating > 0 && (
                        <div
                          className="mb-3 flex gap-0.5"
                          role="img"
                          aria-label={`${rating} / 5`}
                        >
                          {Array.from({ length: 5 }, (_, i) => (
                            <StarIcon key={i} filled={i < rating} />
                          ))}
                        </div>
                      )}

                      <blockquote className="min-h-22 text-base leading-7 text-[#1E1B6B]/85 sm:text-[17px]">
                        {loc(item.message)}
                      </blockquote>

                      <figcaption className="mt-5 flex items-center gap-3 text-start">
                        {item.image && (
                          // Plain <img> so Cloudinary URLs work without next.config domains
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={loc(item.clientName)}
                            width={44}
                            height={44}
                            onError={(e) => (e.currentTarget.hidden = true)}
                            className="size-11 shrink-0 rounded-full border-2 border-[#FFD700] object-cover"
                          />
                        )}
                        <div>
                          <p className="text-sm font-semibold text-[#1E1B6B]">
                            {loc(item.clientName)}
                          </p>
                          <p className="text-xs text-[#1E1B6B]/60">
                            {loc(item.designation)}
                          </p>
                        </div>
                        <span
                          aria-hidden="true"
                          className="h-6 w-px bg-[#1E1B6B]/20"
                        />
                        <GoogleIcon />
                      </figcaption>
                    </figure>
                  </div>
                );
              })}
            </Slider>
          </div>
        </div>

        {/* static rating badges */}
        <div className="relative mt-6 flex justify-center">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl bg-[#FFD700]/30 px-2 py-1.5 text-xs text-[#1E1B6B]/70">
            <span className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 shadow-sm">
              <GoogleIcon className="h-3.5 w-3.5" />
              {t("test.basedOn")}{" "}
              <strong className="text-[#1E1B6B]">
                {t("test.googleReviews")}
              </strong>
            </span>
            <span className="flex items-center gap-1.5 pe-2">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-[#00b67a]"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.6 7.1L12 17.6 5.8 21.3l1.6-7.1L2 9.5l7.1-.6L12 2z" />
              </svg>
              {t("test.rated")}{" "}
              <strong className="text-[#1E1B6B]">{t("test.excellent")}</strong>{" "}
              {t("test.onTrustpilot")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
