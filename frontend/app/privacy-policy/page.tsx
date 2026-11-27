import { Metadata } from "next";
import Privacy from "./components/Privacy";
import PrivacyBanner from "./components/PrivacyBanner";

export const metadata: Metadata = {
  title: "My Website",
  description: "Welcome to my website",
};

const PrivacyPage = () => {
  return (
    <>
      <PrivacyBanner />
      <Privacy />
    </>
  );
};

export default PrivacyPage;
