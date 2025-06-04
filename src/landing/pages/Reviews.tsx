import { useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import { ReviewList } from '@/components/reviews/ReviewList';
import { useReviews } from '@/hooks/useReviews';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';

const Reviews = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { reviews, loading, addReview } = useReviews();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReview = useCallback(async (formData: { rating: number; title: string; content: string }) => {
    console.log('handleSubmitReview called with:', formData);
    
    if (!user) {
      console.log('No user found, showing auth required message');
      toast({
        title: 'Authentication Required',
        description: 'Please sign in to leave a review',
        variant: 'destructive',
      });
      return;
    }

    try {
      console.log('Submitting review for user:', user.uid);
      setIsSubmitting(true);
      
      await addReview(
        formData,
        user.uid,
        user.displayName || 'Anonymous User',
        user.photoURL || undefined
      );
      
      console.log('Review submitted successfully');
      toast({
        title: 'Review Submitted',
        description: 'Thank you for your feedback!',
      });
      
      // Scroll to the top of the reviews list
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      
    } catch (err) {
      const error = err as Error;
      console.error('Error in handleSubmitReview:', {
        error: error.message,
        stack: error.stack,
        formData,
        user: user ? { uid: user.uid, email: user.email } : 'No user'
      });
      
      toast({
        title: 'Error',
        description: 'Failed to submit review. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [user, addReview, toast]);

  // Calculate average rating
  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  // Count reviews by rating
  const ratingCounts = [0, 0, 0, 0, 0]; // 1-5 stars
  reviews.forEach(review => {
    if (review.rating >= 1 && review.rating <= 5) {
      ratingCounts[review.rating - 1]++;
    }
  });

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Customer Reviews</h1>
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    className={`h-8 w-8 ${star <= Math.round(averageRating) ? 'text-yellow-400' : 'text-gray-300'}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-xl font-medium text-gray-900">
                {averageRating.toFixed(1)} out of 5
              </span>
              <span className="text-gray-500">
                • {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </span>
            </div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Read what our customers are saying about their experience with FixItBro
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Reviews List */}
            <div className="md:col-span-2 space-y-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-900">
                  {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
                </h2>
                {user ? (
                  <Button
                    onClick={() => {
                      document.getElementById('write-review')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    variant="outline"
                  >
                    Write a Review
                  </Button>
                ) : null}
              </div>

              <ReviewList reviews={reviews} loading={loading} />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Rating Breakdown */}
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">Rating Breakdown</h3>
                <div className="space-y-3">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    const count = ratingCounts[rating - 1] || 0;
                    const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                    
                    return (
                      <div key={rating} className="flex items-center">
                        <span className="w-12 text-sm font-medium text-gray-900">
                          {rating} star
                        </span>
                        <div className="flex-1 mx-2 h-2 bg-gray-200 rounded-full">
                          <div
                            className="h-full bg-yellow-400 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-sm text-gray-600">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Write Review Form */}
              <div id="write-review" className="sticky top-6">
                {user ? (
                  <ReviewForm 
                    onSubmit={handleSubmitReview} 
                    isSubmitting={isSubmitting} 
                  />
                ) : (
                  <div className="bg-white p-6 rounded-lg shadow text-center">
                    <h3 className="text-lg font-semibold mb-2">Sign in to leave a review</h3>
                    <p className="text-gray-600 mb-4">Share your experience to help others</p>
                    <Button asChild>
                      <a href="/login" className="w-full">
                        Sign In
                      </a>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Reviews;