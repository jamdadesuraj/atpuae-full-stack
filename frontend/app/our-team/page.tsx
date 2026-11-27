import { Metadata } from "next";
import OurTeam from "./components/OurTeam";
import LeadeshipTeam from "./components/LeadeshipTeam";
import TeamBanner from "./components/TeamBanner";

export const metadata: Metadata = {
  title: "Our Team",
  description: "Welcome to my website",
};

const BG_IMAGE = "/img/banner/bg13.avif";

const OurTeamPage = () => {
  return (
    <>
      <TeamBanner />

      <section className="relative  bg-white py-12 sm:py-16">
        {/* background image + white wash + top/bottom fades */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${BG_IMAGE}')` }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-white/60" />
        <LeadeshipTeam />
        <OurTeam />
      </section>
    </>
  );
};

export default OurTeamPage;
