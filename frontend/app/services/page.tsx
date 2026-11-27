import { Metadata } from "next";
import React from "react";
import Services from "./components/Services";
import ServicesBanner from "./components/ServicesBanner";

export const metadata: Metadata = {
  title: "Services",
  description: "Welcome to my website",
};

const ServicesPage = () => {
  return (
    <>
      <ServicesBanner />
      <Services />
    </>
  );
};

export default ServicesPage;
