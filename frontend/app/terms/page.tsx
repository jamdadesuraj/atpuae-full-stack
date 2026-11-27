import { Metadata } from "next";
import Terms from "./components/Terms";
import TermsBanner from "./components/TermsBanner";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Welcome to my website",
};

const TermsPage = () => {
  return (
    <>
      <TermsBanner />
      <Terms />
    </>
  );
};

export default TermsPage;
