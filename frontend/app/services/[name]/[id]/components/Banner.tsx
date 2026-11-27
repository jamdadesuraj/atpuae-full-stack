"use client";

import { useGetServiceByIdQuery } from "@/store/servicesApi";
import { useLanguage } from "@/providers/LanguageContext";
import Image from "next/image";
import { useParams } from "next/navigation";

const BG_IMAGE = "/img/banner/bg2.avif";

const GOLD = "bg-[#FFD700]";

type Localized = { en?: string; ar?: string };
type Lang = "en" | "ar";

const pick = (v: Localized | undefined, lang: Lang): string =>
  v?.[lang] || v?.en || v?.ar || "";

/* Layout for each hanging frame. The image of slot N is
   HangingImages[N] from the API. */
interface Hanger {
  left: string; // horizontal position inside the hanging area
  string: number; // string length in px
  width: string; // frame width (responsive)
  ratio: string; // frame shape
  duration: string; // swing speed
  delay: string; // negative delay so frames never swing in sync
}

const HANGERS: Hanger[] = [
  {
    left: "17%",
    string: 60,
    width: "w-28 sm:w-44 lg:w-52",
    ratio: "aspect-3/4",
    duration: "6.5s",
    delay: "0s",
  },
  {
    left: "50%",
    string: 170,
    width: "w-32 sm:w-52 lg:w-64",
    ratio: "aspect-4/5",
    duration: "7.5s",
    delay: "-2s",
  },
  {
    left: "83%",
    string: 100,
    width: "w-28 sm:w-44 lg:w-52",
    ratio: "aspect-square",
    duration: "6s",
    delay: "-4s",
  },
];

/* ---------------------------- Error state --------------------------- */

const ErrorBox = ({ onRetry }: { onRetry: () => void }) => (
  <div className="absolute inset-x-0 top-24 mx-auto flex max-w-sm flex-col items-center px-4 text-center">
    <div
      role="alert"
      className="flex w-full flex-col items-center rounded-3xl border border-[#FFD700]/40 bg-[#1E1B6B]/85 px-6 py-8 shadow-lg"
    >
      <div
        aria-hidden
        className="mb-4 grid size-12 place-items-center rounded-full border border-[#FFD700]/50 bg-[#FFD700]/10 text-xl text-[#FFD700]"
      >
        !
      </div>
      <h3 className="text-base font-bold text-white">
        Couldn&apos;t load the photos
      </h3>
      <p className="mt-1 text-sm text-white/70">
        Check your connection and try again.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className={`mt-5 cursor-pointer rounded-xl px-6 py-2.5 text-sm font-bold text-[#1E1B6B] transition hover:-translate-y-0.5 ${GOLD}`}
      >
        Retry
      </button>
    </div>
  </div>
);

/* ---------------------------- section ---------------------------- */

const Banner = () => {
  const { lang } = useLanguage();

  // route: /services/[name]/[id]
  const params = useParams<{ id?: string | string[] }>();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id ?? "");

  // this endpoint takes { id, lang? }. Leave `lang` out so we get { en, ar }
  const { data, isLoading, isError, refetch } = useGetServiceByIdQuery(
    { id },
    { skip: !id },
  );

  const title = pick(data?.title, lang);
  const images = (data?.HangingImages ?? []).filter(Boolean);

  // Loaded fine but this service has no hanging images
  if (!isLoading && !isError && images.length === 0) return null;

  // while loading we show all slots as placeholders
  const hangers = isLoading ? HANGERS : HANGERS.slice(0, images.length);

  return (
    <section
      aria-busy={isLoading}
      className="relative isolate overflow-x-clip bg-[#1E1B6B] pb-12 text-white lg:pb-16"
    >
      {/* swing animation (turned off for reduced-motion users) */}
      <style>{`
        @keyframes banner-swing {
          0%, 100% { transform: rotate(-3.5deg); }
          50% { transform: rotate(3.5deg); }
        }
        .banner-swing {
          transform-origin: top center;
          animation: banner-swing 6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .banner-swing { animation: none; }
        }
      `}</style>

      {/* background image + overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-cover bg-center opacity-40"
        style={{ backgroundImage: `url('${BG_IMAGE}')` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-linear-to-br from-[#1E1B6B]/95 via-[#1E1B6B]/80 to-[#1E1B6B]/95"
      />
      {/* gold glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-1/3 -z-10 h-96 w-96 rounded-full blur-[130px]"
        style={{ background: "rgba(255,215,0,0.16)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 -z-10 h-96 w-120 rounded-full blur-[140px]"
        style={{ background: "rgba(255,215,0,0.14)" }}
      />
      {/* faint grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 0%, black, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 0%, black, transparent 80%)",
        }}
      />

      {/* the rail the photos hang from */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 z-10 h-1 shadow-[0_4px_20px_rgba(255,215,0,0.5)] ${GOLD}`}
      />

      {/* hanging images, centered */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="relative min-h-110 sm:min-h-130 lg:min-h-150">
          {isError ? (
            <ErrorBox onRetry={() => void refetch()} />
          ) : (
            hangers.map((h, i) => {
              const src = images[i];
              return (
                <div
                  key={i}
                  className="absolute top-0 -translate-x-1/2"
                  style={{ left: h.left }}
                >
                  {/* swings from the top of the string (still while loading) */}
                  <div
                    className={`flex flex-col items-center ${
                      isLoading ? "" : "banner-swing"
                    }`}
                    style={
                      isLoading
                        ? undefined
                        : {
                            animationDuration: h.duration,
                            animationDelay: h.delay,
                          }
                    }
                  >
                    {/* nail on the rail */}
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-[#1E1B6B] ${GOLD}`}
                    />
                    {/* string */}
                    <span
                      aria-hidden="true"
                      className="block w-px bg-[#FFD700]"
                      style={{ height: h.string }}
                    />
                    {/* ring where the string meets the frame */}
                    <span
                      aria-hidden="true"
                      className="-mb-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-[#FFD700] bg-[#1E1B6B]"
                    />

                    {/* frame */}
                    <div
                      className={`${h.width} rounded-2xl border border-[#FFD700]/60 bg-white p-1.5 shadow-[0_25px_50px_-15px_rgba(0,0,0,0.8),0_0_40px_-10px_rgba(255,215,0,0.4)]`}
                    >
                      <div
                        className={`relative ${h.ratio} overflow-hidden rounded-xl bg-[#1E1B6B]/10 ${
                          isLoading ? "animate-pulse" : ""
                        }`}
                      >
                        {!isLoading && src && (
                          <Image
                            src={src}
                            alt={title ? `${title} ${i + 1}` : ""}
                            fill
                            sizes="(min-width: 1024px) 20vw, 40vw"
                            className="object-cover"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

export default Banner;
