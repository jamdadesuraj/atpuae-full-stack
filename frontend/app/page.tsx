import HomeBanner from "./pages/HomeBanner";
import Counter from "./about/components/Counter";
import Partnership from "./pages/Partnership";
import IntroVideo from "./pages/IntroVideo";
import SlidingText from "./pages/SlidingText";
import WorkingProcess from "./pages/WorkingProcess";
import Image from "next/image";
import InquiryModel from "./components/InquiryModel";

const page = () => {
  return (
    <>
      <HomeBanner />
      <Partnership />
      <SlidingText />
      <IntroVideo />
      <section className="relative isolate ">
        {/* background image */}
        <Image
          src="/img/banner/bg13.avif"
          alt=""
          fill
          sizes="100vw"
          className="-z-20 object-cover object-center"
        />

        <WorkingProcess />
        <Counter />

        <InquiryModel />
      </section>
    </>
  );
};

export default page;
