"use client";

import { useGetSettingsQuery } from "@/store/settingApi";
import Image from "next/image";
import { HiArrowUpRight, HiOutlineMapPin } from "react-icons/hi2";

/* ----------------------------- Types ----------------------------- */

type Localized = string | { en?: string; ar?: string };

interface Settings {
  address?: Localized;
  addressMapUrl?: string; // adjust to your real field name
}

interface MapSectionProps {
  lang?: "en" | "ar";
}

/* ----------------------------- Content ----------------------------- */

const BG_IMAGE = "/img/banner/bg10.avif";
const LANDMARK = "/img/banner/uae-tower.avif";
const TOP_FILL = "#ffffff";
const GOLD = "#FFD700";

// Fallbacks used until settings load (or if a field is empty)
const FALLBACK_ADDRESS =
  "F8CW+4M8 - Khalidiyah St - Al Khalidiyah - W9 - Abu Dhabi - United Arab Emirates";
const FALLBACK_MAPS_LINK = "https://maps.app.goo.gl/BEh3vb8vwitP9rxo6";
const MAP_EMBED = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4468.1529608780065!2d54.3459855!3d24.4764183!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5e65df41f5dd3d%3A0x32683b8bfb0aaf4e!2sEmirates%20Airline%20-%20Ticket%20Office%20and%20Shuttle%20Pickup!5e1!3m2!1shi!2sin!4v1795004148394!5m2!1shi!2sin`;

/* ---------------------------- Component ----------------------------- */

const MapSection = ({ lang = "en" }: MapSectionProps) => {
  const { data } = useGetSettingsQuery();

  // settings may be a single object or a list
  const settings = (Array.isArray(data) ? data[0] : data) as
    | Settings
    | undefined;

  const rawAddress =
    typeof settings?.address === "string"
      ? settings.address
      : settings?.address?.[lang];

  const address = rawAddress || FALLBACK_ADDRESS;
  const mapsLink = settings?.addressMapUrl || FALLBACK_MAPS_LINK;

  return (
    <section className="relative isolate -mt-px bg-[#1E1B6B] px-4 pb-16 pt-28 sm:px-6 sm:pb-20 sm:pt-36 lg:pt-40">
      {/* background image + gold fade */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: `url('${BG_IMAGE}')` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-b from-[#FFD700]/45 via-[#FFD700]/15 to-[#1E1B6B]/90"
      />

      {/* top curve */}
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-x-0 -top-px h-10 w-full overflow-visible lg:h-14"
      >
        <path d="M0 0H1440V60Q720 -60 0 60Z" fill={TOP_FILL} />
        <path
          d="M0 60Q720 -60 1440 60"
          fill="none"
          stroke={GOLD}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="relative mx-auto flex max-w-6xl flex-col rounded-3xl shadow-2xl lg:flex-row">
        {/* Left: details */}
        <div className="relative rounded-t-3xl border border-[#FFD700]/30 bg-[#1E1B6B] p-6 pt-48 text-white sm:p-8 sm:pt-52 lg:w-[45%] lg:rounded-l-3xl lg:rounded-tr-none">
          <Image
            src={LANDMARK}
            alt=""
            width={200}
            height={300}
            className="absolute -top-10 left-6 h-56 w-auto sm:left-8"
          />

          <h2 className="text-3xl font-bold leading-tight sm:text-4xl">
            Start Your Business
            <br />
            in UAE <span className="text-[#FFD700]">Now</span>
          </h2>
          <span className="mt-5 block h-0.5 w-12 bg-[#FFD700]" />

          {/* address */}
          <div className="mt-6 flex items-start gap-3 border-t border-white/10 pt-6">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#FFD700]/40 bg-white/5 text-[#FFD700]">
              <HiOutlineMapPin className="h-4 w-4" aria-hidden="true" />
            </span>
            <address className="text-xs not-italic leading-6 text-white/80">
              <span className="block text-white">{address}</span>
              <a
                href={mapsLink}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-semibold text-[#FFD700] hover:underline"
              >
                Open in Google Maps
                <HiArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </address>
          </div>
        </div>

        {/* Right: map */}
        <div className="relative h-80 overflow-hidden rounded-b-3xl border border-[#FFD700]/30 sm:h-96 lg:h-auto lg:flex-1 lg:rounded-b-none lg:rounded-r-3xl">
          <iframe
            src={MAP_EMBED}
            title={`Map: ${address}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
          {/* fade from the dark panel into the map */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-linear-to-b from-[#1E1B6B] to-transparent lg:inset-y-0 lg:right-auto lg:h-auto lg:w-20 lg:bg-linear-to-r"
          />
        </div>
      </div>
    </section>
  );
};

export default MapSection;
