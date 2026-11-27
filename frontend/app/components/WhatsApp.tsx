"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { FaWhatsapp } from "react-icons/fa";
import { useGetSettingsQuery } from "@/store/settingApi";

const MESSAGE = "Hello, I would like to know more about your services.";

// false on the server and during hydration, true afterwards
const subscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

const WhatsApp = () => {
  const { data } = useGetSettingsQuery();
  const isClient = useIsClient();

  // wa.me needs digits only: no +, spaces or dashes
  const phone = (data?.alternateMobileNo || data?.mobileNo || "").replace(
    /\D/g,
    "",
  );

  // render nothing on the server/hydration, or if no number is set
  if (!isClient || !phone) return null;

  return (
    <>
      <Link
        href={`https://wa.me/${phone}?text=${encodeURIComponent(MESSAGE)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="whatsapp-float group fixed bottom-6 right-5 z-9999 flex items-center gap-3 sm:bottom-8 sm:right-8"
      >
        {/* Tooltip */}
        <span className="pointer-events-none -translate-x-2 rounded-lg border border-white/10 bg-[#101b17] px-4 py-2 text-xs font-semibold tracking-wide text-white opacity-0 shadow-xl transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
          Chat with us
        </span>

        {/* WhatsApp Button */}
        <span className="relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_8px_30px_rgba(37,211,102,0.4)] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#20bd5a] sm:h-16 sm:w-16">
          {/* Pulse Ring */}
          <span className="absolute inset-0 animate-ping rounded-full border-2 border-[#25D366] opacity-30" />

          <FaWhatsapp className="relative z-10 text-3xl sm:text-4xl" />
        </span>
      </Link>

      <style jsx>{`
        .whatsapp-float {
          animation: whatsappEnter 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }

        @keyframes whatsappEnter {
          from {
            opacity: 0;
            transform: translate(40px, 20px) scale(0.7);
          }
          to {
            opacity: 1;
            transform: translate(0, 0) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .whatsapp-float {
            animation: none;
          }
        }
      `}</style>
    </>
  );
};

export default WhatsApp;
