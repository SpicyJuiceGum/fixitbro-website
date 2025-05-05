import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import { ReviewsSection } from "@/landing/sections/ReviewsSection";

const Reviews = () => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-grow">
        <ReviewsSection />
      </main>
      <Footer />
    </div>
  );
};

export default Reviews; 