
import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { Testimonial } from "@/components/sections/Testimonial";
import { Contact } from "@/components/sections/Contact";

const Index = () => {
  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;700;900&display=swap"
        rel="stylesheet"
      />

      <div className="min-h-screen flex flex-col">
        <Header />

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
