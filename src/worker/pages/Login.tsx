import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/server/firebase';
import { useToast } from '@/components/ui/use-toast';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';

export const WorkerLogin: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      // Get user document from Firestore
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      
      if (!userDoc.exists()) {
        throw new Error('User document not found');
      }

      const userData = userDoc.data();

      // Check if user is a worker
      if (userData.role !== 'worker') {
        throw new Error('This account is not registered as a worker');
      }

      // Get worker document
      const workerDoc = await getDoc(doc(db, 'workers', userCredential.user.uid));
      
      if (!workerDoc.exists()) {
        throw new Error('Worker profile not found');
      }

      const workerData = workerDoc.data();

      // Check worker status
      if (workerData.status === 'pending_verification') {
        navigate('/worker/waiting-approval');
      } else if (workerData.status === 'verified') {
        navigate('/worker/dashboard');
      } else {
        throw new Error('Your account is not verified yet');
      }

    } catch (error: any) { // eslint-disable-line
      console.error('Login error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to login",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      <Navbar />
      <main className="flex-grow flex items-center justify-center py-8">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl px-8 py-8"
        >
          <h1 className="text-3xl font-semibold text-center mb-8">Worker Login</h1>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
                minLength={6}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-white font-bold text-lg shadow transition disabled:opacity-60 mt-8"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <p className="text-center mt-4 text-sm text-gray-600">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/worker/signup')}
              className="text-yellow-500 hover:text-yellow-600 font-medium"
            >
              Sign Up
            </button>
          </p>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default WorkerLogin; 