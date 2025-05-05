import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import { Hero } from "@/landing/sections/Hero";
import { Services } from "@/landing/sections/Services";
import { Testimonial } from "@/landing/sections/Testimonial";
import { Contact } from "@/landing/sections/Contact";

const Index = () => {
  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;700;900&display=swap"
        rel="stylesheet"
      />

      <div className="min-h-screen flex flex-col">
        <Navbar />

        <main className="flex-grow">
          <Hero />
          <Services />
          <Testimonial />
          <Contact />
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Index;
