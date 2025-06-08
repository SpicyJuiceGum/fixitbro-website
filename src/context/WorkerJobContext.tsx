import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from '@/server/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { useWorkerAuth } from './WorkerAuthContext';
import { Job, JobStatus } from '@/types/job';

interface WorkerJobContextType {
  jobs: Job[];
  loading: boolean;
  updateJobStatus: (jobId: string, status: JobStatus) => Promise<void>;
}

const WorkerJobContext = createContext<WorkerJobContextType | undefined>(undefined);

export const WorkerJobProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { worker } = useWorkerAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!worker?.id) return;

    const jobsQuery = query(
      collection(db, 'serviceRequests'),
      where('workerId', '==', worker.id)
    );

    const unsubscribe = onSnapshot(jobsQuery, (snapshot) => {
      const jobsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Job[];
      
      // Sort by creation date (newest first)
      jobsData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      setJobs(jobsData);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching jobs:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [worker?.id]);

  const updateJobStatus = async (jobId: string, status: JobStatus) => {
    try {
      const jobRef = doc(db, 'serviceRequests', jobId);
      // Convert status to lowercase and replace underscores with hyphens to match client dashboard expectations
      const normalizedStatus = status.toLowerCase().replace('_', '-') as JobStatus;
      
      await updateDoc(jobRef, {
        status: normalizedStatus,
        updatedAt: new Date().toISOString()
      });
      
      console.log(`Job ${jobId} status updated to '${normalizedStatus}'`);
    } catch (error) {
      console.error('Error updating job status:', error);
      throw error;
    }
  };

  return (
    <WorkerJobContext.Provider value={{ jobs, loading, updateJobStatus }}>
      {children}
    </WorkerJobContext.Provider>
  );
};

export const useWorkerJobs = () => {
  const context = useContext(WorkerJobContext);
  if (context === undefined) {
    throw new Error('useWorkerJobs must be used within a WorkerJobProvider');
  }
  return context;
};
