"use client";

import { useSyncExternalStore } from "react";
import Breadcrumb from "@/app/components/Breadcrumb";
import { useGetSeoQuery, type SeoPage } from "@/store/seoApi";
import { useLanguage } from "@/providers/LanguageContext";

const SEO_PAGE: SeoPage = "developers";

// ILocalizedText -> string, falling back to English
function pick(text: { en?: string; ar?: string } | undefined, lang: string) {
  const l = lang === "ar" ? "ar" : "en";
  return text?.[l]?.trim() || text?.en?.trim() || "";
}

// Uploaded files usually come back as relative paths: prefix the API base URL.
// Absolute URLs are left alone.
function toMediaUrl(src?: string): string {
  if (!src) return "";
  if (/^(https?:)?\/\//i.test(src) || src.startsWith("data:")) return src;
  const base = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
  return `${base}/${src.replace(/^\/+/, "")}`;
}

// false on the server and during hydration, true afterwards
const subscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

const DeveloperBanner = () => {
  const { lang } = useLanguage();
  const { data } = useGetSeoQuery();
  const isClient = useIsClient();

  // server + hydration render nothing, so the HTML matches
  if (!isClient) return null;

  const seo = data?.find((s) => s.page === SEO_PAGE);
  if (!seo) return null;

  const title = pick(seo.title, lang);
  const subtitle = pick(seo.subTitle, lang);
  const media = toMediaUrl(seo.media);
  const isVideo = seo.mediaType === "video";

  const video = isVideo ? media : "";
  const poster = !isVideo ? media : "";

  // nothing available -> show nothing
  if (!title && !subtitle && !video && !poster) return null;

  return (
    <Breadcrumb
      title={title || undefined}
      subtitle={subtitle || undefined}
      video={video || undefined}
      poster={poster || undefined}
    />
  );
};

export default DeveloperBanner;
