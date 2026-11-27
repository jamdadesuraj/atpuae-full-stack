import { Metadata } from "next";

import OurTeam from "../our-team/components/OurTeam";
import AboutUs from "./components/AboutUs";
import CEOInfo from "./components/CEOInfo";
import AboutBanner from "./components/AboutBanner";

export const metadata: Metadata = {
  title: "About Us",
  description: "Welcome to my website",
};

const BG_IMAGE = "/img/banner/bg13.avif";

const AboutPage = () => {
  return (
    <>
      <AboutBanner />
      <AboutUs />
      <CEOInfo />
      <section className="relative  bg-white py-12 sm:py-16">
        {/* background image + white wash + top/bottom fades */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${BG_IMAGE}')` }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-white/60" />

        <OurTeam />
      </section>
    </>
  );
};

export default AboutPage;
