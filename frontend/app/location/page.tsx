import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import LocationBanner from "./components/LocationBanner";
import GetQuote from "./components/GetQuote";
import SlidingText from "../pages/SlidingText";

const fallback: Metadata = {
  title: "Locations",
  description: "Welcome to my website",
};

export async function generateMetadata(): Promise<Metadata> {
  "use cache";
  // Re-fetch the SEO data at most once a minute (replaces `next: { revalidate: 60 }`)
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/seo`);
    if (!res.ok) return fallback;

    const json = await res.json();
    const seo = (json?.data ?? []).find(
      (s: { page: string }) => s.page === "location",
    );

    return {
      title: seo?.title?.en || fallback.title,
      description: seo?.subTitle?.en || fallback.description,
    };
  } catch {
    return fallback;
  }
}

const LocationPage = () => (
  <>
    <LocationBanner />
    <SlidingText />
    <GetQuote />
  </>
);

export default LocationPage;
