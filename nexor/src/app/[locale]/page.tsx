import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero";
import Ticker from "@/components/landing/Ticker";
import Platforms from "@/components/landing/Platforms";
import Features from "@/components/landing/Features";
import ComparisonSection from "@/components/landing/ComparisonSection";
import Pricing from "@/components/landing/Pricing";
// import Testimonials from "@/components/landing/Testimonials";
import Faq from "@/components/landing/Faq";
import Newsletter from "@/components/landing/Newsletter";
import Footer from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Ticker />
        <Platforms />
        <Features />
        <ComparisonSection />
        <Pricing />
        {/* <Testimonials /> */}
        <Faq />
        <Newsletter />
        <Footer />
      </main>
    </>
  );
}