import { Review } from '@/types/review';
import { Star } from 'lucide-react';
import { format } from 'date-fns';

interface ReviewListProps {
  reviews: Review[];
  loading: boolean;
}

export const ReviewList = ({ reviews, loading }: ReviewListProps) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No reviews yet. Be the first to leave a review!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {reviews.map((review) => {
        const reviewDate = review.createdAt instanceof Date 
          ? review.createdAt 
          : review.createdAt?.toDate?.() || new Date();
          
        return (
          <div key={review.id} className="flex flex-col md:flex-row items-start gap-4 p-4 bg-white rounded-lg shadow">
            <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
              {review.userPhoto ? (
                <img 
                  src={review.userPhoto} 
                  alt={review.userName} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-yellow-100 text-yellow-600 font-semibold">
                  {review.userName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1">
                <h4 className="font-bold text-gray-900">{review.title}</h4>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= review.rating
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-gray-700 mb-2">{review.content}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-900">{review.userName}</span>
                <span className="text-sm text-gray-500">
                  {format(reviewDate, 'MMM d, yyyy')}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
