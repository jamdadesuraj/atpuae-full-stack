"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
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
  numberofUnits?: { label: Localized; count: Localized }[];
}

const BG_IMAGE = "/img/banner/bg2.avif";

const GOLD = "bg-[#FFD700]";
const GOLD_TEXT = "text-[#FFD700]";

/* Static classes so Tailwind can see them.
   Key = total number of cards (unit types + the total card).
   One single row from `sm` up; 2 columns on phones. */
const ROW_COLS: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
  5: "sm:grid-cols-5",
  6: "sm:grid-cols-6",
};

/* Current language, falling back to English */
const pick = (value: Localized | undefined, lang: Lang) =>
  value?.[lang] || value?.en || "";

/* ------------------------- count-up hook ------------------------- */
function useCountUp(target: number, start: boolean, duration = 1600) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValue(target);
      return;
    }

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, duration]);

  return value;
}

/* --------------------------- stat card --------------------------- */
const Stat = ({
  label,
  value,
  total,
  inView,
  highlight = false,
  className = "",
}: {
  label: string;
  value: number;
  total: number;
  inView: boolean;
  highlight?: boolean;
  className?: string;
}) => {
  const count = useCountUp(value, inView);
  const pct = highlight ? 100 : total ? (value / total) * 100 : 0;

  return (
    <div
      className={`group relative min-w-0 rounded-3xl p-5 text-center transition duration-300 hover:-translate-y-1.5 lg:p-8 ${
        highlight
          ? `${GOLD} text-[#1E1B6B] shadow-[0_24px_60px_-20px_rgba(255,215,0,0.6)]`
          : "border border-white/15 bg-white/5 text-white backdrop-blur-md hover:border-[#FFD700] hover:bg-white/10 hover:shadow-[0_24px_60px_-24px_rgba(255,215,0,0.45)]"
      } ${className}`}
    >
      <p
        className={`text-4xl font-black leading-none tracking-tight tabular-nums lg:text-6xl ${
          highlight ? "" : GOLD_TEXT
        }`}
        aria-label={`${value} ${label}`}
      >
        {count}
      </p>

      <p
        className={`mt-4 wrap-break-word text-[11px] font-semibold uppercase tracking-[0.12em] sm:text-xs lg:text-sm lg:tracking-[0.2em] rtl:tracking-normal ${
          highlight ? "text-[#1E1B6B]/80" : "text-white/70"
        }`}
      >
        {label}
      </p>

      <div
        aria-hidden="true"
        className={`mx-auto mt-5 h-1 w-full max-w-30 overflow-hidden rounded-full ${
          highlight ? "bg-[#1E1B6B]/20" : "bg-white/15"
        }`}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-1000 ease-out ${
            highlight ? "bg-[#1E1B6B]" : GOLD
          } rtl:ms-auto`}
          style={{ width: inView ? `${pct}%` : "0%" }}
        />
      </div>
    </div>
  );
};

/* ------------------------- Loading skeleton ------------------------- */

const CounterSkeleton = ({ label }: { label: string }) => (
  <section
    role="status"
    aria-busy="true"
    aria-label={label}
    className="bg-[#1E1B6B] py-16 sm:py-20 lg:py-24"
  >
    <div className="mx-auto max-w-7xl animate-pulse px-4 sm:px-6 lg:px-8">
      <div className="mx-auto h-16 w-3/4 rounded-2xl bg-white/10 lg:h-28" />
      <div className="mx-auto mt-8 h-9 w-64 rounded-xl bg-white/10" />
      <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6 lg:mt-14">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-44 rounded-3xl bg-white/10" />
        ))}
      </div>
    </div>
  </section>
);

/* ---------------------------- Error state --------------------------- */

const CounterError = ({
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
  <section role="alert" className="bg-[#1E1B6B] px-4 py-16 text-white">
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-[#FFD700]/50 bg-[#1E1B6B]/80 px-6 py-10 text-center shadow-lg">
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

/* ---------------------------- section ---------------------------- */
const Counter = () => {
  const { t, lang } = useLanguage();
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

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

  const units = useMemo(
    () =>
      (project?.numberofUnits ?? [])
        .map((u) => ({
          label: pick(u.label, lang),
          value: Number(u.count?.en || u.count?.ar) || 0,
        }))
        .filter((u) => u.label),
    [project, lang],
  );

  const total = useMemo(
    () => units.reduce((sum, u) => sum + u.value, 0),
    [units],
  );

  const ready = mounted && Boolean(project) && units.length > 0;

  // The section only exists once the data is ready, so observe it then
  useEffect(() => {
    if (!ready) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ready]);

  if (!mounted || isLoading) {
    return <CounterSkeleton label={t("counter.loading")} />;
  }

  if (isError || !project) {
    return (
      <CounterError
        title={t("counter.errorTitle")}
        description={t("counter.errorDesc")}
        retryLabel={t("counter.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  // Nothing to show for this project
  if (units.length === 0) return null;

  // unit cards + the total card, all in a single row from `sm` up
  const cardCount = units.length + 1;
  const rowCols = ROW_COLS[cardCount] ?? "sm:grid-cols-6";
  // on phones (2 columns) let the total card fill the last row if the count is odd
  const totalSpan = cardCount % 2 === 1 ? "col-span-2 sm:col-span-1" : "";

  return (
    <section
      ref={ref}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="relative isolate bg-[#1E1B6B] pb-16 sm:pb-20 lg:pb-24"
    >
      {/* light strip at the top so the big word overlaps both light and dark */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-16 bg-white sm:h-20 lg:h-24"
      />

      {/* dark background image */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 top-16 -z-30 bg-cover bg-center opacity-40 sm:top-20 lg:top-24"
        style={{ backgroundImage: `url('${BG_IMAGE}')` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 top-16 -z-20 bg-linear-to-b from-[#1E1B6B]/80 via-[#1E1B6B]/90 to-[#1E1B6B]/95 sm:top-20 lg:top-24"
      />
      {/* gold glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-96 w-160 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[130px]"
        style={{ background: "rgba(255,215,0,0.14)" }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* big image-filled word */}
        <p
          aria-hidden="true"
          className="select-none whitespace-nowrap bg-cover bg-center bg-clip-text text-center text-[clamp(2rem,6vw,10rem)] font-black uppercase leading-[0.9] tracking-tight text-transparent rtl:leading-tight rtl:tracking-normal"
          style={{
            backgroundImage: `url('${BG_IMAGE}')`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 2px 0 rgba(30,27,107,0.25))",
          }}
        >
          {t("counter.brand")}
        </p>

        {/* heading */}
        <div className="mx-auto mt-8 max-w-3xl text-center sm:mt-10">
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            {t("counter.heading")}
          </h2>
        </div>

        {/* counters: unit types + total, all in one row */}
        <div
          className={`mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-14 lg:gap-6 ${rowCols}`}
        >
          {units.map((u, i) => (
            <Stat
              key={`${u.label}-${i}`}
              label={u.label}
              value={u.value}
              total={total}
              inView={inView}
            />
          ))}
          <Stat
            label={t("counter.total")}
            value={total}
            total={total}
            inView={inView}
            highlight
            className={totalSpan}
          />
        </div>
      </div>
    </section>
  );
};

export default Counter;
