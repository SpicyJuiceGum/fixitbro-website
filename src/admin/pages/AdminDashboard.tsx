import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { db } from '@/server/firebase';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, updateDoc } from "firebase/firestore";
import LoadingPage from '@/components/ui/LoadingPage';

interface DashboardStats {
  totalUsers: number;
  totalWorkers: number;
  activeUsersToday: number;
  activeWorkersToday: number;
  totalBookings: number;
  pendingRequests: number;
}

interface PendingWorker {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
  documents: {
    type: string;
    url: string;
  }[];
  createdAt: string;
  phoneNumber?: string;
}

interface AdminSignUpFormData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  invitationCode: string;
}

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalWorkers: 0,
    activeUsersToday: 0,
    activeWorkersToday: 0,
    totalBookings: 0,
    pendingRequests: 0
  });
  const [pendingWorkers, setPendingWorkers] = useState<PendingWorker[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSignUp, setShowSignUp] = useState(false);
  const [signUpFormData, setSignUpFormData] = useState<AdminSignUpFormData>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    invitationCode: ''
  });
  const [signUpLoading, setSignUpLoading] = useState(false);
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Get today's date at midnight
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayTimestamp = Timestamp.fromDate(today);

      // Fetch all users from Firebase
      const usersQuery = query(collection(db, 'users'));
      const usersSnapshot = await getDocs(usersQuery);
      const totalUsers = usersSnapshot.size;

      // Fetch active users today
      const activeUsersQuery = query(
        collection(db, 'users'),
        where('lastActive', '>=', todayTimestamp)
      );
      const activeUsersSnapshot = await getDocs(activeUsersQuery);
      const activeUsersToday = activeUsersSnapshot.size;

      // Fetch workers from Firestore
      const workersQuery = query(collection(db, 'workers'));
      const workersSnapshot = await getDocs(workersQuery);
      const workersData = workersSnapshot.docs.map(doc => doc.data());

      // Calculate worker statistics
      const totalWorkers = workersData.length;
      const pendingWorkers = workersData.filter(w => w.status === 'pending_verification').length;

      // Fetch active workers today
      const activeWorkersQuery = query(
        collection(db, 'workers'),
        where('lastActive', '>=', todayTimestamp)
      );
      const activeWorkersSnapshot = await getDocs(activeWorkersQuery);
      const activeWorkersToday = activeWorkersSnapshot.size;

      // Fetch bookings from Firebase
      const bookingsQuery = query(collection(db, 'bookings'));
      const bookingsSnapshot = await getDocs(bookingsQuery);
      const totalBookings = bookingsSnapshot.size;

      setStats({
        totalUsers,
        totalWorkers,
        activeUsersToday,
        activeWorkersToday,
        totalBookings,
        pendingRequests: pendingWorkers
      });

      // Get pending workers with their documents
      const pendingWorkersList = workersData
        .filter(w => w.status === 'pending_verification')
        .map(worker => ({
          id: worker.id || worker.uid, // Firestore may use 'id' or 'uid'
          firstName: worker.first_name || worker.firstName,
          lastName: worker.last_name || worker.lastName,
          email: worker.email,
          jobTitle: worker.job_title || worker.jobTitle,
          documents: worker.documents || [],
          createdAt: worker.created_at || worker.createdAt,
          phoneNumber: worker.phone_number || worker.phoneNumber
        }));

      setPendingWorkers(pendingWorkersList);

    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyWorker = async (workerId: string) => {
    try {
      // Update worker status in Firestore
      await updateDoc(doc(db, 'workers', workerId), { status: 'active' });

      toast({
        title: "Success",
        description: "Worker verified successfully",
      });

      // Refresh dashboard data
      fetchDashboardData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to verify worker",
        variant: "destructive",
      });
    }
  };

  const handleSignUpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSignUpFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateSignUpForm = (): boolean => {
    if (signUpFormData.password !== signUpFormData.confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return false;
    }

    if (signUpFormData.password.length < 8) {
      toast({
        title: "Error",
        description: "Password must be at least 8 characters long",
        variant: "destructive",
      });
      return false;
    }

    if (signUpFormData.invitationCode !== import.meta.env.VITE_ADMIN_INVITATION_CODE) {
      toast({
        title: "Error",
        description: "Invalid invitation code",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateSignUpForm()) {
      return;
    }

    setSignUpLoading(true);
    
    try {
      // Create admin user in Firebase
      const auth = getAuth();
      let userCredential;
      try {
        userCredential = await createUserWithEmailAndPassword(
          auth,
          signUpFormData.email,
          signUpFormData.password
        );
      } catch (error) {
        throw error;
      }
      const user = userCredential.user;

      // Create admin profile in Firestore
      await setDoc(doc(db, "users", user.uid), {
        id: user.uid,
        email: signUpFormData.email,
        first_name: signUpFormData.firstName,
        last_name: signUpFormData.lastName,
        role: "admin",
        created_at: new Date().toISOString(),
      });

      toast({
        title: "Success",
        description: "Admin account created successfully!",
      });

      setShowSignUp(false);
      setSignUpFormData({
        email: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
        invitationCode: ''
      });

      // Refresh dashboard data
      fetchDashboardData();
    } catch (error: any) {
      let errorMessage = "Failed to create admin account. Please try again.";
      
      if (error.code === "auth/email-already-in-use") {
        errorMessage = "This email is already registered.";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Please enter a valid email address.";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password is too weak. Please use a stronger password.";
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setSignUpLoading(false);
    }
  };

  if (loading) {
    return <LoadingPage />;
  }

  const handleSelectWorker = (workerId: string) => {
    setSelectedWorkerIds((prev) =>
      prev.includes(workerId) ? prev.filter((id) => id !== workerId) : [...prev, workerId]
    );
  };

  const handleSelectAll = () => {
    if (selectedWorkerIds.length === pendingWorkers.length) {
      setSelectedWorkerIds([]);
    } else {
      setSelectedWorkerIds(pendingWorkers.map((w) => w.id));
    }
  };

  const handleApproveSelected = async () => {
    for (const workerId of selectedWorkerIds) {
      await handleVerifyWorker(workerId);
    }
    setSelectedWorkerIds([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      <Navbar />
      <main className="flex-grow flex flex-col items-center justify-start py-12 px-4">
        {/* Statistics Card */}
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center mb-16">
          <h2 className="text-3xl font-semibold text-center mb-8">Website Statistics</h2>
          <div className="grid grid-cols-2 gap-x-12 gap-y-4 w-full mb-8">
            <div className="flex flex-col items-center">
              <span className="text-gray-500">Total Users</span>
              <span className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-gray-500">Workers Registered</span>
              <span className="text-2xl font-bold">{stats.totalWorkers}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-gray-500">Active Users Today</span>
              <span className="text-2xl font-bold">{stats.activeUsersToday}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-gray-500">Active Workers Today</span>
              <span className="text-2xl font-bold">{stats.activeWorkersToday}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-gray-500">Total Bookings</span>
              <span className="text-2xl font-bold">{stats.totalBookings}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-gray-500">Pending Requests</span>
              <span className="text-2xl font-bold">{stats.pendingRequests}</span>
            </div>
          </div>
          <button
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-white font-semibold py-3 rounded-full text-lg shadow transition mb-2"
            onClick={fetchDashboardData}
          >
            Refresh
          </button>
        </div>

        {/* Pending Worker Request Table */}
        <div className="w-full max-w-4xl bg-white rounded-xl shadow-xl p-8">
          <h3 className="text-lg font-bold mb-4">Pending Worker Request</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-2">
              <thead>
                <tr className="text-left text-gray-700">
                  <th className="px-2 py-2">
                    <input
                      type="checkbox"
                      checked={selectedWorkerIds.length === pendingWorkers.length && pendingWorkers.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th className="px-2 py-2">Worker Name</th>
                  <th className="px-2 py-2">Job Position</th>
                  <th className="px-2 py-2">Request Date</th>
                  <th className="px-2 py-2">Phone Number</th>
                  <th className="px-2 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingWorkers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-gray-400 py-8">No pending worker requests</td>
                  </tr>
                ) : (
                  pendingWorkers.map((worker) => (
                    <tr key={worker.id} className="bg-white hover:bg-gray-50 rounded-lg">
                      <td className="px-2 py-2 align-middle">
                        <input
                          type="checkbox"
                          checked={selectedWorkerIds.includes(worker.id)}
                          onChange={() => handleSelectWorker(worker.id)}
                        />
                      </td>
                      <td className="px-2 py-2 align-middle">{worker.firstName} {worker.lastName}</td>
                      <td className="px-2 py-2 align-middle">{worker.jobTitle}</td>
                      <td className="px-2 py-2 align-middle">{worker.createdAt ? new Date(worker.createdAt).toLocaleDateString() : '-'}</td>
                      <td className="px-2 py-2 align-middle">{worker.phoneNumber || '-'}</td>
                      <td className="px-2 py-2 align-middle">
                        <a
                          href={worker.documents && worker.documents[0] ? worker.documents[0].url : '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline font-medium"
                        >
                          [View Credentials]
                        </a>
                        <span className="ml-2 text-gray-400 cursor-pointer">&#8942;</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        {/* Approve Application Button */}
        <div className="w-full max-w-4xl flex justify-end mt-6">
          <button
            className="bg-gray-700 text-white px-8 py-3 rounded-full font-semibold hover:bg-gray-800 transition disabled:opacity-60"
            disabled={selectedWorkerIds.length === 0}
            onClick={handleApproveSelected}
          >
            Approve Application
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}; 