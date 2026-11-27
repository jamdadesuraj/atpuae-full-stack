/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import ThemeBtn from "@/app/components/ThemeBtn";
import { useLanguage } from "@/providers/LanguageContext";
import {
  CITIES,
  ContactPayload,
  useCreateContactMutation,
} from "@/store/contactApi";
import { useGetSettingsQuery } from "@/store/settingApi";
import React, { useEffect, useState } from "react";
import {
  FiArrowUpRight,
  FiCheckCircle,
  FiMail,
  FiMapPin,
  FiMessageSquare,
  FiPhone,
  FiUser,
} from "react-icons/fi";

const BG_IMAGE = "/img/banner/bg1.avif";

const EMPTY_FORM: ContactPayload = {
  fullName: "",
  emailAddress: "",
  phone: "",
  city: "",
  message: "",
};

const input =
  "w-full rounded-lg border border-white/15 bg-white/5 py-3 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-white/50 focus:border-[#FFD700]";

type Loc = string | { en?: string; ar?: string };
type Settings = { address?: Loc; mail?: string; mobileNo?: string };

const Field = ({
  icon: Icon,
  children,
}: {
  icon: React.ElementType;
  children: React.ReactNode;
}) => (
  <div className="relative">
    <Icon
      aria-hidden="true"
      className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-white/60"
    />
    {children}
  </div>
);

// false on the server and on the first client render, true after that
function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

const Contact = () => {
  const mounted = useMounted();
  const { lang } = useLanguage();
  const [form, setForm] = useState<ContactPayload>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const { data, isLoading } = useGetSettingsQuery();
  const [sendContact, { isLoading: sending }] = useCreateContactMutation();

  // settings may be a single object or a list
  const settings = (Array.isArray(data) ? data[0] : data) as
    | Settings
    | undefined;
  const address =
    typeof settings?.address === "string"
      ? settings.address
      : (settings?.address?.[lang] ?? "");
  const email = settings?.mail ?? "";
  const phone = settings?.mobileNo ?? "";

  const contacts = [
    address && {
      icon: FiMapPin,
      label: "Our Location",
      value: address,
      href: `https://maps.google.com/?q=${encodeURIComponent(address)}`,
    },
    email && {
      icon: FiMail,
      label: "Email Address",
      value: email,
      href: `mailto:${email}`,
    },
    phone && {
      icon: FiPhone,
      label: "Mobile Number",
      value: phone,
      href: `tel:${phone.replace(/\s+/g, "")}`,
    },
  ].filter(Boolean) as {
    icon: React.ElementType;
    label: string;
    value: string;
    href: string;
  }[];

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
    <main className="relative w-full bg-white py-12 sm:py-16 lg:py-20">
      {/* background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${BG_IMAGE}')` }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-white/60" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-white to-transparent sm:h-32"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-white to-transparent sm:h-32"
      />

      <section className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-10 rounded-3xl border border-[#FFD700]/30 bg-white/90 p-5 shadow-sm sm:p-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:p-10">
          {/* ---------- Left: sidebar details ---------- */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD700]/40 bg-[#FFD700]/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E1B6B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FFD700]" />
              Contact Us
            </span>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-[#1E1B6B] sm:text-4xl lg:text-5xl">
              Let’s Start a
              <br />
              <span className="text-[#1E1B6B] underline decoration-[#FFD700] decoration-4 underline-offset-8">
                Conversation
              </span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-[#1E1B6B]/75 sm:text-base">
              Have a question or a project in mind? Reach out through any of the
              channels below, or send us a message and we’ll get back to you
              shortly.
            </p>

            <ul className="mt-8 space-y-4">
              {!mounted || isLoading
                ? [0, 1, 2].map((i) => (
                    <li
                      key={i}
                      className="h-20 animate-pulse rounded-2xl bg-[#1E1B6B]/10"
                    />
                  ))
                : contacts.map(({ icon: Icon, label, value, href }) => (
                    <li key={label}>
                      <a
                        href={href}
                        target={href.startsWith("http") ? "_blank" : undefined}
                        rel={href.startsWith("http") ? "noreferrer" : undefined}
                        className="group flex items-center gap-4 rounded-2xl border border-[#FFD700]/30 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FFD700] hover:shadow-lg hover:shadow-[#FFD700]/15"
                      >
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#1E1B6B] text-[#FFD700] transition-colors duration-300 group-hover:bg-[#FFD700] group-hover:text-[#1E1B6B]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold uppercase tracking-widest text-[#1E1B6B]/70">
                            {label}
                          </p>
                          <p className="mt-0.5 wrap-break-word text-sm font-semibold text-[#1E1B6B] sm:text-base">
                            {value}
                          </p>
                        </div>
                        <FiArrowUpRight
                          aria-hidden="true"
                          className="h-5 w-5 shrink-0 text-[#1E1B6B]/40 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1E1B6B]"
                        />
                      </a>
                    </li>
                  ))}
            </ul>
          </div>

          {/* ---------- Right: form ---------- */}
          <div className="rounded-2xl border border-[#FFD700]/40 bg-[#1E1B6B] p-5 text-white shadow-xl sm:p-6">
            <h3 className="text-xl font-bold sm:text-2xl">Send Us a Message</h3>
            <p className="mt-1.5 text-xs leading-5 text-white/80">
              Fill out the form below and our team will get in touch with you.
            </p>
            <hr className="my-4 border-white/10" />

            {submitted ? (
              <div role="status" className="py-8 text-center">
                <FiCheckCircle
                  className="mx-auto h-10 w-10 text-[#FFD700]"
                  aria-hidden="true"
                />
                <h4 className="mt-3 text-lg font-bold">
                  Thank you for contacting us!
                </h4>
                <p className="mt-2 text-sm text-white/80">
                  Our team will get back to you within one working day.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 cursor-pointer text-sm font-semibold text-[#FFD700] underline underline-offset-4"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field icon={FiUser}>
                    <input
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Full Name"
                      aria-label="Full name"
                      value={form.fullName}
                      onChange={onChange}
                      required
                      className={input}
                    />
                  </Field>

                  <Field icon={FiMail}>
                    <input
                      name="emailAddress"
                      type="email"
                      autoComplete="email"
                      placeholder="Email Address"
                      aria-label="Email address"
                      value={form.emailAddress}
                      onChange={onChange}
                      required
                      className={input}
                    />
                  </Field>

                  <Field icon={FiPhone}>
                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Phone Number"
                      aria-label="Phone number"
                      value={form.phone}
                      onChange={onChange}
                      required
                      className={input}
                    />
                  </Field>

                  <Field icon={FiMapPin}>
                    <select
                      name="city"
                      aria-label="City"
                      value={form.city}
                      onChange={onChange}
                      className={`${input} cursor-pointer ${form.city ? "" : "text-white/50"}`}
                    >
                      <option value="">Select City</option>
                      {CITIES.map((c) => (
                        <option key={c} value={c} className="text-[#1E1B6B]">
                          {c}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field icon={FiMessageSquare}>
                  <textarea
                    name="message"
                    rows={5}
                    minLength={5}
                    placeholder="Your Message"
                    aria-label="Your message"
                    value={form.message}
                    onChange={onChange}
                    required
                    className={`${input} resize-y`}
                  />
                </Field>

                {error && (
                  <p role="alert" className="text-sm text-red-400">
                    {error}
                  </p>
                )}

                <ThemeBtn
                  type="submit"
                  text={sending ? "Sending..." : "Send Message"}
                  disabled={sending}
                  className="flex h-12 w-full items-center justify-center rounded-xl bg-[#FFD700] text-sm font-bold text-[#1E1B6B] shadow-[0_8px_25px_rgba(255,215,0,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(255,215,0,0.35)] disabled:opacity-60"
                />
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Contact;
