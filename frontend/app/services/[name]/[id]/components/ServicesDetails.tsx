/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import ThemeBtn from "@/app/components/ThemeBtn";
import { useGetServiceByIdQuery } from "@/store/servicesApi";
import { useLanguage } from "@/providers/LanguageContext";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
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

const GOLD = "bg-[#FFD700]";
const GOLD_TEXT = "text-[#FFD700]";

type Localized = { en?: string; ar?: string };
type Lang = "en" | "ar";

/* Shape of one service returned by the API */
interface ApiService {
  _id: string;
  title?: Localized;
  subTitle?: Localized;
  shortDesc?: Localized;
  desc?: Localized;
  SliderImages?: string[];
  HangingImages?: string[];
  status?: string;
}

/* Current language, falling back to English, then Arabic */
const pick = (v: Localized | undefined, lang: Lang): string =>
  v?.[lang] || v?.en || v?.ar || "";

// placeholders: replace with your real locations
const Locations = [
  "Al Reem Island",
  "Yas Island",
  "Saadiyat Island",
  "Khalifa City",
  "Other",
];

const field =
  "w-full rounded-xl border border-white/20 bg-white/5 py-3 pr-3 text-sm text-white placeholder:text-white/50 outline-none transition hover:border-[#FFD700]/60 focus:border-[#FFD700] focus:bg-white/10 focus:ring-4 focus:ring-[#FFD700]/20 [color-scheme:dark] [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#1E1B6B] [&:-webkit-autofill]:[-webkit-text-fill-color:#ffffff] [&:-webkit-autofill]:caret-white";

const icon =
  "pointer-events-none absolute left-3.5 top-3.5 h-[18px] w-[18px] text-[#FFD700]";

/* ------------------------- Loading skeleton ------------------------- */

const TextSkeleton = () => (
  <div role="status" aria-label="Loading service" className="animate-pulse">
    <div className="h-7 w-32 rounded-full bg-[#1E1B6B]/10" />
    <div className="mt-4 h-10 w-3/4 rounded-lg bg-[#1E1B6B]/10 lg:h-14" />
    <div className="mt-5 h-1 w-14 rounded-full bg-[#1E1B6B]/10" />
    <div className="mt-6 max-w-2xl space-y-3">
      <div className="h-4 w-full rounded bg-[#1E1B6B]/10" />
      <div className="h-4 w-full rounded bg-[#1E1B6B]/10" />
      <div className="h-4 w-11/12 rounded bg-[#1E1B6B]/10" />
      <div className="h-4 w-full rounded bg-[#1E1B6B]/10" />
      <div className="h-4 w-2/3 rounded bg-[#1E1B6B]/10" />
    </div>
  </div>
);

/* ---------------------------- Error state --------------------------- */

const ErrorBox = ({ onRetry }: { onRetry: () => void }) => (
  <div
    role="alert"
    className="flex max-w-xl flex-col items-start rounded-3xl border border-[#FFD700]/60 bg-white/90 px-6 py-8 shadow-lg"
  >
    <div
      aria-hidden
      className="mb-4 grid size-12 place-items-center rounded-full bg-[#FFD700] text-xl font-bold text-[#1E1B6B]"
    >
      !
    </div>
    <h3 className="text-base font-bold text-[#1E1B6B]">
      Couldn&apos;t load this service
    </h3>
    <p className="mt-1 text-sm text-[#1E1B6B]/60">
      Check your connection and try again.
    </p>
    <button
      type="button"
      onClick={onRetry}
      className={`mt-5 cursor-pointer rounded-xl px-6 py-2.5 text-sm font-bold text-[#1E1B6B] transition hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-8px_rgba(255,215,0,0.9)] ${GOLD}`}
    >
      Retry
    </button>
  </div>
);

/* ---------------------------- section ---------------------------- */

const ServicesDetails = () => {
  const { t, lang } = useLanguage();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [sendContact, { isLoading: sending }] = useCreateContactMutation();

  // route: /services/[name]/[id]
  const params = useParams<{ id?: string | string[] }>();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id ?? "");

  // this endpoint takes { id, lang? }. Leave `lang` out so we get { en, ar }
  const { data, isLoading, isError, refetch } = useGetServiceByIdQuery(
    { id },
    { skip: !id },
  );

  // Server and first client render always show the skeleton, so the HTML
  // matches even when RTK Query already has cached data on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);
  const loading = !mounted || isLoading;

  // Works for the service itself, { data: service } or { data: [service] }
  const service = useMemo<ApiService | undefined>(() => {
    const raw = data as unknown as
      | ApiService
      | { data?: ApiService | ApiService[] }
      | undefined;
    if (!raw) return undefined;
    if ("data" in raw && raw.data) {
      return Array.isArray(raw.data) ? raw.data[0] : raw.data;
    }
    return raw as ApiService;
  }, [data]);

  const title = pick(service?.title, lang);
  const subTitle = pick(service?.subTitle, lang);
  const paragraphs = pick(service?.desc, lang)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const failed = isError || (!loading && !service);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const data = new FormData(formEl);
    const get = (key: string) => String(data.get(key) ?? "").trim();

    setError("");

    // Contact API has no service field, so it goes in the message
    const serviceName = service?.title?.en || pick(service?.title, lang);
    const message = [get("message"), serviceName && `Service: ${serviceName}`]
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
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <section className="relative isolate bg-white py-14 sm:py-20 lg:py-24">
      {/* Background image */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/img/banner/bg7.avif')" }}
      />
      {/* Soft white wash */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-white/90" />
      {/* Gold glow, top center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-112.5"
        style={{
          background:
            "radial-gradient(ellipse 55% 75% at 50% 0%, rgba(255,215,0,0.24), transparent 75%)",
        }}
      />
      {/* Faint grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(30,27,107,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,27,107,0.06) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 80%)",
        }}
      />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-14 lg:px-8">
        {/* ---------------------- Left: text ---------------------- */}
        <div dir={lang === "ar" ? "rtl" : "ltr"} aria-busy={loading}>
          {loading ? (
            <TextSkeleton />
          ) : failed ? (
            <ErrorBox onRetry={() => void refetch()} />
          ) : (
            <>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD700] bg-[#FFD700]/20 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E1B6B] rtl:tracking-normal">
                <span className={`h-1.5 w-1.5 rounded-full ${GOLD}`} />
                {t("services.badge")}
              </span>

              <h2 className="mt-4 text-3xl font-bold uppercase leading-[1.12] tracking-tight text-[#1E1B6B] sm:text-4xl lg:text-5xl rtl:tracking-normal">
                {title}
              </h2>
              <div className={`mt-5 h-1 w-14 rounded-full ${GOLD}`} />

              <div
                className={`max-w-2xl space-y-4 text-base leading-7 text-[#1E1B6B]/75 ${
                  subTitle ? "mt-4" : "mt-6"
                }`}
              >
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </>
          )}
        </div>

        {/* ---------------------- Right: quote form ---------------------- */}
        <div
          id="get-quote"
          className="relative isolate overflow-hidden rounded-3xl border border-[#FFD700]/50 bg-[#1E1B6B] shadow-[0_30px_70px_-25px_rgba(30,27,107,0.6)]"
        >
          <div className="p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FFD700] text-[#1E1B6B]">
                <HiOutlineChatBubbleBottomCenterText
                  className="h-6 w-6"
                  aria-hidden
                />
              </div>
              <div>
                <h3 className="text-xl font-bold leading-tight tracking-tight text-white sm:text-2xl">
                  Get A <span className={GOLD_TEXT}>Quote</span>
                </h3>
                <p className="text-xs text-white/70">
                  Make outsourcing a reality as quick as 24 hours!
                </p>
              </div>
            </div>

            {sent ? (
              <div
                role="status"
                className="mt-6 rounded-2xl border border-[#FFD700]/50 bg-[#FFD700]/10 p-6 text-center"
              >
                <p className="text-lg font-bold text-[#FFD700]">Thank you!</p>
                <p className="mt-1 text-sm text-white/80">
                  We&apos;ve received your request and will contact you shortly.
                </p>
              </div>
            ) : (
              <form
                onSubmit={onSubmit}
                onChange={() => setError("")}
                className="mt-6 space-y-3"
              >
                <div className="grid gap-3 sm:grid-cols-1">
                  <label className="group/field relative block">
                    <span className="sr-only">Full name</span>
                    <HiOutlineUser className={icon} aria-hidden />
                    <input
                      name="name"
                      required
                      autoComplete="name"
                      placeholder="Your Name"
                      className={`${field} pl-10`}
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="group/field relative block">
                    <span className="sr-only">Email address</span>
                    <HiOutlineEnvelope className={icon} aria-hidden />
                    <input
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="Email Address"
                      className={`${field} pl-10`}
                    />
                  </label>
                  <div className="flex gap-2">
                    <span className="grid shrink-0 place-items-center rounded-xl border border-white/20 bg-white/5 px-3 text-sm font-medium text-[#FFD700]">
                      +971
                    </span>
                    <label className="block min-w-0 flex-1">
                      <span className="sr-only">Mobile number</span>
                      <input
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel-national"
                        placeholder="Mobile"
                        className={`${field} pl-3.5`}
                      />
                    </label>
                  </div>
                </div>

                <label className="group/field relative block">
                  <span className="sr-only">Location</span>
                  <HiOutlineBuildingOffice2 className={icon} aria-hidden />
                  <select
                    name="location"
                    required
                    defaultValue=""
                    className={`${field} cursor-pointer appearance-none pl-10 pr-10 invalid:text-white/50`}
                  >
                    <option
                      value=""
                      disabled
                      className="bg-[#1E1B6B] text-white/60"
                    >
                      Select a Location
                    </option>
                    {Locations.map((s) => (
                      <option
                        key={s}
                        value={s}
                        className="bg-[#1E1B6B] text-white"
                      >
                        {s}
                      </option>
                    ))}
                  </select>
                  <HiOutlineChevronDown
                    aria-hidden
                    className="pointer-events-none absolute right-3.5 top-3.5 h-4.5 w-4.5 text-[#FFD700]"
                  />
                </label>

                <label className="block">
                  <span className="sr-only">Message</span>
                  <textarea
                    name="message"
                    rows={3}
                    placeholder="How can we help you?"
                    className={`${field} resize-none pl-3.5`}
                  />
                </label>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#FFD700] bg-[#FFD700]/15 px-3 py-2 text-sm font-medium text-[#FFD700]"
                  >
                    {error}
                  </p>
                )}

                <ThemeBtn
                  type="submit"
                  text={sending ? "Sending..." : "Send Message"}
                  disabled={sending}
                  className="flex h-12 w-full items-center justify-center rounded-xl bg-[#FFD700] text-sm font-bold text-[#1E1B6B] shadow-[0_8px_25px_rgba(255,215,0,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(255,215,0,0.5)] disabled:cursor-not-allowed disabled:opacity-60"
                />

                <p className="flex items-center justify-center gap-1.5 pt-1 text-xs text-white/60">
                  <HiOutlineShieldCheck
                    aria-hidden
                    className="h-4 w-4 text-[#FFD700]"
                  />
                  No obligation. Your information is secure and confidential.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesDetails;
