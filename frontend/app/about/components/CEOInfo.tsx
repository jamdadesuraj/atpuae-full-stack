"use client";

import { useLanguage } from "@/providers/LanguageContext";
import type { ILocalizedText } from "@/store/aboutUsApi";
import { useGetCEOIntroQuery } from "@/store/ceoIntroApi";
import Image from "next/image";
import { FaQuoteLeft } from "react-icons/fa";

/* ----------------------------- Content ----------------------------- */
const TOP_FILL = "#ffffff";
const GOLD = "#FFD700";

/* ---------------------------- Component ----------------------------- */

const CEOInfo = () => {
  const { t, lang } = useLanguage();
  const { data: list, isLoading, isError, refetch } = useGetCEOIntroQuery();

  // single document: the page uses the first one
  const data = list?.[0];
  const tx = (v?: ILocalizedText) => v?.[lang] ?? "";

  if (isLoading) {
    return (
      <section className="bg-[#1E1B6B] py-20 text-center text-white/80">
        {t("aboutUs.loading")}
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="bg-[#1E1B6B] py-20 text-center text-white/80">
        <p>{t("aboutUs.error")}</p>
        <button
          onClick={() => refetch()}
          className="mt-4 rounded-full bg-[#FFD700] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#1E1B6B]"
        >
          {t("aboutUs.retry")}
        </button>
      </section>
    );
  }

  return (
    <section className="relative isolate -mt-px overflow-x-clip bg-[#1E1B6B] pb-20 pt-28 text-white lg:pb-28 lg:pt-36">
      {/* background image (from API) + dark overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: `url('${data.bgImg}')` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-[#1E1B6B]/40 via-[#1E1B6B]/70 to-[#1E1B6B]/90"
      />

      {/* soft gold glow behind the photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/3 -z-10 h-96 w-96 rounded-full bg-[#FFD700]/20 blur-3xl"
      />

      {/* top fade: blends the image into the section above */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-24"
        style={{ background: `linear-gradient(${TOP_FILL}, transparent)` }}
      />

      {/* top curve */}
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 -top-px h-10 w-full overflow-visible lg:h-14"
      >
        <path d="M0 0H1440V60Q720 -60 0 60Z" fill={TOP_FILL} />
        <path
          d="M0 60Q720 -60 1440 60"
          fill="none"
          stroke={GOLD}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        {/* ------------------------ Left: info ------------------------ */}
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="rounded-full border border-[#FFD700] bg-[#1E1B6B]/40 px-5 py-1.5 text-sm font-extrabold tracking-[0.2em] text-[#FFD700]">
              {tx(data.subTitle)}
            </span>
          </div>

          <h2 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            {tx(data.title)}{" "}
            <span className="text-[#FFD700]">{tx(data.highlightText)}</span>
          </h2>

          <p className="mt-5 max-w-lg text-base leading-7 text-white/85">
            {tx(data.shortDesc)}
          </p>

          {/* quote card */}
          <figure className="relative mt-8 max-w-lg rounded-2xl border border-[#FFD700]/30 bg-white/5 p-6 pl-8 backdrop-blur-sm">
            <span className="absolute inset-y-4 left-0 w-1 rounded-full bg-[#FFD700]" />
            <FaQuoteLeft className="text-2xl text-[#FFD700]" />
            <blockquote className="mt-3 text-base italic leading-7 text-white/90">
              {tx(data.quote)}
            </blockquote>
            <figcaption className="mt-4 text-sm font-semibold text-[#FFD700]">
              {tx(data.ceoName)}
              <span className="font-normal text-white/60">
                {" "}
                · {tx(data.designation)}
              </span>
            </figcaption>
          </figure>

          {/* markets */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-widest text-white/60">
              {tx(data.presentLabel)}
            </span>
            {data.locations.map((m, i) => (
              <span
                key={i}
                className="rounded-full border border-[#FFD700]/50 bg-[#1E1B6B]/40 px-3.5 py-1 text-xs font-semibold text-white transition-colors duration-300 hover:bg-[#FFD700] hover:text-[#1E1B6B]"
              >
                {tx(m)}
              </span>
            ))}
          </div>
        </div>

        {/* ------------------------ Right: photo ------------------------ */}
        <div className="relative mx-auto w-full max-w-sm lg:max-w-none lg:pl-6">
          <div className="relative mx-auto w-full max-w-sm">
            {/* offset gold outline */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-full rounded-b-3xl border border-[#FFD700]"
            />

            {/* photo */}
            <div className="relative aspect-4/5 overflow-hidden rounded-t-full rounded-b-3xl border-2 border-[#FFD700] bg-[#1E1B6B] shadow-2xl shadow-[#1E1B6B]/50">
              <Image
                src={data.ceoImg}
                alt={tx(data.ceoName)}
                fill
                sizes="(max-width: 1024px) 90vw, 400px"
                className="object-cover object-top"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#1E1B6B]/70 via-transparent to-transparent" />
            </div>

            {/* name plate */}
            <div className="absolute -bottom-6 left-1/2 w-[88%] -translate-x-1/2 rounded-xl border border-[#FFD700] bg-[#1E1B6B]/80 px-5 py-3 text-center backdrop-blur-md">
              <p className="text-base font-bold text-white">
                {tx(data.ceoName)}
              </p>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#FFD700]">
                {tx(data.designation)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CEOInfo;
