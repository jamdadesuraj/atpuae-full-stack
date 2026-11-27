/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiArrowUpRight, FiBarChart2 } from "react-icons/fi";
import { useGetProjectsQuery } from "@/store/projectsApi";
import { useLanguage } from "@/providers/LanguageContext";

/*
  Palette
  Gold   : #FFD700
  Indigo : #1E1B6B
*/

type Localized = { en: string; ar: string };

/* Adjust to match your API response */
export interface ApiProject {
  _id: string;
  title: Localized;
  shortDesc: Localized;
  desc?: Localized;
  img?: string;
  logo?: string;
  video?: string;
  status?: string;
  isDeleted?: boolean;
}

const FALLBACK_IMAGE = "/img/banner/1.jpg";

/* Current language, falling back to English */
const pick = (value: Localized | undefined, lang: keyof Localized) =>
  value?.[lang] || value?.en || "";

/* ---------------------------- Project card ---------------------------- */

const ProjectCard = ({
  project,
  index,
  lang,
  exploreLabel,
}: {
  project: ApiProject;
  index: number;
  lang: keyof Localized;
  exploreLabel: string;
}) => {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  const title = pick(project.title, lang);
  const text = pick(project.shortDesc, lang);
  const image = project.img || FALLBACK_IMAGE;
  const hasVideo = Boolean(project.video) && !failed;

  const play = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    videoRef.current?.play().catch((err: unknown) => {
      // missing or unsupported file -> fall back to the image
      if (err instanceof DOMException && err.name === "NotSupportedError") {
        setFailed(true);
      }
      // otherwise autoplay was blocked or interrupted: image stays visible
    });
  }, []);

  const pause = useCallback(() => {
    videoRef.current?.pause();
  }, []);

  // Autoplay while the card is on screen, pause when it leaves.
  useEffect(() => {
    const el = cardRef.current;
    if (!el || !hasVideo) return;

    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? play() : pause()),
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasVideo, play, pause]);

  return (
    <Link
      ref={cardRef}
      href={`/projects/${encodeURIComponent(project.title?.en ?? "")}/${project._id}`}
      className="group relative isolate flex min-h-80 flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#1E1B6B] p-6 text-white shadow-[0_10px_40px_-18px_rgba(30,27,107,0.6)] transition duration-300 hover:-translate-y-1.5 hover:border-[#FFD700] hover:shadow-[0_28px_60px_-20px_rgba(255,215,0,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD700] sm:p-7"
    >
      {/* image: shown until the video is playing, and whenever it can't play */}
      <Image
        src={image}
        alt=""
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className={`-z-20 object-cover transition duration-700 group-hover:scale-110 ${
          hasVideo && playing ? "opacity-0" : "opacity-70"
        }`}
      />

      {/* video: main background */}
      {hasVideo && (
        <video
          ref={videoRef}
          src={project.video}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-110 ${
            playing ? "opacity-70" : "opacity-0"
          }`}
        />
      )}

      {/* light gradient: video stays clear, name stays readable */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-[#1E1B6B]/10 via-[#1E1B6B]/10 to-[#1E1B6B]/85"
      />
      {/* darker gradient on hover / focus so the details are readable */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-[#1E1B6B]/50 via-[#1E1B6B]/80 to-[#1E1B6B] opacity-0 transition duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
      />
      {/* top accent line */}
      <div
        aria-hidden="true"
        className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-[#FFD700] to-transparent opacity-0 transition duration-300 group-hover:opacity-100"
      />

      {/* top row */}
      <div className="flex -translate-y-2 items-start justify-between opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
        <span className="grid h-12 w-12 place-items-center rounded-full border border-[#FFD700]/60 bg-[#1E1B6B]/60 text-[#FFD700] backdrop-blur transition duration-300 group-hover:bg-[#FFD700] group-hover:text-[#1E1B6B]">
          <FiBarChart2 size={20} aria-hidden />
        </span>
        <span className="text-2xl font-bold tracking-wide text-[#FFD700]">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      {/* bottom content */}
      <div className="mt-auto pt-16">
        <h3 className="text-xl font-bold tracking-tight drop-shadow-md sm:text-2xl">
          {title}
        </h3>

        {/* details: hidden until hover / focus (always shown on touch screens) */}
        <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-out group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100">
          <div className="overflow-hidden">
            <span
              aria-hidden="true"
              className="mt-3 block h-0.5 w-12 rounded-full bg-[#FFD700]"
            />
            <p className="mt-4 line-clamp-4 text-sm leading-7 text-white/75">
              {text}
            </p>

            <div className="mt-5 flex items-center gap-3 text-sm font-semibold text-[#FFD700]">
              {exploreLabel}
              <span className="grid h-7 w-7 place-items-center rounded-full border border-[#FFD700]/60 transition duration-300 group-hover:translate-x-1 group-hover:bg-[#FFD700] group-hover:text-[#1E1B6B] rtl:group-hover:-translate-x-1">
                <FiArrowRight
                  size={14}
                  aria-hidden
                  className="rtl:-scale-x-100"
                />
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

/* ----------------------------- CTA card ----------------------------- */

const CtaCard = ({
  eyebrow,
  title,
  text,
  button,
}: {
  eyebrow: string;
  title: string;
  text: string;
  button: string;
}) => (
  <div className="relative isolate flex min-h-80 flex-col justify-between overflow-hidden rounded-3xl border border-[#FFD700]/50 bg-[#1E1B6B] p-6 text-white shadow-[0_10px_40px_-18px_rgba(30,27,107,0.6)] sm:p-7">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -end-12 -top-12 h-48 w-48 rounded-full border border-[#FFD700]/25"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -end-5 -top-5 h-32 w-32 rounded-full border border-[#FFD700]/25"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-16 -start-10 -z-10 h-56 w-56 rounded-full bg-[#FFD700]/15 blur-3xl"
    />

    <div className="relative">
      <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700] rtl:tracking-normal">
        {eyebrow}
      </span>
      <h3 className="mt-4 text-2xl font-bold leading-snug sm:text-3xl">
        {title}
      </h3>
      <span
        aria-hidden="true"
        className="mt-4 block h-0.5 w-8 rounded-full bg-[#FFD700]"
      />
      <p className="mt-4 text-sm leading-7 text-white/75">{text}</p>
    </div>

    <Link
      href="/contact"
      className="relative mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-[#FFD700] py-2 ps-5 pe-2 text-sm font-bold text-[#1E1B6B] transition duration-300 hover:bg-white"
    >
      {button}
      <span className="grid h-8 w-8 place-items-center rounded-full bg-[#1E1B6B] text-[#FFD700]">
        <FiArrowUpRight size={16} aria-hidden className="rtl:-scale-x-100" />
      </span>
    </Link>
  </div>
);

/* ------------------------- Loading skeleton ------------------------- */

const ProjectsSkeleton = () => (
  <>
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        aria-hidden="true"
        className="relative flex min-h-80 animate-pulse flex-col justify-end overflow-hidden rounded-3xl border border-[#1E1B6B]/10 bg-[#1E1B6B]/10 p-6 sm:p-7"
      >
        <div className="h-6 w-2/3 rounded-lg bg-[#1E1B6B]/15" />
        <div className="mt-3 h-0.5 w-12 rounded-full bg-[#1E1B6B]/15" />
      </div>
    ))}
  </>
);

/* ---------------------------- Error state --------------------------- */

const ProjectsError = ({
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
    className="col-span-full mx-auto flex w-full max-w-xl flex-col items-center rounded-3xl border border-[#FFD700]/60 bg-white px-6 py-10 text-center shadow-lg"
  >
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
);

/* ------------------------------ Section ------------------------------ */

const Projects: React.FC = () => {
  const { t, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useGetProjectsQuery();

  // Server and first client render always show the skeleton, so the HTML
  // matches even when RTK Query already has cached data on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const loading = !mounted || isLoading;

  // Only active, non-deleted projects
  const projects = useMemo<ApiProject[]>(
    () =>
      ((data as ApiProject[] | undefined) ?? []).filter(
        (p) => !p.isDeleted && p.status === "active",
      ),
    [data],
  );

  const showCta = !loading && !isError;

  return (
    <section
      dir={lang === "ar" ? "rtl" : "ltr"}
      aria-busy={loading}
      className="relative isolate bg-white py-14 sm:py-20 lg:py-24"
    >
      {/* Background image */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/img/banner/bg13.avif')" }}
      />
      {/* Soft white wash */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-white/80" />

      {/* Gold glow, top center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-112.5"
        style={{
          background:
            "radial-gradient(ellipse 55% 75% at 50% 0%, rgba(255,215,0,0.2), transparent 75%)",
        }}
      />
      {/* Faint grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(30,27,107,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,27,107,0.06) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 80%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {loading && <ProjectsSkeleton />}

          {mounted && isError && (
            <ProjectsError
              title={t("projects.errorTitle")}
              description={t("projects.errorDesc")}
              retryLabel={t("projects.retry")}
              onRetry={() => void refetch()}
            />
          )}

          {!loading &&
            !isError &&
            projects.map((project, index) => (
              <ProjectCard
                key={project._id}
                project={project}
                index={index}
                lang={lang}
                exploreLabel={t("projects.explore")}
              />
            ))}

          {/* Empty state */}
          {showCta && projects.length === 0 && (
            <p className="col-span-full py-6 text-center font-semibold text-[#1E1B6B]">
              {t("projects.emptyTitle")}
            </p>
          )}

          {/* CTA card */}
          {showCta && (
            <CtaCard
              eyebrow={t("projects.ctaEyebrow")}
              title={t("projects.ctaTitle")}
              text={t("projects.ctaDesc")}
              button={t("projects.getQuote")}
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default Projects;
