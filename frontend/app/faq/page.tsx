import { Metadata } from "next";
import Faq from "./components/Faq";
import FaqBanner from "./components/FaqBanner";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Welcome to my website",
};

const FaqPage = () => {
  return (
    <>
      <FaqBanner />
      <Faq />
    </>
  );
};

export default FaqPage;
