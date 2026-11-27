/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import Title from "../components/Title";
import { useGetDevelopersQuery } from "@/store/developersAPI";
import { useLanguage } from "@/providers/LanguageContext";

type Localized = { en?: string; ar?: string };

/* Adjust these fields to match your API response */
export interface Developer {
  _id: string;
  developerName: Localized;
  shortDesc: Localized;
  img: string;
  status?: string;
}

const BG_IMAGE = "/img/banner/bg13.avif";

/* Centered wrapping row: 1 col mobile, 2 cols sm, 4 cols lg (works for any count) */
const ROW = "mt-12 flex flex-wrap justify-center gap-5";
const CELL = "w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]";

/* Loading skeleton */
const CardsSkeleton = ({ label }: { label: string }) => (
  <div role="status" aria-busy="true" aria-label={label} className={ROW}>
    {Array.from({ length: 4 }).map((_, i) => (
      <div
        key={i}
        className={`${CELL} animate-pulse rounded-3xl border border-white/70 bg-white/60 p-6 backdrop-blur-xl`}
      >
        <div className="h-24 rounded-2xl bg-black/5" />
        <div className="mt-5 h-4 w-32 rounded-full bg-black/10" />
        <div className="mt-4 space-y-2">
          <div className="h-3 w-full rounded-full bg-black/10" />
          <div className="h-3 w-full rounded-full bg-black/10" />
          <div className="h-3 w-2/3 rounded-full bg-black/10" />
        </div>
      </div>
    ))}
  </div>
);

/* Error state */
const CardsError = ({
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
  <div
    role="alert"
    className="mx-auto mt-12 flex max-w-lg flex-col items-center rounded-3xl border border-white/70 bg-white/70 px-6 py-10 text-center shadow-[0_8px_30px_-12px_rgba(17,17,17,0.15)] backdrop-blur-xl"
  >
    <div
      aria-hidden
      className="mb-4 grid size-12 place-items-center rounded-full bg-[#FFD700]/15 text-xl text-[#FFD700]"
    >
      !
    </div>
    <h3 className="text-base font-bold">{title}</h3>
    <p className="mt-1 text-sm text-[#111]/60">{description}</p>
    <button
      type="button"
      onClick={onRetry}
      className="mt-5 cursor-pointer rounded-full bg-linear-to-r from-[#D9A441] to-[#F2D07A] px-7 py-2.5 text-sm font-bold text-[#081114] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      {retryLabel}
    </button>
  </div>
);

const Partnership = () => {
  const { t, lang } = useLanguage();
  const isRtl = lang === "ar";

  const { data, isLoading, isError, refetch } = useGetDevelopersQuery();

  // @ts-ignore
  const developers: Developer[] = (data ?? []).filter(
    // @ts-ignore
    (d: Developer) => !d.status || d.status === "active",
  );

  // Current language, falling back to the other one
  const loc = (v?: Localized) =>
    v?.[isRtl ? "ar" : "en"] || v?.en || v?.ar || "";

  const renderBody = () => {
    if (isLoading) return <CardsSkeleton label={t("dev.loading")} />;

    if (isError) {
      return (
        <CardsError
          title={t("dev.errorTitle")}
          description={t("dev.errorDesc")}
          retryLabel={t("dev.retry")}
          onRetry={() => void refetch()}
        />
      );
    }

    if (developers.length === 0) return null;

    return (
      <ul className={ROW}>
        {developers.map((dev) => (
          <li
            key={dev._id}
            className={`${CELL} group relative flex flex-col rounded-3xl border border-white/70 bg-white/70 p-6 shadow-[0_8px_30px_-12px_rgba(17,17,17,0.15)] backdrop-blur-xl transition duration-300 hover:-translate-y-1.5 hover:border-[#FFD700]/60 hover:shadow-[0_28px_50px_-20px_rgba(200,161,91,0.55)] motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
          >
            {/* soft gold glow on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 size-44 rounded-full bg-[#FFD700]/25 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100 ltr:-right-16 rtl:-left-16"
            />

            {/* logo tile */}
            <div className="relative grid h-24 place-items-center rounded-2xl bg-linear-to-br from-[#FBF7EE] to-white p-4 ring-1 ring-[#FFD700]/20">
              {dev.img && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={dev.img}
                  alt={loc(dev.developerName)}
                  onError={(e) => (e.currentTarget.hidden = true)}
                  className="max-h-14 w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                />
              )}
            </div>

            {/* text */}
            <div className="relative mt-5 flex flex-1 flex-col text-start">
              <h3 className="text-lg font-semibold leading-6 tracking-tight">
                {loc(dev.developerName)}
              </h3>
              <p className="mt-2 line-clamp-4 text-sm leading-6 text-[#111]/60">
                {loc(dev.shortDesc)}
              </p>
              <span
                aria-hidden="true"
                className="mt-5 h-1 w-8 rounded-full bg-[#FFD700] transition-all duration-300 group-hover:w-14"
              />
            </div>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <section className="relative isolate overflow-x-clip bg-[#F4F8F5] pb-28 pt-12 text-[#111]">
      {/* Background image with a soft fade */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={BG_IMAGE}
        alt=""
        aria-hidden
        className="absolute inset-0 -z-10 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-[#F4F8F5]/70 to-[#F4F8F5]/85" />

      <div className="mx-auto max-w-8xl px-4 sm:px-8 lg:px-10">
        <Title
          title={t("dev.title")}
          colorTitle={t("dev.colorTitle")}
          subtitle=""
          watermark={t("dev.title")}
        />

        {renderBody()}
      </div>
    </section>
  );
};

export default Partnership;
