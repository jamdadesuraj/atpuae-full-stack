"use client";

import { useMemo } from "react";
import DOMPurify from "dompurify";
import { FiFileText } from "react-icons/fi";
import { useGetPrivacyQuery } from "@/store/privacyPolicyApi";
import { useLanguage } from "@/providers/LanguageContext";

type Localized = { en: string; ar: string };

/* Adjust to match your API response. `content` is HTML from the editor. */
export interface PrivacyPolicyData {
  _id: string;
  content: Localized;
  isDeleted?: boolean;
}

/* n === 0 means "content before the first <h2>" (rendered without a header) */
type Section = { id: string; n: number; title: string; html: string };

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Sanitize the editor HTML, then split it into one section per <h2> */
const prepare = (raw: string): Section[] => {
  if (!raw) return [];

  // DOMPurify and DOMParser need a browser. Data loads client-side, so this
  // never runs on the server. Never fall back to unsanitized HTML.
  if (typeof window === "undefined") return [];

  const clean = DOMPurify.sanitize(raw, { USE_PROFILES: { html: true } });
  if (!clean) return [];

  const doc = new DOMParser().parseFromString(clean, "text/html");

  const groups: { title: string; nodes: Node[] }[] = [{ title: "", nodes: [] }];

  Array.from(doc.body.childNodes).forEach((node) => {
    if (node.nodeName === "H2") {
      groups.push({ title: node.textContent?.trim() ?? "", nodes: [] });
    } else {
      groups[groups.length - 1].nodes.push(node);
    }
  });

  const sections: Section[] = [];
  let n = 0;

  groups.forEach((g, i) => {
    const html = g.nodes
      .map((node) =>
        node.nodeType === 1
          ? (node as Element).outerHTML
          : escapeHtml(node.textContent ?? ""),
      )
      .join("")
      .trim();

    // Skip an empty preamble
    if (!g.title && !html) return;

    if (g.title) n += 1;
    sections.push({
      id: g.title ? `section-${n}` : `section-intro-${i}`,
      n: g.title ? n : 0,
      title: g.title,
      html,
    });
  });

  return sections;
};

/* Styles for the HTML body inside each card (no typography plugin needed) */
const CONTENT_CLASS = [
  "space-y-4 break-words text-sm leading-7 text-gray-600 sm:text-base",
  "[&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-gray-900 sm:[&_h3]:text-lg",
  "[&_a]:break-all [&_a]:font-semibold [&_a]:text-[#8f6a2a] hover:[&_a]:underline",
  "[&_strong]:font-semibold [&_strong]:text-gray-900",
  "[&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:ps-6",
  "[&_li::marker]:text-[#FFD700]",
  "[&_blockquote]:border-s-4 [&_blockquote]:border-[#FFD700] [&_blockquote]:ps-4 [&_blockquote]:italic",
  "[&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl",
  "[&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_table]:border-collapse [&_td]:border [&_td]:border-gray-200 [&_td]:p-2 [&_th]:border [&_th]:border-gray-200 [&_th]:bg-[#FFD700]/10 [&_th]:p-2",
  "[&_pre]:max-w-full [&_pre]:overflow-x-auto",
].join(" ");

const WRAPPER =
  "mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10 lg:py-16";

const CARD =
  "rounded-3xl border border-[#FFD700]/30 bg-white p-6 shadow-sm sm:p-8";

/* Loading skeleton */
const PrivacySkeleton = ({ label }: { label: string }) => (
  <main
    role="status"
    aria-busy="true"
    aria-label={label}
    className="bg-[#fdf9f3]"
  >
    <div className={`${WRAPPER} animate-pulse`}>
      <div className="h-72 rounded-3xl bg-black/10" />
      <div className="space-y-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-48 rounded-3xl bg-black/10" />
        ))}
      </div>
    </div>
  </main>
);

/* Error state */
const PrivacyError = ({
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
  <main role="alert" className="bg-[#fdf9f3] px-4 py-16">
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-[#FFD700]/40 bg-white px-6 py-10 text-center shadow-lg">
      <div
        aria-hidden
        className="mb-4 grid size-12 place-items-center rounded-full border border-[#FFD700]/50 bg-[#FFD700]/10 text-xl text-[#FFD700]"
      >
        !
      </div>
      <h3 className="text-base font-bold">{title}</h3>
      <p className="mt-1 text-sm text-gray-600">{description}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 cursor-pointer rounded-xl bg-linear-to-r from-[#D9A441] to-[#F2D07A] px-6 py-2.5 text-sm font-bold text-[#081114] transition hover:-translate-y-0.5"
      >
        {retryLabel}
      </button>
    </div>
  </main>
);

/* ---------------------------- Component ----------------------------- */

const PrivacyPolicy = () => {
  const { t, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useGetPrivacyQuery();

  const policy = data?.find((p) => !p.isDeleted);

  // Current language, falling back to English
  const raw = policy?.content?.[lang] || policy?.content?.en || "";

  // Hooks must run before any early return
  const sections = useMemo(() => prepare(raw), [raw]);
  const toc = useMemo(() => sections.filter((s) => s.n > 0), [sections]);

  if (isLoading) return <PrivacySkeleton label={t("privacy.loading")} />;

  if (isError) {
    return (
      <PrivacyError
        title={t("privacy.errorTitle")}
        description={t("privacy.errorDesc")}
        retryLabel={t("privacy.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  const dir = lang === "ar" ? "rtl" : "ltr";

  return (
    <main className="bg-[#fdf9f3]">
      <div className={WRAPPER}>
        {/* Contents (built from the <h2> headings in the editor content) */}
        {toc.length > 0 && (
          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <nav
              aria-label={t("privacy.contents")}
              className="rounded-3xl border border-[#FFD700]/30 bg-white p-5 shadow-sm lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:overscroll-contain"
            >
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 rtl:tracking-normal">
                <FiFileText
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-[#FFD700]"
                />
                {t("privacy.contents")}
              </p>
              <ul className="mt-4 space-y-1">
                {toc.map(({ id, n, title }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="group flex items-start gap-3 rounded-xl px-2 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-[#FFD700]/10 hover:text-gray-900"
                    >
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#FFD700]/15 text-[11px] font-bold text-[#8f6a2a] transition-colors group-hover:bg-[#FFD700] group-hover:text-black">
                        {n}
                      </span>
                      <span className="min-w-0 wrap-break-word pt-0.5">
                        {title}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}

        <div
          className={`min-w-0 space-y-6 ${toc.length === 0 ? "lg:col-span-2" : ""}`}
        >
          {/* One card per section */}
          {sections.length > 0 ? (
            sections.map(({ id, n, title, html }) => (
              <section
                key={id}
                id={id}
                dir={dir}
                className={`${CARD} scroll-mt-28 overflow-hidden`}
              >
                {title && (
                  <header className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFD700] text-sm font-bold text-black"
                    >
                      {n}
                    </span>
                    <h2 className="min-w-0 wrap-break-word text-xl font-bold text-[#081114] sm:text-2xl">
                      {title}
                    </h2>
                  </header>
                )}

                {html && (
                  <div
                    className={`${CONTENT_CLASS} ${title ? "mt-5" : ""}`}
                    dangerouslySetInnerHTML={{ __html: html }}
                  />
                )}
              </section>
            ))
          ) : (
            <section className={CARD}>
              <p className="py-8 text-center font-semibold text-gray-700">
                {t("privacy.emptyTitle")}
              </p>
            </section>
          )}
        </div>
      </div>
    </main>
  );
};

export default PrivacyPolicy;
