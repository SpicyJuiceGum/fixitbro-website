export enum JobStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED',
}

export interface Job {
  id: string;
  title: string;
  description: string;
  status: JobStatus;
  clientId: string;
  workerId: string;
  createdAt: Date;
  updatedAt: Date;
  scheduledDate?: Date;
  address?: string;
  clientPhone?: string;
  clientEmail?: string;
  clientName?: string;
}
