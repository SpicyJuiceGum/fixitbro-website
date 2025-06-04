export enum JobStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED'
}

export interface Job {
  id: string;
  title?: string;
  description?: string;
  serviceType?: string;
  status: JobStatus;
  clientId: string;
  workerId: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  emergencyContact?: string;
  address?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  price?: number;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}
