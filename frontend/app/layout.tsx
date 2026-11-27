import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";
import "./globals.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Footer from "./components/Footer";
import { Suspense } from "react";
import Header from "./components/Header";
import WhatsApp from "./components/WhatsApp";
import { ToastContainer } from "react-toastify";
import { ReduxProviders } from "@/providers/ReduxProviders";
import { LanguageProvider } from "@/providers/LanguageContext";
const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AL THARWANEYA",
  description: "Welcome to my website",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${nunitoSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <ReduxProviders>
          <LanguageProvider>
            <Suspense fallback={<nav className="h-16 w-full bg-[#210052]" />}>
              <Header />
            </Suspense>
            {children}
            <WhatsApp />
            <Footer />
          </LanguageProvider>

          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnHover
            draggable
            theme="light"
          />
        </ReduxProviders>
      </body>
    </html>
  );
}
