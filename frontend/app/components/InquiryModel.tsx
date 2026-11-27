/* eslint-disable @typescript-eslint/ban-ts-comment */
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  FiX,
  FiMapPin,
  FiUser,
  FiPhone,
  FiMail,
  FiSend,
  FiCheck,
  FiMessageSquare,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { useCreateContactMutation } from "@/store/contactApi";

// Cities
const CITIES = ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Al Ain", "Other"];

const initialForm = {
  fullName: "",
  emailAddress: "",
  phone: "",
  city: "",
  message: "",
};

// Input styling
const input =
  "w-full bg-transparent text-sm text-white placeholder:text-white/45 outline-none";

const Field = ({
  icon: Icon,
  children,
}: {
  icon: IconType;
  children: React.ReactNode;
}) => (
  <label className="flex items-start gap-3 rounded-xl border border-[#FFD700]/20 bg-[#1E3A8A]/30 px-4 py-3 transition duration-300 focus-within:border-[#FFD700]/70 focus-within:bg-[#1E40AF]/20 focus-within:shadow-[0_0_0_3px_rgba(255,215,0,0.06)]">
    <Icon
      className="mt-0.5 shrink-0 text-[#FFD700]"
      size={16}
      aria-hidden="true"
    />
    {children}
  </label>
);

const InquiryModel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState(initialForm);

  const [sendContact, { isLoading }] = useCreateContactMutation();

  // Open modal shortly after page loads
  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 700);
    return () => clearTimeout(timer);
  }, []);

  // Auto-close after successful submission
  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setIsOpen(false);
      setSuccess(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, [success]);

  const closeModal = () => {
    setIsOpen(false);
    setSuccess(false);
    setError("");
  };

  // Escape key + background scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      await sendContact({
        fullName: form.fullName,
        emailAddress: form.emailAddress,
        phone: form.phone,
        // @ts-ignore
        city: form.city,
        message: form.message,
      }).unwrap();

      setForm(initialForm);
      setSuccess(true);
    } catch (err) {
      const apiError = err as { data?: { message?: string } };
      console.error("Inquiry error:", apiError?.data?.message ?? err);
      setError("Something went wrong. Please try again.");
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-2147483647 flex items-center justify-center overflow-y-auto bg-[#050B25]/80 px-4 py-6 backdrop-blur-md">
      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Get a quote"
        className="inquiry-modal relative my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[#FFD700]/25 bg-[#0B123D] shadow-[0_25px_100px_rgba(0,0,0,0.65)]"
      >
        {/* Background Effects */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#1E40AF]/30 blur-[90px]" />

        <div className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#FFD700]/10 blur-[90px]" />

        <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1E3A8A]/15 blur-[100px]" />

        {/* Close Button */}
        <button
          type="button"
          onClick={closeModal}
          aria-label="Close inquiry form"
          className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full border border-[#FFD700]/20 bg-[#1E3A8A]/50 text-[#FFE680] transition duration-300 hover:border-red-400/50 hover:bg-red-500/15 hover:text-red-400"
        >
          <FiX size={19} />
        </button>

        {success ? (
          /* Success View */
          <div
            role="status"
            aria-live="polite"
            className="relative flex flex-col items-center px-6 py-14 text-center sm:px-10"
          >
            <span className="success-pop grid h-20 w-20 place-items-center rounded-full border border-[#FFD700]/40 bg-[#FFD700]/10 text-[#FFD700] shadow-[0_0_40px_rgba(255,215,0,0.15)]">
              <FiCheck size={38} />
            </span>

            <h2 className="mt-6 text-2xl font-bold text-white sm:text-3xl">
              Thank you!
            </h2>

            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-300">
              Your inquiry has been submitted successfully. Our team will get
              back to you shortly.
            </p>

            <button
              type="button"
              onClick={closeModal}
              className="mt-8 rounded-xl border border-[#FFD700]/40 bg-[#FFD700]/10 px-8 py-3 text-sm font-semibold text-[#FFD700] transition hover:bg-[#FFD700] hover:text-[#0B123D]"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="relative border-b border-[#FFD700]/15 px-5 py-6 sm:px-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD700]/30 bg-[#FFD700]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFE680]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FFD700]" />
                Get A Quote
              </span>

              <h2 className="mt-4 pr-8 text-2xl font-bold text-white sm:text-3xl">
                Make outsourcing a reality as quick as
                <span className="ml-2 bg-linear-to-r from-[#FFD700] to-[#FFE680] bg-clip-text text-transparent">
                  24 hours!
                </span>
              </h2>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="relative space-y-3 px-5 py-6 sm:px-8"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {/* Full Name */}
                <Field icon={FiUser}>
                  <input
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Full Name"
                    aria-label="Full name"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    className={input}
                  />
                </Field>

                {/* Email */}
                <Field icon={FiMail}>
                  <input
                    name="emailAddress"
                    type="email"
                    autoComplete="email"
                    placeholder="Email Address"
                    aria-label="Email address"
                    value={form.emailAddress}
                    onChange={handleChange}
                    required
                    className={input}
                  />
                </Field>

                {/* Phone */}
                <Field icon={FiPhone}>
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Phone Number"
                    aria-label="Phone number"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    className={input}
                  />
                </Field>

                {/* City */}
                <Field icon={FiMapPin}>
                  <select
                    name="city"
                    aria-label="City"
                    value={form.city}
                    onChange={handleChange}
                    required
                    className={`${input} cursor-pointer ${form.city ? "" : "text-white/50"}`}
                  >
                    <option value="" className="bg-[#0B123D] text-white">
                      Select City
                    </option>

                    {CITIES.map((c) => (
                      <option
                        key={c}
                        value={c}
                        className="bg-[#0B123D] text-white"
                      >
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              {/* Message */}
              <Field icon={FiMessageSquare}>
                <textarea
                  name="message"
                  rows={4}
                  minLength={5}
                  placeholder="Your Message"
                  aria-label="Your message"
                  value={form.message}
                  onChange={handleChange}
                  required
                  className={`${input} resize-y`}
                />
              </Field>

              {/* Error Message */}
              {error && (
                <p role="alert" className="text-sm text-red-400">
                  {error}
                </p>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#FFD700] via-[#FFE680] to-[#FFC107] text-sm font-bold text-[#0B123D] shadow-[0_8px_25px_rgba(255,215,0,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_35px_rgba(255,215,0,0.35)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Sending..." : "Send Message"}
                {!isLoading && <FiSend size={16} />}
              </button>
            </form>
          </>
        )}
      </div>

      {/* Animations */}
      <style jsx>{`
        .inquiry-modal {
          animation: modalEnter 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        .success-pop {
          animation: successPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        @keyframes modalEnter {
          from {
            opacity: 0;
            transform: translateY(35px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes successPop {
          from {
            opacity: 0;
            transform: scale(0.4);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .inquiry-modal,
          .success-pop {
            animation: none;
          }
        }
      `}</style>
    </div>,
    document.body,
  );
};

export default InquiryModel;
