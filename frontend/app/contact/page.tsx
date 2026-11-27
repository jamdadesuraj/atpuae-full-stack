import { Metadata } from "next";
import Contact from "./components/Contact";

import MapSection from "./components/MapSection";
import ContactBanner from "./components/ContactBanner";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Welcome to my website",
};

const ContactPage = () => {
  return (
    <>
      <ContactBanner />
      <Contact />
      <MapSection />
    </>
  );
};

export default ContactPage;
