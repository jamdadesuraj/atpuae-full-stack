"use client";

import { useLanguage } from "@/providers/LanguageContext";
import {
  useGetAboutUsQuery,
  type ICoreValue,
  type ILocalizedText,
} from "@/store/aboutUsApi";
import { Mrs_Saint_Delafield } from "next/font/google";
import Image from "next/image";
import { useState } from "react";
import { FiAward, FiEye, FiShield } from "react-icons/fi";

const script = Mrs_Saint_Delafield({ subsets: ["latin"], weight: "400" });

const BG_IMAGE = "/img/banner/bg8.avif";
const CARD_HEADER_IMAGE = "/img/banner/bg3.avif";

const tabs = [
  {
    id: "mission",
    labelKey: "aboutUs.tabMission",
    titleKey: "aboutUs.ourMission",
    icon: <FiAward />,
  },
  {
    id: "vision",
    labelKey: "aboutUs.tabVision",
    titleKey: "aboutUs.ourVision",
    icon: <FiEye />,
  },
  {
    id: "values",
    labelKey: "aboutUs.tabValues",
    titleKey: "aboutUs.tabValues",
    icon: <FiShield />,
  },
] as const;

export default function AboutUs() {
  const { t, lang } = useLanguage();
  const { data, isLoading, isError, refetch } = useGetAboutUsQuery();

  const [active, setActive] = useState<(typeof tabs)[number]["id"]>("mission");
  const current = tabs.find((tab) => tab.id === active)!;

  const tx = (v?: ILocalizedText) => v?.[lang] ?? "";

  // Gets the core value text, even if the API uses a different field name
  const getValueText = (item: ICoreValue) => {
    const raw = item as ICoreValue & {
      desc?: ILocalizedText;
      description?: ILocalizedText;
    };
    const value: unknown = raw.text ?? raw.desc ?? raw.description ?? raw;

    if (typeof value === "string") return value;

    const localized = value as Partial<ILocalizedText>;
    return localized[lang] || localized.en || "";
  };

  if (isLoading) {
    return (
      <section className="bg-[#ffffff] py-16 lg:py-24">
        <p className="mx-auto max-w-7xl px-4 text-center text-[#1E1B6B]/75">
          {t("aboutUs.loading")}
        </p>
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="bg-[#ffffff] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <p className="text-[#1E1B6B]/75">{t("aboutUs.error")}</p>
          <button
            onClick={() => refetch()}
            className="mt-4 rounded-full bg-[#FFD700] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#1E1B6B]"
          >
            {t("aboutUs.retry")}
          </button>
        </div>
      </section>
    );
  }

  const panelText = active === "mission" ? data.mission : data.vision;

  return (
    <section className="relative isolate overflow-x-clip bg-[#ffffff] py-16 lg:py-24">
      <Image
        src={data.img1 || BG_IMAGE}
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover opacity-30"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-white/40 via-[#ffffff]/90 to-[#ffffff]" />

      {/* Soft decorative glows */}
      <div className="pointer-events-none absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-[#FFD700]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 -z-10 h-80 w-80 rounded-full bg-[#FFD700]/20 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:px-10">
        {/* Left: story */}
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#FFD700]/40 bg-[#FFD700]/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E1B6B]">
            {tx(data.subTitle)}
          </span>
          <h2 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-[#1E1B6B] sm:text-5xl">
            {tx(data.title)}
          </h2>
          <p className="mt-8 max-w-xl text-base leading-8 text-[#1E1B6B]/75">
            {tx(data.shortDesc)}
          </p>
        </div>

        {/* Right: tabbed values card */}
        <div>
          <div className="overflow-hidden rounded-3xl border border-[#1E1B6B]/15 bg-white shadow-2xl shadow-[#1E1B6B]/15">
            {/* Header */}
            <div className="relative isolate px-6 pb-5 pt-7 text-white">
              <Image
                src={data.img2 || CARD_HEADER_IMAGE}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="-z-20 object-cover"
              />
              <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#1E1B6B]/90 to-[#1E1B6B]/70" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFD700]">
                {tx(data.missionTitle)}
              </p>
              <p className="mt-2 max-w-md text-sm italic leading-6 text-white/90">
                {tx(data.missionSubTitle)}
              </p>

              {/* Tabs */}
              <div role="tablist" className="mt-5 flex flex-wrap gap-2">
                {tabs.map((tab) => {
                  const isActive = tab.id === active;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActive(tab.id)}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                        isActive
                          ? "bg-[#FFD700] text-[#1E1B6B] shadow-lg shadow-[#FFD700]/30"
                          : "bg-white/10 text-white/80 hover:bg-white/20"
                      }`}
                    >
                      <span className="text-sm">{tab.icon}</span>
                      {t(tab.labelKey)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Panel */}
            <div role="tabpanel" className="p-6 sm:p-8">
              {current.id !== "values" ? (
                <div className="flex items-start gap-5">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#1E1B6B] text-3xl text-[#FFD700] shadow-sm">
                    {current.icon}
                  </span>
                  <div>
                    <h3 className="text-2xl font-bold text-[#1E1B6B]">
                      {t(current.titleKey)}
                    </h3>
                    <p className="mt-3 text-base leading-8 text-[#1E1B6B]/75">
                      {tx(panelText)}
                    </p>
                  </div>
                </div>
              ) : (
                <ul className="grid max-h-104 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                  {data.values.map(({ _id, title }, i) => (
                    <li
                      key={_id ?? i}
                      className="group rounded-2xl border border-[#1E1B6B]/15 bg-[#1E1B6B]/3 p-4 transition-colors duration-300 hover:border-[#FFD700]/60 hover:bg-[#FFD700]/10"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFD700]/15 text-[11px] font-bold text-[#1E1B6B] transition-colors duration-300 group-hover:bg-[#FFD700] group-hover:text-[#1E1B6B]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <h4 className="text-sm font-bold text-[#1E1B6B]">
                          {tx(title)}
                        </h4>
                      </div>
                      <p className="mt-2 text-[13px] leading-5 text-[#1E1B6B]/75">
                        {getValueText(data.values[i])}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <p
            className={`${script.className} -rotate-6 mt-12 flex items-center justify-end gap-2 font-[cursive] text-6xl text-[#1E1B6B]`}
          >
            {tx(data.highlightsTitle)}
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFD700]" />
          </p>
        </div>
      </div>
    </section>
  );
}
