import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ReviewsSection } from "@/components/sections/ReviewsSection";

const Reviews = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-grow">
        <ReviewsSection />
      </main>
      <Footer />
    </div>
  );
};

export default Reviews; 