import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from '@/server/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { useWorkerAuth } from './WorkerAuthContext';
import { JobStatus } from '@/types/job';

interface JobUpdate {
  id: string;
  status: JobStatus;
  updatedAt: Date;
  message?: string;
}

interface JobUpdateContextType {
  jobUpdates: JobUpdate[];
  loading: boolean;
  markUpdateAsRead: (updateId: string) => void;
}

const JobUpdateContext = createContext<JobUpdateContextType | undefined>(undefined);

export const JobUpdateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { worker } = useWorkerAuth();
  const [jobUpdates, setJobUpdates] = useState<JobUpdate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid && !worker?.id) return;

    const userId = user?.uid || worker?.id;
    const userType = user?.uid ? 'clientId' : 'workerId';

    const jobsQuery = query(
      collection(db, 'jobs'),
      where(userType, '==', userId)
    );

    const unsubscribe = onSnapshot(jobsQuery, (snapshot) => {
      const updates = snapshot.docChanges()
        .filter(change => change.type === 'modified')
        .map(change => ({
          id: change.doc.id,
          status: change.doc.data().status,
          updatedAt: change.doc.data().updatedAt?.toDate() || new Date(),
          message: `Job status updated to ${change.doc.data().status}`
        }));

      if (updates.length > 0) {
        setJobUpdates(prev => [...updates, ...prev]);
      }
      setLoading(false);
    }, (error) => {
      console.error('Error fetching job updates:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.uid, worker?.id]);

  const markUpdateAsRead = (updateId: string) => {
    setJobUpdates(prev => prev.filter(update => update.id !== updateId));
  };

  return (
    <JobUpdateContext.Provider value={{ jobUpdates, loading, markUpdateAsRead }}>
      {children}
    </JobUpdateContext.Provider>
  );
};

export const useJobUpdates = () => {
  const context = useContext(JobUpdateContext);
  if (context === undefined) {
    throw new Error('useJobUpdates must be used within a JobUpdateProvider');
  }
  return context;
}; 