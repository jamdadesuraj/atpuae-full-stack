"use client";

import Title from "@/app/components/Title";
import { useGetLeadershipTeamQuery } from "@/store/leadershipTeamApi";
import { useLanguage } from "@/providers/LanguageContext";

type Localized = { en: string; ar: string };

export interface Leader {
  _id?: string;
  fullName: Localized;
  designation: Localized;
  shortDescription: Localized;
  img?: string;
}

export interface LeadershipTeamData {
  _id: string;
  heading: Localized;
  desc: Localized;
  backgroundText: Localized;
  leaders: Leader[];
  isDeleted?: boolean;
}

const ACCENT = "#FFD700";
const FALLBACK_IMG = "/img/team/chairman.webp";

const SECTION = "relative isolate py-12 sm:py-16 lg:py-20";
const GRID = "mt-8 grid grid-cols-1 gap-5 sm:mt-10 md:grid-cols-2 lg:gap-6";

/* Loading skeleton */
const LeadersSkeleton = ({ label }: { label: string }) => (
  <section
    role="status"
    aria-busy="true"
    aria-label={label}
    className={SECTION}
  >
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="mx-auto h-10 w-72 animate-pulse rounded bg-black/10" />
      <div className="mx-auto mt-4 h-4 w-full max-w-xl animate-pulse rounded bg-black/10" />
      <div className={GRID}>
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="flex h-full animate-pulse flex-col gap-4 rounded-2xl border border-[#D9A441]/30 bg-white p-3 sm:p-4 lg:flex-row lg:gap-6"
          >
            <div className="aspect-4/5 w-full rounded-xl bg-black/10 sm:aspect-5/4 lg:aspect-auto lg:min-h-80 lg:w-60 lg:shrink-0 xl:w-64" />
            <div className="flex flex-1 flex-col justify-center space-y-3">
              <div className="h-6 w-3/4 rounded bg-black/10" />
              <div className="h-6 w-32 rounded-full bg-black/10" />
              <div className="h-0.5 w-12 bg-black/10" />
              <div className="h-3 w-full rounded bg-black/10" />
              <div className="h-3 w-full rounded bg-black/10" />
              <div className="h-3 w-2/3 rounded bg-black/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* Error state */
const LeadersError = ({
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
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-[#FFD700]/40 bg-white px-6 py-10 text-center shadow-lg">
      <div
        aria-hidden
        className="mb-4 grid size-12 place-items-center rounded-full border border-[#FFD700]/50 bg-[#FFD700]/10 text-xl text-[#FFD700]"
      >
        !
      </div>
      <h3 className="text-base font-bold">{title}</h3>
      <p className="mt-1 text-sm text-[#111]/60">{description}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 cursor-pointer rounded-xl bg-linear-to-r from-[#D9A441] to-[#F2D07A] px-6 py-2.5 text-sm font-bold text-[#081114] transition hover:-translate-y-0.5"
      >
        {retryLabel}
      </button>
    </div>
  </section>
);

/* ---------------------------- Component ----------------------------- */

const LeadershipTeam = () => {
  const { t, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useGetLeadershipTeamQuery();

  if (isLoading) return <LeadersSkeleton label={t("leaders.loading")} />;

  if (isError) {
    return (
      <LeadersError
        title={t("leaders.errorTitle")}
        description={t("leaders.errorDesc")}
        retryLabel={t("leaders.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  const section = data?.find((s) => !s.isDeleted);

  // Request succeeded but there is no record
  if (!section) return null;

  // Current language, falling back to English
  const loc = (v?: Localized) => v?.[lang] || v?.en || "";

  // Heading is one string: the last two words get the accent color
  const words = loc(section.heading).trim().split(/\s+/).filter(Boolean);
  const split = Math.max(words.length - 2, 0);
  const headLead = words.slice(0, split).join(" ");
  const headAccent = words.slice(split).join(" ");

  const leaders = section.leaders ?? [];

  return (
    <section className={SECTION}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* heading */}
        <Title
          title={headLead}
          colorTitle={headAccent}
          subtitle={loc(section.desc)}
          watermark={loc(section.backgroundText)}
        />

        {/* cards */}
        {leaders.length > 0 && (
          <div className={GRID}>
            {leaders.map((m, i) => (
              <article
                key={m._id ?? i}
                className="flex h-full flex-col gap-4 rounded-2xl border bg-white p-3 shadow-sm transition-shadow duration-300 hover:shadow-[0_12px_35px_rgba(217,164,65,0.18)] sm:p-4 lg:flex-row lg:gap-6"
                style={{ borderColor: `${ACCENT}66` }}
              >
                {/* Photo */}
                <div className="relative aspect-4/5 w-full overflow-hidden rounded-xl bg-gray-100 sm:aspect-5/4 lg:aspect-auto lg:min-h-80 lg:w-60 lg:shrink-0 xl:w-64">
                  {/* Plain <img> so Cloudinary URLs work without next.config domains */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.img || FALLBACK_IMG}
                    alt={`${loc(m.fullName)}, ${loc(m.designation)}`}
                    className="absolute inset-0 size-full object-cover object-top"
                  />
                </div>

                {/* Details */}
                <div className="flex min-w-0 flex-1 flex-col justify-center text-start lg:py-2">
                  <h3 className="text-lg font-bold leading-snug text-gray-900 sm:text-xl">
                    {loc(m.fullName)}
                  </h3>

                  <span className="mt-3 inline-flex w-fit items-center rounded-full border border-[#FFD700]/40 bg-[#FFD700]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1E1B6B] rtl:tracking-normal sm:text-xs">
                    {loc(m.designation)}
                  </span>

                  <span
                    aria-hidden="true"
                    className="mt-4 block h-0.5 w-12 rounded-full"
                    style={{ backgroundColor: ACCENT }}
                  />

                  <p className="mt-4 text-sm leading-6 text-gray-600">
                    {loc(m.shortDescription)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default LeadershipTeam;
