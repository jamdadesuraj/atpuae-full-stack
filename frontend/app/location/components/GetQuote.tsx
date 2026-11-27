/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  FiHeadphones,
  FiClock,
  FiPhone,
  FiMail,
  FiCheckCircle,
  FiChevronDown,
} from "react-icons/fi";
import ThemeBtn from "@/app/components/ThemeBtn";
import { useLanguage } from "@/providers/LanguageContext";
import Title from "../../components/Title";
import { HiArrowRight } from "react-icons/hi2";
import {
  CITIES,
  ContactPayload,
  useCreateContactMutation,
} from "@/store/contactApi";
import { useGetSettingsQuery } from "@/store/settingApi";

/*
  Palette
  Gold   : #FFD700
  Indigo : #1E1B6B
*/

/* ------------------------------ Data ------------------------------ */

const EMPTY_FORM: ContactPayload = {
  fullName: "",
  emailAddress: "",
  phone: "",
  city: "",
  message: "",
};

// settings values can be plain strings or bilingual { en, ar } objects
type Settings = {
  mail?: unknown;
  mobileNo?: unknown;
  workingHrs?: unknown;
};

type InfoItem = {
  icon: React.ElementType;
  label: string;
  value: string;
  href?: string;
};

/* ---------------------------- Helpers ----------------------------- */

const inputCls =
  "w-full min-w-0 rounded-xl border border-[#1E1B6B]/15 bg-[#1E1B6B]/3 px-4 py-3.5 text-sm text-[#1E1B6B] placeholder:text-[#1E1B6B]/40 outline-none transition focus:border-[#FFD700] focus:bg-white focus:ring-4 focus:ring-[#FFD700]/25";

// Always returns a plain string, so an object can never reach JSX.
function toText(value: unknown, lang: string, depth = 0): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  if (!value || typeof value !== "object" || depth > 2) return "";
  const obj = value as Record<string, unknown>;
  const next = obj[lang] ?? obj.en ?? obj.ar ?? Object.values(obj)[0];
  return toText(next, lang, depth + 1);
}

// Slides + fades its children in once, when they scroll into view.
const hidden = {
  up: "translate-y-10",
  left: "-translate-x-10",
  right: "translate-x-10",
};

function Reveal({
  children,
  from = "up",
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  from?: keyof typeof hidden;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition duration-700 ease-out motion-reduce:transition-none ${
        shown
          ? "translate-x-0 translate-y-0 opacity-100"
          : `${hidden[from]} opacity-0`
      } ${className}`}
    >
      {children}
    </div>
  );
}

function Field({
  label,
  required,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-[#1E1B6B]/70">
        {label} {required && <span className="text-[#1E1B6B]">*</span>}
      </span>
      <input required={required} className={inputCls} {...props} />
    </label>
  );
}

/* --------------------------- Component ---------------------------- */
const MARQUEE_TEXT = "AL THARWANEYA • AL THARWANEYA • AL THARWANEYA • ";
const MARQUEE_SECONDS = 60;

export default function GetQuote() {
  const { lang } = useLanguage();
  const [form, setForm] = useState<ContactPayload>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const { data, isLoading } = useGetSettingsQuery();

  // Always render the skeleton on the server and on the first client render,
  // so the HTML matches even if RTK Query already has cached data on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const showSkeleton = !mounted || isLoading;
  const [sendContact, { isLoading: sending }] = useCreateContactMutation();

  // settings may be a single object or a list
  const settings = (Array.isArray(data) ? data[0] : data) as
    | Settings
    | undefined;
  const email = toText(settings?.mail, lang);
  const phone = toText(settings?.mobileNo, lang);
  const workingHrs = toText(settings?.workingHrs, lang);

  const info = [
    workingHrs && {
      icon: FiClock,
      label: "Office hours",
      value: workingHrs,
    },
    phone && {
      icon: FiPhone,
      label: "Phone",
      value: phone,
      href: `tel:${phone.replace(/\s+/g, "")}`,
    },
    email && {
      icon: FiMail,
      label: "Email",
      value: email,
      href: `mailto:${email}`,
    },
  ].filter(Boolean) as InfoItem[];

  const onChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    try {
      await sendContact(form).unwrap();
      setForm(EMPTY_FORM);
      setSubmitted(true);
    } catch {
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <section className="relative isolate w-full bg-white px-4 pb-12 pt-20 sm:px-6 sm:pb-16 sm:pt-24 lg:px-8 lg:pb-24 lg:pt-32">
      {/* section background image + soft overlay */}
      <Image
        src="/img/banner/bg5.avif"
        alt=""
        fill
        sizes="100vw"
        className="-z-30 object-cover"
      />
      <div className="absolute inset-0 -z-20 bg-white/85" />

      {/* light gold gradient at the top */}
      <div className="absolute inset-x-0 top-0 -z-10 h-72 bg-linear-to-b from-[#FFD700]/25 via-[#FFD700]/5 to-transparent" />

      {/* sliding background text */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 overflow-hidden"
      >
        <div
          style={{ animation: `slide ${MARQUEE_SECONDS}s linear infinite` }}
          className="flex w-max whitespace-nowrap text-[180px] font-black leading-none text-[#1E1B6B]/4 motion-reduce:animate-none!"
        >
          <span>{MARQUEE_TEXT.repeat(4)}</span>
          <span>{MARQUEE_TEXT.repeat(4)}</span>
        </div>
      </div>
      <style>{`@keyframes slide{to{transform:translateX(-50%)}}`}</style>

      {/* top curve: fill = colour of the section above */}
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-px h-10 w-full overflow-visible lg:h-14"
      >
        <path d="M0 0H1440Q720 120 0 0Z" fill="#ffffff" />
        <path
          d="M0 0Q720 120 1440 0"
          fill="none"
          stroke="#FFD700"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="relative mx-auto max-w-7xl">
        {/* heading */}
        <Title
          title="Make outsourcing a reality as quick as"
          colorTitle="24 hours!"
          subtitle="Speak to our team today. Your first consultation is free and confidential."
          watermark="AL THARWANEYA"
        />

        {/* main card */}
        <div className="relative isolate mt-10 overflow-hidden rounded-[28px] bg-[#1E1B6B] shadow-2xl shadow-[#1E1B6B]/20 sm:rounded-[36px]">
          <Image
            src="/img/banner/bg3.avif"
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 1280px"
            className="-z-20 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-br from-[#1E1B6B]/95 via-[#1E1B6B]/80 to-[#1E1B6B]/60" />

          <div className="relative grid gap-10 p-5 sm:p-8 md:p-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14 lg:p-14">
            {/* form */}
            <Reveal from="left" className="min-w-0">
              {submitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-2xl bg-white p-8 py-14 text-center shadow-xl shadow-black/10 sm:rounded-3xl"
                >
                  <FiCheckCircle
                    className="mx-auto h-12 w-12 text-[#FFD700]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 text-xl font-semibold text-[#1E1B6B]">
                    Thank you for contacting us!
                  </h3>
                  <p className="mt-2 text-sm text-[#1E1B6B]/60">
                    Our team will get back to you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-5 cursor-pointer text-sm font-semibold text-[#1E1B6B] underline decoration-[#FFD700] decoration-2 underline-offset-4"
                  >
                    Send another request
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={onSubmit}
                  className="rounded-2xl bg-white p-5 shadow-xl shadow-black/10 sm:rounded-3xl sm:p-7 lg:p-8"
                >
                  <h3 className="text-lg font-semibold text-[#1E1B6B]">
                    Get a QUOTE
                  </h3>
                  <p className="mb-6 mt-1 text-sm text-[#1E1B6B]/60">
                    Make outsourcing a reality as quick as 24 hours!
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                    <div className="space-y-4">
                      <Field
                        label="Full name"
                        name="fullName"
                        autoComplete="name"
                        placeholder="Your full name"
                        value={form.fullName}
                        onChange={onChange}
                        required
                      />
                      <Field
                        label="Email address"
                        name="emailAddress"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.emailAddress}
                        onChange={onChange}
                        required
                      />
                      <Field
                        label="Phone number"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="Your phone number"
                        value={form.phone}
                        onChange={onChange}
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-4">
                      <label className="block">
                        <span className="mb-2 block text-xs font-semibold text-[#1E1B6B]/70">
                          City
                        </span>
                        <div className="relative">
                          <select
                            name="city"
                            value={form.city}
                            onChange={onChange}
                            className={`${inputCls} cursor-pointer appearance-none pr-10 ${
                              form.city ? "" : "text-[#1E1B6B]/40"
                            }`}
                          >
                            <option value="">Select City</option>
                            {CITIES.map((c) => (
                              <option
                                key={c}
                                value={c}
                                className="text-[#1E1B6B]"
                              >
                                {c}
                              </option>
                            ))}
                          </select>
                          <FiChevronDown
                            aria-hidden="true"
                            className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1E1B6B]/50"
                          />
                        </div>
                      </label>

                      <label className="flex flex-1 flex-col">
                        <span className="mb-2 block text-xs font-semibold text-[#1E1B6B]/70">
                          Your message
                        </span>
                        <textarea
                          name="message"
                          placeholder="Tell us about your requirements..."
                          value={form.message}
                          onChange={onChange}
                          required
                          minLength={5}
                          className={`${inputCls} min-h-36 flex-1 resize-y`}
                        />
                      </label>
                    </div>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="mt-3 rounded-lg border border-[#FFD700] bg-[#FFD700]/20 px-3 py-2 text-sm font-medium text-[#1E1B6B]"
                    >
                      {error}
                    </p>
                  )}

                  <ThemeBtn
                    type="submit"
                    text={sending ? "Sending..." : "Send Request"}
                    icon={<HiArrowRight />}
                    disabled={sending}
                    className="group mt-3 flex h-13 w-full items-center justify-center gap-3 rounded-xl bg-[#FFD700] text-sm font-bold text-[#1E1B6B] shadow-[0_8px_25px_rgba(255,215,0,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(255,215,0,0.5)] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <p className="mt-4 text-center text-xs text-[#1E1B6B]/50">
                    Your information will be handled confidentially.
                  </p>
                </form>
              )}
            </Reveal>

            {/* contact panel (office hours, phone + email from the settings API) */}
            <Reveal from="right" delay={150} className="min-w-0 self-center">
              <aside className="rounded-3xl border border-white/15 bg-white/10 p-6 text-white backdrop-blur-xl sm:p-8 lg:p-7 xl:p-8">
                <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl border border-white/15 bg-white/10 text-[#FFD700]">
                  <FiHeadphones className="h-7 w-7" />
                </div>

                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FFD700]">
                  Get in touch
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                  We&apos;re here to help.
                </h3>
                <p className="mt-3 text-sm leading-6 text-white/70">
                  Have a question or need expert advice? Reach out to our team.
                </p>

                <div className="my-7 h-px bg-white/15" />

                <ul className="space-y-6">
                  {showSkeleton
                    ? [0, 1, 2].map((i) => (
                        <li key={i} className="flex min-w-0 gap-4">
                          <span className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-white/10" />
                          <div className="flex-1 space-y-2 pt-1">
                            <div className="h-2.5 w-20 animate-pulse rounded bg-white/10" />
                            <div className="h-4 w-40 max-w-full animate-pulse rounded bg-white/15" />
                          </div>
                        </li>
                      ))
                    : info.map(({ label, value, href, icon: Icon }) => (
                        <li key={label} className="flex min-w-0 gap-4">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-[#FFD700]">
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 pt-0.5">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                              {label}
                            </p>
                            {href ? (
                              <Link
                                href={href}
                                className="mt-1 block wrap-break-word text-sm font-medium text-white transition hover:text-[#FFD700]"
                              >
                                {value}
                              </Link>
                            ) : (
                              <p className="mt-1 text-sm font-medium">
                                {value}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                </ul>
              </aside>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
