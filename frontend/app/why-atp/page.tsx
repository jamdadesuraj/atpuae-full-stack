import { Metadata } from "next";
import WhyATP from "./components/WhyATP";
import WhyAtpBanner from "./components/WhyBanner";

export const metadata: Metadata = {
  title: "Why ATP",
  description: "Welcome to my website",
};

const WhyATPPage = () => {
  return (
    <>
      <WhyAtpBanner />
      <WhyATP />
    </>
  );
};

export default WhyATPPage;
