import { About } from "@/components/storefront/sections/About";
import { BulkOrder } from "@/components/storefront/sections/BulkOrder";
import { CtaBanner } from "@/components/storefront/sections/CtaBanner";
import { Cuisines } from "@/components/storefront/sections/Cuisines";
import { Faq } from "@/components/storefront/sections/Faq";
import { Features } from "@/components/storefront/sections/Features";
import { FrozenBanner } from "@/components/storefront/sections/FrozenBanner";
import { HeroSlider } from "@/components/storefront/sections/HeroSlider";
import { HowItWorks } from "@/components/storefront/sections/HowItWorks";
import { Marquee } from "@/components/storefront/sections/Marquee";
import { Products } from "@/components/storefront/sections/Products";
import { Testimonials } from "@/components/storefront/sections/Testimonials";
import { WhatsNew } from "@/components/storefront/sections/WhatsNew";
import { WhyUs } from "@/components/storefront/sections/WhyUs";

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      {/* <Features /> */}
      <Marquee />
      <Products />
      <About />
      <HowItWorks />
      <BulkOrder />
      <Cuisines />
      <WhyUs />
      <WhatsNew />
      <FrozenBanner />
      <Faq />
      <Testimonials />
      <CtaBanner />
    </>
  );
}
