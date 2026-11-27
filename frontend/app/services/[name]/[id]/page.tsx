import { Metadata } from "next";
import ServicesDetails from "./components/ServicesDetails";
import PhotoGallery from "./components/PhotoGallery";
import Banner from "./components/Banner";
import { Suspense } from "react";
import ServicesBanner from "../../components/ServicesBanner";

export const metadata: Metadata = {
  title: "Services Details",
  description: "Welcome to my website",
};

const ServicesDetailsPage = () => {
  return (
    <>
      <ServicesBanner />

      <Suspense fallback={<div className="min-h-160 bg-[#080d09]" />}>
        <ServicesDetails />
      </Suspense>
      <Suspense fallback={<div className="min-h-160 bg-[#080d09]" />}>
        <Banner />
      </Suspense>
      <Suspense fallback={<div className="min-h-160 bg-[#080d09]" />}>
        <PhotoGallery />
      </Suspense>
    </>
  );
};

export default ServicesDetailsPage;
