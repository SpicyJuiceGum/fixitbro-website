export enum WorkerStatus {
  PENDING_VERIFICATION = "pending_verification",
  UNDER_REVIEW = "under_review",
  VERIFIED = "verified",
  REJECTED = "rejected"
}

export interface WorkerDocument {
  type: 'nbi' | 'validId' | 'certification';
  url: string;
  fileName: string;
  uploadedAt: Date;
}

export interface Worker {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  profilePicture?: string;
  documents: WorkerDocument[];
  status: WorkerStatus;
  createdAt: Date;
  updatedAt: Date;
  jobTitle?: string;
  age?: number;
  dateOfBirth?: string;
  yearsOfExperience?: number;
  rating?: number;
  availability?: {
    days: string[]; // e.g., ['monday', 'tuesday']
    timeSlots: {
      start: string; // e.g., '09:00'
      end: string;   // e.g., '17:00'
    }[];
    unavailableDates?: string[]; // ISO date strings
  };
}

export interface WorkerRegistrationData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
} 