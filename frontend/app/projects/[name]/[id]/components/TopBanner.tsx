/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import ThemeBtn from "@/app/components/ThemeBtn";
import { useGetProjectByIdQuery } from "@/store/projectsApi";
import { useLanguage } from "@/providers/LanguageContext";
import {
  HiOutlineBuildingOffice2,
  HiOutlineChatBubbleBottomCenterText,
  HiOutlineChevronDown,
  HiOutlineEnvelope,
  HiOutlineShieldCheck,
  HiOutlineUser,
} from "react-icons/hi2";
import { useCreateContactMutation } from "@/store/contactApi";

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
  brandName?: Localized;
  shortDesc: Localized;
  tags?: { name: Localized }[];
  img?: string;
  video?: string;
}

const BG_IMAGE = "/img/banner/bg3.avif";

const LOCATIONS: Localized[] = [
  { en: "Abu Dhabi", ar: "أبوظبي" },
  { en: "Al Shamkhah", ar: "الشامخة" },
  { en: "Yas Island", ar: "جزيرة ياس" },
  { en: "Saadiyat Island", ar: "جزيرة السعديات" },
  { en: "Fujaira", ar: "الفجيرة" },
  { en: "Khalifa City", ar: "مدينة خليفة" },
];

/* Current language, falling back to English */
const pick = (value: Localized | undefined, lang: Lang) =>
  value?.[lang] || value?.en || "";

/* Local files may contain spaces; remote (Cloudinary) URLs are used as is */
const mediaSrc = (src: string) => (src.startsWith("/") ? encodeURI(src) : src);

const field =
  "w-full rounded-xl border border-white/20 bg-white/5 py-3 pe-3 text-sm text-white placeholder:text-white/50 outline-none transition hover:border-[#FFD700]/60 focus:border-[#FFD700] focus:bg-white/10 focus:ring-4 focus:ring-[#FFD700]/20 [color-scheme:dark] [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#1E1B6B] [&:-webkit-autofill]:[-webkit-text-fill-color:#ffffff] [&:-webkit-autofill]:caret-white";

const icon =
  "pointer-events-none absolute start-3.5 top-3.5 h-[18px] w-[18px] text-[#FFD700]";

/* Title with the last word in gold (Arabic is not split) */
const GradientTitle = ({ title, lang }: { title: string; lang: Lang }) => {
  const gold = "text-[#FFD700]";
  const words = title.trim().split(/\s+/);

  if (lang === "ar" || words.length < 2) {
    return <span className={gold}>{title}</span>;
  }
  const last = words.pop();
  return (
    <>
      {words.join(" ")} <span className={gold}>{last}</span>
    </>
  );
};

/* ------------------------- Loading skeleton ------------------------- */

const BannerSkeleton = ({ label }: { label: string }) => (
  <section
    role="status"
    aria-busy="true"
    aria-label={label}
    className="relative isolate bg-[#1E1B6B]"
  >
    <div className="mx-auto flex min-h-160 max-w-7xl animate-pulse flex-col justify-between gap-12 px-4 pb-8 pt-16 sm:px-6 lg:min-h-180 lg:px-8 lg:pt-24">
      <div className="max-w-2xl space-y-5">
        <div className="h-7 w-48 rounded-full bg-white/10" />
        <div className="h-14 w-4/5 rounded-xl bg-white/10 lg:h-20" />
        <div className="h-4 w-full max-w-lg rounded bg-white/10" />
        <div className="h-4 w-2/3 max-w-lg rounded bg-white/10" />
        <div className="flex gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-7 w-32 rounded-full bg-white/10" />
          ))}
        </div>
      </div>
      <div className="h-64 rounded-3xl bg-white/10" />
    </div>
  </section>
);

/* ---------------------------- Error state --------------------------- */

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
  <section
    role="alert"
    className="flex min-h-160 items-center justify-center bg-[#1E1B6B] px-4 py-16 text-white"
  >
    <div className="flex w-full max-w-xl flex-col items-center rounded-3xl border border-[#FFD700]/50 bg-[#1E1B6B]/80 px-6 py-10 text-center shadow-lg">
      <div
        aria-hidden
        className="mb-4 grid size-12 place-items-center rounded-full bg-[#FFD700] text-xl font-bold text-[#1E1B6B]"
      >
        !
      </div>
      <h3 className="text-base font-bold">{title}</h3>
      <p className="mt-1 text-sm text-white/70">{description}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 cursor-pointer rounded-xl bg-[#FFD700] px-6 py-2.5 text-sm font-bold text-[#1E1B6B] transition hover:-translate-y-0.5"
      >
        {retryLabel}
      </button>
    </div>
  </section>
);

/* ---------------------------- Component ----------------------------- */

const TopBanner = () => {
  const { t, lang } = useLanguage();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [sendContact, { isLoading: sending }] = useCreateContactMutation();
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

  if (!mounted || isLoading) {
    return <BannerSkeleton label={t("projectDetail.loading")} />;
  }

  if (isError || !project) {
    return (
      <BannerError
        title={t("projectDetail.errorTitle")}
        description={t("projectDetail.errorDesc")}
        retryLabel={t("projectDetail.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  const title = pick(project.title, lang);
  const text = pick(project.shortDesc, lang);
  const badge = pick(project.brandName, lang) || t("projectDetail.badge");
  const highlights = (project.tags ?? [])
    .map((tag) => pick(tag.name, lang))
    .filter(Boolean);
  const bg = project.img || BG_IMAGE;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const data = new FormData(formEl);
    const get = (key: string) => String(data.get(key) ?? "").trim();

    setError("");

    // Contact API has no project field, so it goes in the message
    const message = [get("message"), `Project: ${project.title.en}`]
      .filter(Boolean)
      .join("\n");

    try {
      await sendContact({
        fullName: get("name"),
        emailAddress: get("email"),
        phone: `+971 ${get("phone").replace(/^0+/, "")}`,
        // @ts-ignore
        city: get("location"),
        message,
      }).unwrap();
      formEl.reset();
      setSent(true);
    } catch {
      setError(
        lang === "ar"
          ? "حدث خطأ ما. يرجى المحاولة مرة أخرى."
          : "Something went wrong. Please try again.",
      );
    }
  };

  return (
    <section
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="relative isolate bg-[#1E1B6B] text-white"
    >
      {/* Full-bleed video background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-cover bg-center"
        style={{ backgroundImage: `url('${mediaSrc(bg)}')` }}
      />
      {project.video && (
        <video
          key={project.video}
          aria-hidden="true"
          src={mediaSrc(project.video)}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      )}
      {/* Overlays */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-[#1E1B6B]/20 via-[#1E1B6B]/15 to-[#1E1B6B]/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-96 w-160 -translate-x-1/2 rounded-full blur-[140px]"
        style={{ background: "rgba(255,215,0,0.2)" }}
      />

      <div className="mx-auto flex min-h-160 max-w-7xl flex-col justify-between gap-12 px-4 pb-8 pt-16 sm:px-6 lg:min-h-180 lg:px-8 lg:pt-24">
        {/* ------------------------ Hero content ------------------------ */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD700]/40 bg-[#FFD700]/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FFD700] backdrop-blur rtl:tracking-normal">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FFD700]" />
              {badge}
            </span>

            <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-7xl rtl:leading-tight">
              <GradientTitle title={title} lang={lang} />
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-7 text-white/75 sm:text-base">
              {text}
            </p>

            {highlights.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {highlights.map((h, i) => (
                  <span
                    key={`${h}-${i}`}
                    className="rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85 backdrop-blur"
                  >
                    {h}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ------------------------ Horizontal form panel ------------------------ */}
        <div
          id="get-quote"
          className="rounded-3xl border border-[#FFD700]/50 bg-[#1E1B6B]/70 p-5 shadow-[0_30px_80px_-20px_rgba(30,27,107,0.9)] backdrop-blur-xl sm:p-7"
        >
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FFD700] text-[#1E1B6B]">
              <HiOutlineChatBubbleBottomCenterText
                className="h-6 w-6"
                aria-hidden
              />
            </div>
            <div>
              <h2 className="text-xl font-bold leading-tight tracking-tight sm:text-2xl">
                {t("projectDetail.formTitle")}{" "}
                <span className="text-[#FFD700]">
                  {t("projectDetail.formTitleAccent")}
                </span>
              </h2>
              <p className="text-xs text-white/70">
                {t("projectDetail.formSubtitle")}
              </p>
            </div>
          </div>

          {sent ? (
            <div
              role="status"
              className="mt-6 rounded-2xl border border-[#FFD700]/50 bg-[#FFD700]/10 p-6 text-center"
            >
              <p className="text-lg font-bold text-[#FFD700]">
                {t("projectDetail.thanksTitle")}
              </p>
              <p className="mt-1 text-sm text-white/80">
                {t("projectDetail.thanksDesc")}
              </p>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              onChange={() => setError("")}
              className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              <label className="group/field relative block">
                <span className="sr-only">{t("projectDetail.fullName")}</span>
                <HiOutlineUser className={icon} aria-hidden />
                <input
                  name="name"
                  required
                  autoComplete="name"
                  placeholder={t("projectDetail.fullName")}
                  className={`${field} ps-10`}
                />
              </label>

              <label className="group/field relative block">
                <span className="sr-only">{t("projectDetail.email")}</span>
                <HiOutlineEnvelope className={icon} aria-hidden />
                <input
                  name="email"
                  type="email"
                  required
                  dir="ltr"
                  autoComplete="email"
                  placeholder={t("projectDetail.email")}
                  className={`${field} ps-10 text-start`}
                />
              </label>

              {/* dir="ltr" keeps the +971 prefix before the number in Arabic */}
              <div dir="ltr" className="flex gap-2">
                <span className="grid shrink-0 place-items-center rounded-xl border border-white/20 bg-white/5 px-3 text-sm font-medium text-[#FFD700]">
                  +971
                </span>
                <label className="block min-w-0 flex-1">
                  <span className="sr-only">{t("projectDetail.phone")}</span>
                  <input
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel-national"
                    placeholder={t("projectDetail.phone")}
                    className={`${field} ps-3.5`}
                  />
                </label>
              </div>

              <label className="group/field relative block">
                <span className="sr-only">{t("projectDetail.location")}</span>
                <HiOutlineBuildingOffice2 className={icon} aria-hidden />
                <select
                  name="location"
                  required
                  defaultValue=""
                  className={`${field} cursor-pointer appearance-none ps-10 pe-10 invalid:text-white/50`}
                >
                  <option
                    value=""
                    disabled
                    className="bg-[#1E1B6B] text-white/60"
                  >
                    {t("projectDetail.location")}
                  </option>
                  {LOCATIONS.map((l) => (
                    <option
                      key={l.en}
                      value={l.en}
                      className="bg-[#1E1B6B] text-white"
                    >
                      {pick(l, lang)}
                    </option>
                  ))}
                </select>
                <HiOutlineChevronDown
                  aria-hidden
                  className="pointer-events-none absolute inset-e-3.5 top-3.5 h-4.5 w-4.5 text-[#FFD700]"
                />
              </label>

              <label className="block sm:col-span-2 lg:col-span-3">
                <span className="sr-only">{t("projectDetail.message")}</span>
                <input
                  name="message"
                  placeholder={t("projectDetail.message")}
                  className={`${field} ps-3.5`}
                />
              </label>

              <ThemeBtn
                type="submit"
                text={t("projectDetail.send")}
                disabled={sending}
                className="flex h-12 w-full sm:col-span-2 lg:col-span-1 items-center justify-center rounded-xl bg-[#FFD700] text-sm font-bold text-[#1E1B6B] shadow-[0_8px_25px_rgba(255,215,0,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(255,215,0,0.5)] disabled:cursor-not-allowed disabled:opacity-60"
              />

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#FFD700] bg-[#FFD700]/15 px-3 py-2 text-sm font-medium text-[#FFD700] sm:col-span-2 lg:col-span-4"
                >
                  {error}
                </p>
              )}

              <p className="flex items-center gap-1.5 text-xs text-white/60 sm:col-span-2 lg:col-span-4">
                <HiOutlineShieldCheck
                  aria-hidden
                  className="h-4 w-4 shrink-0 text-[#FFD700]"
                />
                {t("projectDetail.secure")}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default TopBanner;
