/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import { useGetServiceByIdQuery } from "@/store/servicesApi";
import { useLanguage } from "@/providers/LanguageContext";
import Image from "next/image";
import { useParams } from "next/navigation";
import React, { useMemo, useRef } from "react";
// @ts-ignore
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";

// theme: gold #FFD700, indigo #1E1B6B
const GOLD = "bg-[#FFD700]";

type Localized = { en?: string; ar?: string };
type Lang = "en" | "ar";

const pick = (v: Localized | undefined, lang: Lang): string =>
  v?.[lang] || v?.en || v?.ar || "";

interface Photo {
  src: string;
  alt: string;
}

const SLIDES_TO_SHOW = 4; // desktop (tablet 2, mobile 1)

const ArrowIcon = ({ direction }: { direction: "left" | "right" }) => (
  <svg
    viewBox="0 0 24 24"
    className={`h-4 w-4 ${direction === "left" ? "rotate-180" : ""}`}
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
  "absolute top-1/2 z-10 h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-[#FFD700] bg-[#1E1B6B]/90 text-[#FFD700] shadow-lg backdrop-blur transition duration-300 hover:scale-110 hover:bg-[#FFD700] hover:text-[#1E1B6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1B6B]";

/* ------------------------- Loading skeleton ------------------------- */

const GallerySkeleton = () => (
  <div
    role="status"
    aria-label="Loading photos"
    className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
  >
    {Array.from({ length: SLIDES_TO_SHOW }).map((_, i) => (
      <div
        key={i}
        className={`aspect-4/3 animate-pulse rounded-3xl border border-[#FFD700]/50 bg-[#1E1B6B]/10 ${
          i === 0 ? "" : i === 1 ? "hidden sm:block" : "hidden lg:block"
        }`}
      />
    ))}
  </div>
);

/* ---------------------------- Error state --------------------------- */

const ErrorBox = ({ onRetry }: { onRetry: () => void }) => (
  <div
    role="alert"
    className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-[#1E1B6B]/20 bg-white/90 px-6 py-10 text-center shadow-lg"
  >
    <div
      aria-hidden
      className="mb-4 grid size-12 place-items-center rounded-full bg-[#1E1B6B] text-xl font-bold text-[#FFD700]"
    >
      !
    </div>
    <h3 className="text-base font-bold text-[#1E1B6B]">
      Couldn&apos;t load the photos
    </h3>
    <p className="mt-1 text-sm text-[#1E1B6B]/75">
      Check your connection and try again.
    </p>
    <button
      type="button"
      onClick={onRetry}
      className={`mt-5 cursor-pointer rounded-xl px-6 py-2.5 text-sm font-bold text-[#1E1B6B] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E1B6B] ${GOLD}`}
    >
      Retry
    </button>
  </div>
);

/* ---------------------------- section ---------------------------- */

const PhotoGallery = () => {
  const { lang } = useLanguage();
  const sliderRef = useRef<Slider>(null);

  // route: /services/[name]/[id]
  const params = useParams<{ id?: string | string[] }>();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id ?? "");

  // this endpoint takes { id, lang? }. Leave `lang` out so we get { en, ar }
  const { data, isLoading, isError, refetch } = useGetServiceByIdQuery(
    { id },
    { skip: !id },
  );

  const photos = useMemo<Photo[]>(() => {
    const title = pick(data?.title, lang);
    return (data?.SliderImages ?? []).filter(Boolean).map((src, i) => ({
      src,
      alt: title ? `${title} ${i + 1}` : `Photo ${i + 1}`,
    }));
  }, [data, lang]);

  // Loaded fine but this service has no slider images
  if (!isLoading && !isError && photos.length === 0) return null;

  const n = photos.length;

  // Sliding only makes sense when there are more photos than fit on screen.
  // That number changes per breakpoint (mobile 1, tablet 2, desktop 4), so
  // loop / autoplay and the arrows are decided per breakpoint too.
  const arrowVisibility = [
    n > 1 ? "flex" : "hidden",
    n > 2 ? "sm:flex" : "sm:hidden",
    n > SLIDES_TO_SHOW ? "lg:flex" : "lg:hidden",
  ].join(" ");

  // never ask for more slides per view than we have photos
  const show = (n: number) => Math.max(1, Math.min(n, photos.length));

  const settings = {
    dots: false,
    arrows: false, // we draw our own arrows below
    infinite: n > 1,
    autoplay: n > 1,
    autoplaySpeed: 4000,
    pauseOnHover: true,
    speed: 700,
    cssEase: "cubic-bezier(0.22, 1, 0.36, 1)",
    swipeToSlide: true,
    touchThreshold: 12,
    waitForAnimate: false,

    // mobile-first: 1 on mobile, 2 on tablet (640px+), 4 on desktop (1024px+)
    mobileFirst: true,
    slidesToShow: 1,
    slidesToScroll: 1,
    responsive: [
      {
        breakpoint: 640,
        settings: {
          slidesToShow: show(2),
          slidesToScroll: 1,
          infinite: n > 2,
          autoplay: n > 2,
        },
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: show(SLIDES_TO_SHOW),
          slidesToScroll: 1,
          infinite: n > SLIDES_TO_SHOW,
          autoplay: n > SLIDES_TO_SHOW,
        },
      },
    ],
  };

  return (
    <section
      aria-busy={isLoading}
      className="relative isolate bg-white py-14 sm:py-20 lg:py-24"
    >
      {/* Background image */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/img/banner/bg7.avif')" }}
      />
      {/* Soft white wash */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-white/90" />
      {/* Gold glow, top center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-112.5"
        style={{
          background:
            "radial-gradient(ellipse 55% 75% at 50% 0%, rgba(255,215,0,0.18), transparent 75%)",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <GallerySkeleton />
        ) : isError ? (
          <ErrorBox onRetry={() => void refetch()} />
        ) : (
          /* slider */
          <div className="relative" dir="ltr">
            {n > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => sliderRef.current?.slickPrev()}
                  className={`${arrowClass} ${arrowVisibility} left-2 sm:left-3`}
                >
                  <ArrowIcon direction="left" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => sliderRef.current?.slickNext()}
                  className={`${arrowClass} ${arrowVisibility} right-2 sm:right-3`}
                >
                  <ArrowIcon direction="right" />
                </button>
              </>
            )}

            {/* negative margin + slide padding = even gaps with no edge offset */}
            <div className="-mx-2 sm:-mx-3">
              <Slider ref={sliderRef} {...settings}>
                {photos.map((photo, i) => (
                  <div key={`${photo.src}-${i}`} className="px-2 sm:px-3">
                    <div className="group relative aspect-4/3 overflow-hidden rounded-3xl border border-[#1E1B6B]/20 bg-[#1E1B6B] transition duration-300 hover:border-[#FFD700] hover:shadow-[0_28px_60px_-25px_rgba(30,27,107,0.55)]">
                      {/* blurred copy of the photo fills the empty space */}
                      <Image
                        src={photo.src}
                        alt=""
                        aria-hidden="true"
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="scale-125 object-cover opacity-60 blur-2xl"
                      />

                      {/* the actual photo, fully visible and never cropped */}
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        className="object-contain p-1.5 transition duration-700 group-hover:scale-105"
                        priority={i === 0}
                      />

                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 ${GOLD}`}
                      />
                    </div>
                  </div>
                ))}
              </Slider>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default PhotoGallery;
