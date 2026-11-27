import type { Metadata } from "next";
import LocationBanner from "./components/LocationBanner";
import GetQuote from "./components/GetQuote";
import SlidingText from "../pages/SlidingText";

const fallback: Metadata = {
  title: "Locations",
  description: "Welcome to my website",
};

export async function generateMetadata(): Promise<Metadata> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/seo`, {
      next: { revalidate: 60 },
    });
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
