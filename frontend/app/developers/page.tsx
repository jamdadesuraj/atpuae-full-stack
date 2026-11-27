import { Metadata } from "next";
import Developers from "./components/Developers";
import DeveloperBanner from "./components/DeveloperBanner";

export const metadata: Metadata = {
  title: "Developers",
  description: "Welcome to my website",
};

const DevelopersPage = () => {
  return (
    <>
      <DeveloperBanner />
      <Developers />
    </>
  );
};

export default DevelopersPage;
