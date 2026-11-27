import { Metadata } from "next";
import Testimonilas from "./components/Testimonilas";
import TopBanner from "./components/TopBanner";
import ProjectDetails from "./components/ProjectDetails";
import Counter from "./components/Counter";
import AvailableUnits from "./components/AvailableUnits";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Services Details",
  description: "Welcome to my website",
};

const ServicesDetailsPage = () => {
  return (
    <>
      <Suspense fallback={<div className="min-h-160 bg-[#080d09]" />}>
        <TopBanner />
      </Suspense>
      <Suspense fallback={<div className="min-h-96 bg-white" />}>
        <ProjectDetails />
      </Suspense>
      <Suspense fallback={<div className="min-h-96 bg-white" />}>
        <Counter />
      </Suspense>
      <Suspense fallback={<div className="min-h-96 bg-white" />}>
        <AvailableUnits />
      </Suspense>
      <Suspense fallback={<div className="min-h-96 bg-white" />}>
        <Testimonilas />
      </Suspense>
    </>
  );
};

export default ServicesDetailsPage;
