"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import DOMPurify from "dompurify";
import { HiOutlineCheck } from "react-icons/hi2";
import { useGetProjectByIdQuery } from "@/store/projectsApi";
import { useLanguage } from "@/providers/LanguageContext";

/*
  Palette
  Gold   : #FFD700
  Indigo : #1E1B6B
*/

type Localized = { en: string; ar: string };
type Lang = keyof Localized;

/* Adjust to match your API response */
interface ProjectDetail {
  _id: string;
  title: Localized;
  subTitle?: Localized;
  desc?: Localized;
  amenities?: { name: Localized; img?: Localized }[];
  img?: string;
  logo?: string;
}

const LOGO_FALLBACK = "/img/logo.webp";
const IMAGE_FALLBACK = "/img/projects/1.jpg";
const AMENITY_FALLBACK = "/img/Amenities/1.webp";

const GOLD = "bg-[#FFD700]";

/* Current language, falling back to English */
const pick = (value: Localized | undefined, lang: Lang) =>
  value?.[lang] || value?.en || "";

/* Only accept a local path ("/...") or an http(s) URL; anything else -> fallback */
const safeSrc = (value: string | undefined, fallback: string) => {
  const v = value?.trim();
  if (!v) return fallback;
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? v : fallback;
  } catch {
    return fallback;
  }
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Description may be plain text (new lines) or editor HTML: always sanitized */
const toSafeHtml = (raw: string): string => {
  if (!raw.trim()) return "";

  if (/<[a-z][\s\S]*>/i.test(raw)) {
    // DOMPurify needs a browser. The project data only exists client-side, so
    // this never runs on the server. Never fall back to unsanitized HTML.
    if (typeof window === "undefined") return "";
    return DOMPurify.sanitize(raw, { USE_PROFILES: { html: true } });
  }

  return raw
    .split(/\n{1,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");
};

const DESC_CLASS = [
  "mt-6 max-w-2xl space-y-4 break-words text-base leading-7 text-[#1E1B6B]/75",
  "[&_a]:font-semibold [&_a]:text-[#1E1B6B] [&_a]:underline [&_a]:decoration-[#FFD700] [&_a]:decoration-2 [&_a]:underline-offset-4",
  "[&_strong]:font-semibold [&_strong]:text-[#1E1B6B]",
  "[&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:ps-6",
  "[&_li::marker]:text-[#FFD700]",
].join(" ");

/* ------------------------- Loading skeleton ------------------------- */

const DetailsSkeleton = ({ label }: { label: string }) => (
  <section
    role="status"
    aria-busy="true"
    aria-label={label}
    className="bg-white py-14 sm:py-20 lg:py-24"
  >
    <div className="mx-auto grid max-w-7xl animate-pulse items-start gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14 lg:px-8">
      <div className="space-y-5">
        <div className="h-7 w-28 rounded-full bg-[#1E1B6B]/10" />
        <div className="h-14 w-4/5 rounded-xl bg-[#1E1B6B]/10" />
        <div className="h-1 w-14 rounded-full bg-[#1E1B6B]/10" />
        <div className="h-4 w-full max-w-2xl rounded bg-[#1E1B6B]/10" />
        <div className="h-4 w-5/6 max-w-2xl rounded bg-[#1E1B6B]/10" />
        <div className="h-4 w-2/3 max-w-2xl rounded bg-[#1E1B6B]/10" />
        <div className="grid grid-cols-2 gap-4 pt-6 sm:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-4/3 rounded-2xl bg-[#1E1B6B]/10" />
          ))}
        </div>
      </div>
      <div className="aspect-4/5 rounded-3xl bg-[#1E1B6B]/10" />
    </div>
  </section>
);

/* ---------------------------- Error state --------------------------- */

const DetailsError = ({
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
  <section role="alert" className="bg-white px-4 py-16">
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

/* ---------------------------- Component ----------------------------- */

const ProjectDetails = () => {
  const { t, lang } = useLanguage();

  // route: /projects/[name]/[id]
  const params = useParams<{ id?: string | string[] }>();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id ?? "");

  const { data, isLoading, isError, refetch } = useGetProjectByIdQuery(id, {
    skip: !id,
  });

  // Server and first client render always show the skeleton, so the HTML
  // matches even when RTK Query already has cached data on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // Works whether the query returns the project or { data: project }
  const project = useMemo<ProjectDetail | undefined>(() => {
    const raw = data as unknown as
      | ProjectDetail
      | { data?: ProjectDetail }
      | undefined;
    if (!raw) return undefined;
    return "data" in raw && raw.data ? raw.data : (raw as ProjectDetail);
  }, [data]);

  const descHtml = useMemo(
    () => toSafeHtml(pick(project?.desc, lang)),
    [project, lang],
  );

  if (!mounted || isLoading) {
    return <DetailsSkeleton label={t("projectInfo.loading")} />;
  }

  if (isError || !project) {
    return (
      <DetailsError
        title={t("projectInfo.errorTitle")}
        description={t("projectInfo.errorDesc")}
        retryLabel={t("projectInfo.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  const title = pick(project.title, lang);
  const subTitle = pick(project.subTitle, lang);
  const amenities = (project.amenities ?? [])
    .map((a) => ({
      name: pick(a.name, lang),
      image: safeSrc(pick(a.img, lang), AMENITY_FALLBACK),
    }))
    .filter((a) => a.name);

  return (
    <section
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="relative isolate bg-white py-14 sm:py-20 lg:py-24"
    >
      {/* Background image + soft white wash */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/img/banner/bg7.avif')" }}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-white/90" />

      {/* Gold glow, top center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-112.5"
        style={{
          background:
            "radial-gradient(ellipse 55% 75% at 50% 0%, rgba(255,215,0,0.22), transparent 75%)",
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

      <div className="mx-auto grid max-w-7xl items-start gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14 lg:px-8">
        {/* ---------------------- Left: text + amenities ---------------------- */}
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD700] bg-[#FFD700]/20 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E1B6B] rtl:tracking-normal">
            <span className={`h-1.5 w-1.5 rounded-full ${GOLD}`} />
            {t("projectInfo.badge")}
          </span>

          <h2 className="mt-4 wrap-break-word text-4xl font-black uppercase leading-[1.05] tracking-tight text-[#1E1B6B] sm:text-5xl lg:text-6xl rtl:leading-tight">
            {title}
          </h2>

          {subTitle && (
            <p className="mt-3 text-lg font-semibold text-[#1E1B6B]/80">
              {subTitle}
            </p>
          )}

          <div className={`mt-5 h-1 w-14 rounded-full ${GOLD}`} />

          {descHtml && (
            <div
              className={DESC_CLASS}
              dangerouslySetInnerHTML={{ __html: descHtml }}
            />
          )}

          {/* ---------------------- Amenities ---------------------- */}
          {amenities.length > 0 && (
            <div className="mt-10">
              <div className="flex items-center gap-4">
                <h3 className="shrink-0 text-sm font-bold uppercase tracking-[0.18em] text-[#1E1B6B] rtl:tracking-normal">
                  {t("projectInfo.amenities")}
                </h3>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-linear-to-r from-[#FFD700] to-transparent rtl:bg-linear-to-l"
                />
              </div>

              <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {amenities.map((item, i) => (
                  <li
                    key={`${item.name}-${i}`}
                    className="group relative aspect-4/3 overflow-hidden rounded-2xl border border-[#FFD700]/40 bg-[#1E1B6B]/5 shadow-[0_10px_30px_-18px_rgba(30,27,107,0.5)] transition duration-300 hover:-translate-y-1 hover:border-[#FFD700] hover:shadow-[0_22px_44px_-20px_rgba(255,215,0,0.6)]"
                  >
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 20vw, (min-width: 640px) 28vw, 45vw"
                      className="object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-[#1E1B6B]/90 via-[#1E1B6B]/30 to-transparent"
                    />

                    <div className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 p-3 sm:p-3.5">
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[#1E1B6B] ${GOLD}`}
                      >
                        <HiOutlineCheck
                          aria-hidden
                          className="h-3.5 w-3.5 stroke-2"
                        />
                      </span>
                      <span className="min-w-0 wrap-break-word text-[13px] font-semibold leading-tight text-white sm:text-sm">
                        {item.name}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* ---------------------- Right: project image ---------------------- */}
        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="relative aspect-4/5 overflow-hidden rounded-3xl bg-[#1E1B6B]/5 shadow-[0_30px_70px_-25px_rgba(30,27,107,0.5)] sm:aspect-5/6 lg:aspect-4/5">
            <Image
              src={safeSrc(project.img, IMAGE_FALLBACK)}
              alt={title}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
              priority
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-[#1E1B6B]/30 via-transparent to-[#1E1B6B]/20"
            />

            {/* top corner logo */}
            <div className="absolute inset-e-4 top-4 grid h-14 w-14 place-items-center overflow-hidden rounded-2xl border border-[#FFD700]/60 bg-[#1E1B6B]/60 p-2 backdrop-blur-md sm:h-16 sm:w-16">
              <div className="relative h-full w-full">
                <Image
                  src={safeSrc(project.logo, LOGO_FALLBACK)}
                  alt={t("projectInfo.logoAlt")}
                  fill
                  sizes="64px"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectDetails;
