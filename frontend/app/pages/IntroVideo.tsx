"use client";

import { useLanguage } from "@/providers/LanguageContext";
import type { ILocalizedText } from "@/store/aboutUsApi";
import { useGetCEOIntroQuery } from "@/store/ceoIntroApi";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  FiMaximize,
  FiPause,
  FiPlay,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";

/* ----------------------------- Content ----------------------------- */

const MARQUEE_TEXT = "AL THARWANEYA · AL THARWANEYA · AL THARWANEYA ";
const MARQUEE_SECONDS = 60; // lower = faster, higher = slower
const VIDEO_SRC = "/img/home-banner/2.mp4"; // fallback if the API has no video
const VIDEO_POSTER = "/img/banner/11.avif";

// Colour of the section above, so the curve blends in.
const TOP_FILL = "#ffffff";

const accentLine = "block h-0.5 bg-linear-to-r from-[#FFD700] to-[#FFD700]";

/* ------------------------- Video with controls ------------------------- */

const ctrlBtn =
  "grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-[#FFD700] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700]";

const VideoPlayer = ({ src, poster }: { src: string; poster: string }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  // keep state in sync with the real video (autoplay may be blocked)
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    setPlaying(!v.paused);
  }, []);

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

  const toggleFullscreen = () => {
    const wrap = wrapRef.current;
    const v = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!wrap || !v) return;

    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (wrap.requestFullscreen) {
      void wrap.requestFullscreen();
    } else {
      v.webkitEnterFullscreen?.(); // iPhone Safari
    }
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    v.currentTime = ((e.clientX - rect.left) / rect.width) * v.duration;
  };

  return (
    <div
      ref={wrapRef}
      className="group relative aspect-video overflow-hidden rounded-3xl bg-black shadow-[0_30px_60px_-25px_rgba(0,0,0,0.5)]"
    >
      <video
        key={src}
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration) setProgress((v.currentTime / v.duration) * 100);
        }}
        onClick={togglePlay}
        className="size-full cursor-pointer object-cover"
      />

      {/* big play icon when paused */}
      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Play video"
          className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-[#FFD700] text-black shadow-lg transition hover:scale-105"
        >
          <FiPlay className="ml-0.5 h-7 w-7" />
        </button>
      )}

      {/* control bar */}
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/30 to-transparent px-4 pb-3 pt-10 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
        {/* progress */}
        <div
          onClick={seek}
          role="progressbar"
          aria-label="Video progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          className="mb-3 h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-white/25"
        >
          <span
            className="block h-full rounded-full bg-linear-to-r from-[#0174ad] to-[#FFD700]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause video" : "Play video"}
            className={ctrlBtn}
          >
            {playing ? (
              <FiPause className="h-4 w-4" />
            ) : (
              <FiPlay className="ml-0.5 h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute video" : "Mute video"}
            className={ctrlBtn}
          >
            {muted ? (
              <FiVolumeX className="h-4 w-4" />
            ) : (
              <FiVolume2 className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Fullscreen"
            className={`${ctrlBtn} ml-auto`}
          >
            <FiMaximize className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------- Component ----------------------------- */

const IntroVideo = () => {
  const { t, lang } = useLanguage();
  const { data: list, isLoading, isError, refetch } = useGetCEOIntroQuery();

  const data = list?.[0];
  const tx = (v?: ILocalizedText) => v?.[lang] ?? "";

  if (isLoading) {
    return (
      <section className="bg-white py-28 text-center text-slate-600">
        {t("aboutUs.loading")}
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="bg-white py-28 text-center text-slate-600">
        <p>{t("aboutUs.error")}</p>
        <button
          onClick={() => refetch()}
          className="mt-4 rounded-full bg-[#FFD700] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-black"
        >
          {t("aboutUs.retry")}
        </button>
      </section>
    );
  }

  return (
    <section className="relative isolate  bg-white pb-24 pt-32 lg:pb-36 lg:pt-44">
      {/* background image + white gradient layer */}
      <Image
        src="/img/banner/bg1.avif"
        alt=""
        fill
        sizes="100vw"
        className="-z-30 object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-linear-to-b from-white via-white/60 to-white"
      />

      {/* soft gold glow at the top */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-72 bg-linear-to-b from-[#FFD700]/20 via-[#FFD700]/5 to-transparent"
      />

      {/* sliding background text */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 overflow-hidden"
      >
        <div
          style={{ animation: `slide ${MARQUEE_SECONDS}s linear infinite` }}
          className="flex w-max whitespace-nowrap text-[180px] font-black leading-none text-[#1E1B6B]/5 motion-reduce:animate-none!"
        >
          <span>{MARQUEE_TEXT.repeat(4)}</span>
          <span>{MARQUEE_TEXT.repeat(4)}</span>
        </div>
      </div>
      <style>{`@keyframes slide{to{transform:translateX(-50%)}}`}</style>

      {/* top curve */}
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-10 w-full lg:h-14"
      >
        <path d="M0 0H1440V0Q720 120 0 0Z" fill={TOP_FILL} />
        <path
          d="M0 0Q720 120 1440 0"
          fill="none"
          stroke="#FFD700"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* content */}
      <div className="mx-auto grid max-w-332 items-center gap-x-14 gap-y-14 px-4 sm:px-6 xl:grid-cols-[1fr_640px_1fr] xl:px-0">
        {/* video (first on mobile, centre on desktop) */}
        <div className="relative order-1 mx-auto w-full max-w-160 xl:order-2 xl:max-w-none">
          {/* offset gold frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-x-3 translate-y-3 rounded-3xl border border-[#FFD700]/50 sm:translate-x-4 sm:translate-y-4"
          />
          <VideoPlayer src={data.video || VIDEO_SRC} poster={VIDEO_POSTER} />
        </div>

        {/* quote */}
        <div className="order-2 mx-auto max-w-xl text-center xl:order-1 xl:mx-0 xl:max-w-none xl:text-right">
          <span
            aria-hidden="true"
            className="block font-serif text-7xl leading-none text-[#FFD700]/70"
          >
            “
          </span>
          <blockquote className="-mt-3 font-serif text-lg leading-relaxed text-[#111] sm:text-xl">
            {tx(data.shortDesc)}
          </blockquote>
          <span
            className={`${accentLine} mx-auto mt-6 w-16 xl:ml-auto xl:mr-0`}
          />
        </div>

        {/* name in script font */}
        <div className="order-3 text-center xl:text-left">
          <div className="-rotate-3">
            <p
              className={`-rotate-6 mt-12 flex items-center justify-end gap-2 font-[serif] text-6xl text-[#1E1B6B]`}
            >
              {tx(data.ceoName)}
            </p>
            <p className="mt-5 bg-linear-to-r from-[#1E1B6B] to-[#FFD700] bg-clip-text text-sm font-bold uppercase tracking-[0.2em] text-transparent sm:text-base">
              {tx(data.designation)}
            </p>
          </div>
          <span className={`${accentLine} mx-auto mt-6 w-16 xl:mx-0`} />
        </div>
      </div>
    </section>
  );
};

export default IntroVideo;
