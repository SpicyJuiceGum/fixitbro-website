import { useState, useEffect, useCallback } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { Review, ReviewFormData } from '@/types/review';

export const useReviews = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    console.log('Setting up Firestore listener for reviews...');
    const q = query(
      collection(db, 'reviews'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        console.log('Received reviews update from Firestore');
        const reviewsData = snapshot.docs.map((doc) => {
          const data = doc.data();
          console.log('Review data:', { id: doc.id, ...data });
          return {
            id: doc.id,
            ...data,
            // Ensure dates are properly converted
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
            updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : new Date(),
          };
        }) as Review[];
        console.log('Setting reviews state with:', reviewsData.length, 'reviews');
        setReviews(reviewsData);
        setLoading(false);
      },
      (err) => {
        console.error('Error in Firestore listener:', err);
        setError(err as Error);
        setLoading(false);
      }
    );

    return () => {
      console.log('Cleaning up Firestore listener');
      unsubscribe();
    };
  }, []);

  const addReview = useCallback(async (reviewData: ReviewFormData, userId: string, userName: string, userPhoto?: string) => {
    console.log('Adding new review:', { reviewData, userId, userName, userPhoto });
    try {
      const newReview = {
        ...reviewData,
        userId,
        userName,
        userPhoto: userPhoto || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      
      console.log('Sending to Firestore:', newReview);
      const docRef = await addDoc(collection(db, 'reviews'), newReview);
      console.log('Review added with ID:', docRef.id);
      return true;
    } catch (err) {
      const error = err as Error;
      console.error('Error adding review to Firestore:', {
        error: error.message,
        stack: error.stack,
        reviewData,
        userId,
        userName,
      });
      throw error;
    }
  }, []);

  return { reviews, loading, error, addReview };
};
