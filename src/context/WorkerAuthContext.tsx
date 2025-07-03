import React, { createContext, useContext, useState, useEffect } from 'react';
import { Worker, WorkerStatus, WorkerRegistrationData, WorkerDocument } from '@/types/worker';
import { auth, db, storage } from '@/server/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface WorkerAuthContextType {
  worker: Worker | null;
  loading: boolean;
  error: string | null;
  register: (data: WorkerRegistrationData) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  uploadDocument: (file: File, type: 'nbi' | 'validId' | 'certification') => Promise<void>;
  uploadProfilePicture: (file: File) => Promise<void>;
}

export const WorkerAuthContext = createContext<WorkerAuthContextType | undefined>(undefined); // eslint-disable-line

export const WorkerAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [worker, setWorker] = useState<Worker | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('WorkerAuthProvider: Initializing...');
    if (!auth) {
      console.error('WorkerAuthProvider: Firebase auth is not initialized!');
      return;
    }

    let heartbeatInterval: NodeJS.Timeout;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('WorkerAuthProvider: Auth state changed:', user?.email);
      if (user) {
        try {
          const workerDocRef = doc(db, 'workers', user.uid);
          const workerDoc = await getDoc(workerDocRef);
          if (workerDoc.exists()) {
            console.log('WorkerAuthProvider: Worker document found');
            setWorker({ id: workerDoc.id, ...workerDoc.data() } as Worker);
            
            // Start heartbeat if worker is logged in
            heartbeatInterval = setInterval(async () => {
              try {
                await updateDoc(workerDocRef, {
                  lastActive: new Date()
                });
                console.log('WorkerAuthProvider: Heartbeat sent');
              } catch (error) {
                console.error('WorkerAuthProvider: Failed to send heartbeat:', error);
              }
            }, 5 * 60 * 1000); // Every 5 minutes
          } else {
            // Try to get user profile from main users collection
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
              const userProfile = userDoc.data();
              if (userProfile.role === 'worker') {
                // Create worker document automatically
                const newWorker: Omit<Worker, 'id'> = {
                  email: userProfile.email,
                  firstName: userProfile.firstName,
                  lastName: userProfile.lastName,
                  phoneNumber: userProfile.phoneNumber || '',
                  address: userProfile.address || '',
                  documents: [],
                  status: WorkerStatus.PENDING_VERIFICATION,
                  createdAt: new Date(),
                  updatedAt: new Date(),
                };
                await setDoc(workerDocRef, newWorker);
                setWorker({ id: user.uid, ...newWorker });
                console.log('WorkerAuthProvider: Worker document created automatically');
              } else {
                setWorker(null);
              }
            } else {
              setWorker(null);
            }
          }
        } catch (err) {
          console.error('WorkerAuthProvider: Error fetching worker document:', err);
          setWorker(null);
        }
      } else {
        console.log('WorkerAuthProvider: No user, clearing worker state');
        setWorker(null);
      }
      setLoading(false);
    });

    return () => {
      console.log('WorkerAuthProvider: Cleaning up...');
      unsubscribe();
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
      }
    };
  }, [auth]);

  const register = async (data: WorkerRegistrationData) => {
    try {
      setError(null);
      const { user } = await createUserWithEmailAndPassword(auth, data.email, data.password);
      
      const workerData: Omit<Worker, 'id'> = {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
        address: data.address,
        documents: [],
        status: WorkerStatus.PENDING_VERIFICATION,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await setDoc(doc(db, 'workers', user.uid), workerData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during registration');
      throw err;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setError(null);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during login');
      throw err;
    }
  };

  const signOut = async () => {
    try {
      console.log('Context: Starting sign out process...');
      if (!auth) {
        throw new Error('Firebase auth is not initialized');
      }
      await firebaseSignOut(auth);
      console.log('Context: Firebase sign out successful');
      setWorker(null);
      console.log('Context: Worker state cleared');
    } catch (err) {
      console.error('Context: Sign out error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred during sign out');
      throw err;
    }
  };

  const uploadDocument = async (file: File, type: 'nbi' | 'validId' | 'certification') => {
    if (!worker) throw new Error('No worker logged in');

    try {
      const storageRef = ref(storage, `workers/${worker.id}/documents/${type}/${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);

      const document: WorkerDocument = {
        type,
        url,
        fileName: file.name,
        uploadedAt: new Date()
      };

      // Use arrayUnion to safely add the document to the array
      const workerRef = doc(db, 'workers', worker.id);
      await updateDoc(workerRef, {
        documents: arrayUnion(document),
        status: WorkerStatus.UNDER_REVIEW,
        updatedAt: new Date()
      });

      // Update local state to reflect the change
      setWorker(prev => prev ? {
        ...prev,
        documents: [...(prev.documents || []), document],
        status: WorkerStatus.UNDER_REVIEW,
        updatedAt: new Date()
      } : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during document upload');
      throw err;
    }
  };

  const uploadProfilePicture = async (file: File) => {
    if (!worker) throw new Error('No worker logged in');

    try {
      const storageRef = ref(storage, `workers/${worker.id}/profile/${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);

      await updateDoc(doc(db, 'workers', worker.id), {
        profilePicture: url,
        updatedAt: new Date()
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during profile picture upload');
      throw err;
    }
  };

  return (
    <WorkerAuthContext.Provider value={{
      worker,
      loading,
      error,
      register,
      login,
      signOut,
      uploadDocument,
      uploadProfilePicture
    }}>
      {children}
    </WorkerAuthContext.Provider>
  );
};

export const useWorkerAuth = () => { // eslint-disable-line
  const context = useContext(WorkerAuthContext);
  if (context === undefined) {
    throw new Error('useWorkerAuth must be used within a WorkerAuthProvider');
  }
  return context;
}; 