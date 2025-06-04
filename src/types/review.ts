import { Timestamp } from 'firebase/firestore';

export interface Review {
  id?: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  rating: number;
  title: string;
  content: string;
  createdAt: Date | Timestamp;
  updatedAt: Date | Timestamp;
}

export interface ReviewFormData {
  rating: number;
  title: string;
  content: string;
}
