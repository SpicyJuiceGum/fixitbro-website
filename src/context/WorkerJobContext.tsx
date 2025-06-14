import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from '@/server/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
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
      
      // First get the current job data to check for paymentId
      const jobDoc = await getDoc(jobRef);
      const jobData = jobDoc.data();
      
      // Update the job status
      await updateDoc(jobRef, {
        status, // Save as JobStatus enum value
        updatedAt: new Date().toISOString()
      });
      
      console.log(`Job ${jobId} status updated to '${status}'`);
      
      // If job is being rejected and has a paymentId, update the payment status
      if (status === JobStatus.REJECTED && jobData?.paymentId) {
        try {
          const paymentRef = doc(db, 'payments', jobData.paymentId);
          await updateDoc(paymentRef, {
            status: 'refunded',
            updatedAt: new Date().toISOString()
          });
          console.log(`Payment ${jobData.paymentId} status updated to 'refunded'`);
        } catch (paymentError) {
          console.error('Error updating payment status:', paymentError);
          // Don't fail the entire operation if payment update fails
        }
      }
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
