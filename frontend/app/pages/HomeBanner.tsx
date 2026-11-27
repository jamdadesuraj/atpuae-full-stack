"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  HiArrowRight,
  HiPause,
  HiPlay,
  HiSpeakerWave,
  HiSpeakerXMark,
} from "react-icons/hi2";
import ThemeBtn from "@/app/components/ThemeBtn";
import { useGetHomeBannerQuery } from "@/store/homeBannerApi";
import { useLanguage } from "@/providers/LanguageContext";

type Localized = { en: string; ar: string };

export interface Banner {
  _id: string;
  bgVideo: string;
  title: Localized;
  subTitle: Localized;
  shortDesc: Localized;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

const SECTION =
  "relative h-[calc(100svh+4rem)] min-h-137.5 w-full bg-black md:h-[calc(100svh-10.5rem)] md:min-h-180";

const ControlBtn = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className="grid size-10 cursor-pointer place-items-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:border-[#FFD700] hover:bg-[#FFD700] md:size-11"
  >
    {children}
  </button>
);

const BannerSkeleton = ({ label }: { label: string }) => (
  <section
    className={SECTION}
    role="status"
    aria-busy="true"
    aria-label={label}
  >
    <div className="absolute inset-0 animate-pulse bg-linear-to-br from-neutral-900 via-neutral-800 to-neutral-900" />
    <div className="absolute inset-0 bg-linear-to-t from-black via-black/45 to-transparent" />
    <div className="relative z-10 mx-auto flex h-full max-w-8xl items-end px-4 pb-16 sm:px-6 md:pb-24 lg:px-10">
      <div className="w-full max-w-2xl animate-pulse space-y-4">
        <div className="h-7 w-40 rounded-full bg-white/10" />
        <div className="h-10 w-full max-w-lg rounded-lg bg-white/10 md:h-14" />
        <div className="h-10 w-3/4 rounded-lg bg-white/10 md:h-14" />
        <div className="h-4 w-full max-w-xl rounded bg-white/10" />
        <div className="h-4 w-2/3 rounded bg-white/10" />
        <div className="mt-7 h-13 w-full rounded-xl bg-white/10 sm:w-56" />
      </div>
    </div>
  </section>
);

const BannerError = ({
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
  <section className={SECTION} role="alert">
    <div className="absolute inset-0 bg-linear-to-br from-neutral-900 via-black to-neutral-900" />
    <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
      <div
        aria-hidden
        className="mb-5 grid size-14 place-items-center rounded-full border border-[#FFD700]/50 bg-[#FFD700]/10 text-2xl text-[#FFD700]"
      >
        !
      </div>
      <h2 className="text-xl font-bold text-white md:text-2xl">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-white/70 md:text-base">
        {description}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 cursor-pointer rounded-xl bg-linear-to-r from-[#D9A441] to-[#F2D07A] px-8 py-3 text-sm font-bold text-[#081114] transition hover:-translate-y-0.5"
      >
        {retryLabel}
      </button>
    </div>
  </section>
);

const HomeBanner = () => {
  const { t, lang } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true); // autoplay requires muted

  const { data, isLoading, isError, refetch } = useGetHomeBannerQuery();

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  // loading title

  if (isLoading) return <BannerSkeleton label={t("banner.loading")} />;

  if (isError) {
    return (
      <BannerError
        title={t("banner.errorTitle")}
        description={t("banner.errorDesc")}
        retryLabel={t("banner.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  // Prefer the active banner, fall back to the first one
  const banner = data?.find((b) => b.status === "active") ?? data?.[0];

  // Request succeeded but there is no banner record
  if (!banner) return null;

  // Current language, falling back to English
  const loc = (v?: Localized) => v?.[lang] || v?.en || "";

  return (
    <section className={SECTION}>
      <video
        ref={videoRef}
        src={banner.bgVideo}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 size-full object-cover motion-reduce:hidden"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-[#1E1B6B]/30 via-[#1E1B6B]/10 to-transparent"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-r from-[#1E1B6B]/20 via-[#1E1B6B]/5 to-transparent rtl:bg-linear-to-l"
      />

      <div className="relative z-10 mx-auto flex h-full max-w-8xl items-end px-4 pb-16 sm:px-6 md:pb-24 lg:px-10">
        <div className="max-w-2xl pe-14 md:pe-0">
          <span className="inline-block rounded-full border border-[#F5C518]/50 bg-[#FFD700]/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#FFD700] rtl:tracking-normal">
            {loc(banner.subTitle)}
          </span>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white sm:text-4xl md:text-5xl">
            {loc(banner.title)}
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 md:text-base">
            {loc(banner.shortDesc)}
          </p>

          <div className="mt-7 w-full sm:w-fit">
            <ThemeBtn
              text={t("banner.ctaBtn")}
              icon={
                <HiArrowRight className="transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              }
              url="/services"
              className="group flex h-13 w-full min-w-0 items-center justify-center gap-3 rounded-xl bg-linear-to-r from-[#FFD700] via-[#FFDF40] to-[#FFC107] px-8 text-sm font-bold text-[#1E1B6B] shadow-[0_8px_25px_rgba(255,215,0,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(255,215,0,0.4)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-56"
            />
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 right-4 z-20 flex gap-2 sm:right-6 md:bottom-6">
        <ControlBtn
          label={playing ? "Pause video" : "Play video"}
          onClick={togglePlay}
        >
          {playing ? <HiPause size={20} /> : <HiPlay size={20} />}
        </ControlBtn>
        <ControlBtn
          label={muted ? "Unmute video" : "Mute video"}
          onClick={toggleMute}
        >
          {muted ? <HiSpeakerXMark size={20} /> : <HiSpeakerWave size={20} />}
        </ControlBtn>
      </div>
    </section>
  );
};

export default HomeBanner;
