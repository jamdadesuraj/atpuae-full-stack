/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import { useGetProjectByIdQuery } from "@/store/projectsApi";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  HiChevronDown,
  HiChevronUp,
  HiChevronUpDown,
  HiOutlineMagnifyingGlass,
} from "react-icons/hi2";

/*
  Palette
  Gold   : #FFD700
  Indigo : #1E1B6B
*/

const GOLD = "bg-[#FFD700]";
const GOLD_TEXT =
  "underline decoration-[#FFD700] decoration-4 underline-offset-8";

type Lang = "en" | "ar";
type Localized = { en?: string; ar?: string };

/* shape of one item in `avalibleUnits` (spelling matches the API) */
interface ApiUnit {
  _id?: string;
  Bedroom?: Localized;
  Community?: Localized;
  PropertyName?: Localized;
  Status?: string;
  UnitCode?: Localized;
  UnitType?: Localized;
  View?: Localized;
}

interface ApiProject {
  avalibleUnits?: ApiUnit[];
}

interface Unit {
  id: string;
  community: string;
  property: string;
  code: string;
  status: string;
  type: string;
  model: string;
  view: string;
}

type UnitKey = keyof Omit<Unit, "id">;

const pick = (v: Localized | undefined, lang: Lang) =>
  v?.[lang] ?? v?.en ?? v?.ar ?? "";

const toUnits = (project: ApiProject | undefined, lang: Lang): Unit[] =>
  (project?.avalibleUnits ?? []).map((u, i) => ({
    id: u._id ?? String(i),
    community: pick(u.Community, lang),
    property: pick(u.PropertyName, lang),
    code: pick(u.UnitCode, lang),
    status: u.Status ?? "",
    type: pick(u.UnitType, lang),
    model: pick(u.Bedroom, lang),
    view: pick(u.View, lang),
  }));

const COLUMNS: { key: UnitKey; label: string }[] = [
  { key: "community", label: "Community" },
  { key: "property", label: "Property Name" },
  { key: "code", label: "End Unit Code" },
  { key: "status", label: "Status" },
  { key: "type", label: "Unit Type" },
  { key: "model", label: "Bedroom" },
  { key: "view", label: "Unit View" },
];

const PAGE_SIZES = [10, 25, 50, 100];
const SKELETON_ROWS = 6;

type SortState = { key: UnitKey; dir: "asc" | "desc" } | null;

/* page numbers with ellipsis, e.g. 1 … 4 5 6 … 12 */
function pageList(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "…")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("…");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push("…");
  pages.push(total);
  return pages;
}

/* ---------- small pieces ---------- */

/* Status colours use only the two brand colours:
   available = solid gold, reserved = gold outline, sold = solid indigo */
const STATUS_STYLES: Record<string, { pill: string; dot: string }> = {
  available: {
    pill: "border-[#FFD700] bg-[#FFD700] text-[#1E1B6B]",
    dot: "bg-[#1E1B6B]",
  },
  reserved: {
    pill: "border-[#FFD700] bg-[#FFD700]/15 text-[#1E1B6B]",
    dot: "bg-[#FFD700]",
  },
  sold: {
    pill: "border-[#1E1B6B] bg-[#1E1B6B] text-white",
    dot: "bg-[#FFD700]",
  },
};
const STATUS_DEFAULT = {
  pill: "border-[#1E1B6B]/20 bg-[#1E1B6B]/5 text-[#1E1B6B]",
  dot: "bg-[#1E1B6B]/40",
};

const StatusPill = ({ status }: { status: string }) => {
  const s = STATUS_STYLES[status.toLowerCase()] ?? STATUS_DEFAULT;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${s.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status || "—"}
    </span>
  );
};

const ModelBadge = ({ model }: { model: string }) =>
  model ? (
    <span className="inline-block rounded-lg border border-[#FFD700] bg-[#FFD700]/20 px-2.5 py-1 text-xs font-bold tracking-wide text-[#1E1B6B]">
      {model}
    </span>
  ) : (
    <span className="text-[#1E1B6B]/40">—</span>
  );

const Skel = ({ className = "" }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`block animate-pulse rounded-md bg-[#1E1B6B]/10 ${className}`}
  />
);

const SkeletonRow = () => (
  <tr className="border-t border-[#1E1B6B]/10">
    <td className="px-4 py-4">
      <Skel className="h-4 w-28" />
    </td>
    <td className="px-4 py-4">
      <Skel className="h-4 w-28" />
    </td>
    <td className="px-4 py-4">
      <Skel className="h-4 w-40" />
    </td>
    <td className="px-4 py-4">
      <Skel className="h-7 w-24 rounded-full" />
    </td>
    <td className="px-4 py-4">
      <Skel className="h-4 w-20" />
    </td>
    <td className="px-4 py-4">
      <Skel className="h-7 w-16 rounded-lg" />
    </td>
    <td className="px-4 py-4">
      <Skel className="h-4 w-32" />
    </td>
  </tr>
);

const SkeletonCard = () => (
  <li className="rounded-2xl border border-[#1E1B6B]/10 bg-white p-4 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <Skel className="h-4 w-40" />
      <Skel className="h-7 w-24 rounded-full" />
    </div>
    <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skel className="h-3 w-16" />
          <Skel className="h-4 w-24" />
        </div>
      ))}
    </div>
  </li>
);

const pageBtn =
  "grid h-10 min-w-10 place-items-center rounded-xl border border-[#1E1B6B]/20 bg-white px-3 text-sm font-semibold text-[#1E1B6B] transition hover:border-[#FFD700] hover:bg-[#FFD700] disabled:pointer-events-none disabled:opacity-40";

/* ---------- component ---------- */

const AvailableUnits = ({ lang = "en" }: { lang?: Lang }) => {
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState>(null);

  // false on the server AND on the first client render, so the HTML matches
  // and React doesn't throw a hydration error. Flips to true right after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // @ts-ignore
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // route: /projects/[name]/[id]
  const params = useParams<{ id?: string | string[] }>();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id ?? "");

  const { data, isLoading, isError, refetch } = useGetProjectByIdQuery(id, {
    skip: !id,
  });

  // use `busy` in the JSX instead of `isLoading`
  const busy = !mounted || isLoading;

  const units = useMemo(
    () => toUnits(data as ApiProject | undefined, lang),
    [data, lang],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? units.filter((u) =>
          COLUMNS.some((c) => u[c.key].toLowerCase().includes(q)),
        )
      : [...units];

    if (sort) {
      const { key, dir } = sort;
      list.sort((a, b) => {
        const r = a[key].localeCompare(b[key], undefined, {
          numeric: true,
          sensitivity: "base",
        });
        return dir === "asc" ? r : -r;
      });
    }
    return list;
  }, [units, query, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, totalPages);
  const startIdx = (current - 1) * pageSize;
  const visible = filtered.slice(startIdx, startIdx + pageSize);

  const from = filtered.length === 0 ? 0 : startIdx + 1;
  const to = Math.min(startIdx + pageSize, filtered.length);

  const toggleSort = (key: UnitKey) => {
    setPage(1);
    setSort((s) =>
      !s || s.key !== key
        ? { key, dir: "asc" }
        : s.dir === "asc"
          ? { key, dir: "desc" }
          : null,
    );
  };

  const emptyText = query.trim()
    ? "No matching units found"
    : "No units available yet";

  return (
    <section className="relative isolate bg-white py-14 text-[#1E1B6B] sm:py-20 lg:py-24">
      {/* Background image */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/img/banner/bg13.avif')" }}
      />
      {/* Soft white wash */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-white/80" />
      {/* Gold glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-96"
        style={{
          background:
            "radial-gradient(ellipse 55% 75% at 50% 0%, rgba(255,215,0,0.24), transparent 75%)",
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* heading */}
        <div className="text-center">
          <h2 className="text-3xl font-bold uppercase leading-tight tracking-tight text-[#1E1B6B] sm:text-4xl lg:text-5xl">
            Available <span className={GOLD_TEXT}>Units</span>
          </h2>
          <div className={`mx-auto mt-5 h-1 w-14 rounded-full ${GOLD}`} />
        </div>

        {/* panel */}
        <div
          aria-busy={busy}
          className="mt-10 rounded-3xl border border-[#FFD700]/60 bg-white/90 p-4 shadow-[0_30px_80px_-30px_rgba(30,27,107,0.3)] backdrop-blur-xl sm:p-6"
        >
          {/* error state */}
          {isError && (
            <div
              role="alert"
              className="mb-5 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#FFD700] bg-[#FFD700]/20 px-4 py-3 text-sm font-medium text-[#1E1B6B] sm:flex-row"
            >
              <span>
                Couldn&apos;t load units. Check your connection and try again.
              </span>
              <button
                type="button"
                onClick={() => refetch()}
                className="rounded-lg bg-[#1E1B6B] px-3 py-1.5 text-xs font-semibold text-[#FFD700] transition hover:opacity-90"
              >
                Retry
              </button>
            </div>
          )}

          {/* controls */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex items-center gap-3 text-sm font-medium text-[#1E1B6B]/80">
              Show
              <span className="relative">
                <select
                  value={pageSize}
                  disabled={busy}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="h-10 cursor-pointer appearance-none rounded-xl border border-[#1E1B6B]/20 bg-white pl-3.5 pr-9 text-sm font-semibold text-[#1E1B6B] outline-none transition hover:border-[#FFD700] focus:border-[#FFD700] focus:ring-4 focus:ring-[#FFD700]/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {PAGE_SIZES.map((n) => (
                    <option
                      key={n}
                      value={n}
                      className="bg-white text-[#1E1B6B]"
                    >
                      {n}
                    </option>
                  ))}
                </select>
                <HiChevronDown
                  aria-hidden
                  className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-[#1E1B6B]"
                />
              </span>
              entries
            </label>

            <label className="relative block w-full sm:w-72">
              <span className="sr-only">Search units</span>
              <HiOutlineMagnifyingGlass
                aria-hidden
                className="pointer-events-none absolute left-3.5 top-3 h-5 w-5 text-[#1E1B6B]"
              />
              <input
                type="search"
                value={query}
                disabled={busy}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search..."
                className="h-11 w-full rounded-xl border border-[#1E1B6B]/20 bg-white pl-11 pr-3 text-sm text-[#1E1B6B] placeholder:text-[#1E1B6B]/40 outline-none transition hover:border-[#FFD700] focus:border-[#FFD700] focus:ring-4 focus:ring-[#FFD700]/30 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </label>
          </div>

          {/* desktop table */}
          <div className="mt-5 hidden overflow-x-auto rounded-2xl border border-[#1E1B6B]/10 bg-white md:block">
            <table className="w-full min-w-215 border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#FFD700]">
                  {COLUMNS.map((c) => {
                    const active = sort?.key === c.key;
                    const Icon = !active
                      ? HiChevronUpDown
                      : sort?.dir === "asc"
                        ? HiChevronUp
                        : HiChevronDown;
                    return (
                      <th
                        key={c.key}
                        scope="col"
                        aria-sort={
                          active
                            ? sort?.dir === "asc"
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                        className="whitespace-nowrap px-4 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#1E1B6B]"
                      >
                        <button
                          type="button"
                          onClick={() => toggleSort(c.key)}
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 transition hover:opacity-70 disabled:cursor-not-allowed"
                        >
                          {c.label}
                          <Icon
                            aria-hidden
                            className={`h-4 w-4 ${active ? "text-[#1E1B6B]" : "text-[#1E1B6B]/45"}`}
                          />
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {busy ? (
                  Array.from({ length: SKELETON_ROWS }).map((_, i) => (
                    <SkeletonRow key={i} />
                  ))
                ) : visible.length === 0 ? (
                  <tr>
                    <td
                      colSpan={COLUMNS.length}
                      className="px-4 py-12 text-center text-[#1E1B6B]/60"
                    >
                      {emptyText}
                    </td>
                  </tr>
                ) : (
                  visible.map((u) => (
                    <tr
                      key={u.id}
                      className="border-t border-[#1E1B6B]/10 transition-colors even:bg-[#1E1B6B]/3 hover:bg-[#FFD700]/15"
                    >
                      <td className="whitespace-nowrap px-4 py-4 font-semibold text-[#1E1B6B]">
                        {u.community}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#1E1B6B]/80">
                        {u.property}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-mono text-[13px] font-semibold text-[#1E1B6B]">
                        {u.code}
                      </td>
                      <td className="px-4 py-4">
                        <StatusPill status={u.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#1E1B6B]/80">
                        {u.type}
                      </td>
                      <td className="px-4 py-4">
                        <ModelBadge model={u.model} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#1E1B6B]/80">
                        {u.view}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* mobile cards */}
          <ul className="mt-5 space-y-3 md:hidden">
            {busy ? (
              Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
            ) : visible.length === 0 ? (
              <li className="rounded-2xl border border-[#1E1B6B]/10 bg-white px-4 py-10 text-center text-sm text-[#1E1B6B]/60">
                {emptyText}
              </li>
            ) : (
              visible.map((u) => (
                <li
                  key={u.id}
                  className="rounded-2xl border border-[#1E1B6B]/10 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-mono text-[13px] font-semibold text-[#1E1B6B]">
                      {u.code}
                    </p>
                    <StatusPill status={u.status} />
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    {[
                      ["Community", u.community],
                      ["Property", u.property],
                      ["Type", u.type],
                      ["View", u.view],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E1B6B]/55">
                          {k}
                        </dt>
                        <dd className="mt-0.5 text-[#1E1B6B]">{v}</dd>
                      </div>
                    ))}
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E1B6B]/55">
                        Bedroom
                      </dt>
                      <dd className="mt-1">
                        <ModelBadge model={u.model} />
                      </dd>
                    </div>
                  </dl>
                </li>
              ))
            )}
          </ul>

          {/* footer */}
          <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            {busy ? (
              <Skel className="h-4 w-56" />
            ) : (
              <p className="text-sm text-[#1E1B6B]/80">
                Showing {from} to {to} of {filtered.length} entries
                {filtered.length !== units.length && (
                  <span className="text-[#1E1B6B]/55">
                    {" "}
                    (filtered from {units.length} total entries)
                  </span>
                )}
              </p>
            )}

            <nav
              aria-label="Pagination"
              className="flex flex-wrap justify-center gap-2"
            >
              <button
                type="button"
                onClick={() => setPage(current - 1)}
                disabled={busy || current === 1}
                className={pageBtn}
              >
                Previous
              </button>

              {pageList(current, totalPages).map((p, i) =>
                p === "…" ? (
                  <span
                    key={`gap-${i}`}
                    className="grid h-10 min-w-8 place-items-center text-[#1E1B6B]/40"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    disabled={busy}
                    aria-current={p === current ? "page" : undefined}
                    className={
                      p === current
                        ? `grid h-10 min-w-10 place-items-center rounded-xl px-3 text-sm font-bold text-[#1E1B6B] shadow-[0_8px_25px_rgba(255,215,0,0.45)] ${GOLD}`
                        : pageBtn
                    }
                  >
                    {p}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() => setPage(current + 1)}
                disabled={busy || current === totalPages}
                className={pageBtn}
              >
                Next
              </button>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AvailableUnits;
