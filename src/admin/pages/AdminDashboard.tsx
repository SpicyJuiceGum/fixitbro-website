import React, { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { db } from '@/server/firebase';
import { collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { doc, updateDoc } from "firebase/firestore";
import LoadingPage from '@/components/ui/LoadingPage';
import { WorkerStatus } from '@/types/worker';

interface DashboardStats {
  totalUsers: number;
  totalWorkers: number;
  activeUsersToday: number;
  activeWorkersToday: number;
  totalBookings: number;
  pendingRequests: number;
}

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

export const AdminDashboard: React.FC = () => {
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
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);

  useEffect(() => {
    fetchDashboardData();

    // Define the custom event type
    type DashboardRefreshEvent = CustomEvent<{ message?: string }>;
    
    // Listen for dashboard refresh events
    const handleRefresh = (event: Event) => {
      const customEvent = event as unknown as DashboardRefreshEvent;
      console.log('Dashboard refresh event received:', customEvent.detail);
      fetchDashboardData();
    };
    
    // Use type assertion to handle custom event
    window.addEventListener('dashboardRefresh', handleRefresh as EventListener);
    return () => {
      window.removeEventListener('dashboardRefresh', handleRefresh as EventListener);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
      const totalWorkers = workersSnapshot.size;

      // Get pending and under review workers with their documents
      console.log('Total workers found:', workersSnapshot.docs.length);
      const pendingWorkersList = workersSnapshot.docs
        .filter(doc => {
          const worker = doc.data();
          console.log('Checking worker:', worker.id, 'Status:', worker.status);
          const isPendingOrUnderReview = 
            worker.status === WorkerStatus.PENDING_VERIFICATION || 
            worker.status === WorkerStatus.UNDER_REVIEW;
          if (isPendingOrUnderReview) {
            console.log('Found worker requiring review:', worker);
          }
          return isPendingOrUnderReview;
        })
        .map(doc => {
          const worker = doc.data();
          return {
            id: doc.id, // Use Firestore document ID
            firstName: worker.first_name || worker.firstName || '',
            lastName: worker.last_name || worker.lastName || '',
            email: worker.email || '',
            jobTitle: worker.job_title || worker.jobTitle || '',
            documents: worker.documents || [],
            createdAt: worker.created_at || worker.createdAt || new Date().toISOString(),
            phoneNumber: worker.phone_number || worker.phoneNumber || ''
          };
        });

      // Calculate statistics
      const pendingWorkersCount = pendingWorkersList.length;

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
        pendingRequests: pendingWorkersCount
      });

      setPendingWorkers(pendingWorkersList);

    } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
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
      await updateDoc(doc(db, 'workers', workerId), { 
        status: WorkerStatus.VERIFIED,
        verified_at: new Date().toISOString()
      });
      toast({
        title: "Success",
        description: "Worker verified successfully",
      });
      // Refresh dashboard data
      fetchDashboardData();
    } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      toast({
        title: "Error",
        description: error.message || "Failed to verify worker",
        variant: "destructive",
      });
    }
  };

  const handleRejectWorker = async (workerId: string) => {
    try {
      // Update worker status in Firestore
      await updateDoc(doc(db, 'workers', workerId), { 
        status: 'rejected',
        rejected_at: new Date().toISOString()
      });
      toast({
        title: "Success",
        description: "Worker application rejected successfully",
      });
      // Refresh dashboard data
      fetchDashboardData();
    } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      toast({
        title: "Error",
        description: error.message || "Failed to reject worker",
        variant: "destructive",
      });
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
                  pendingWorkers.map((worker: PendingWorker) => (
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
                        <div className="flex flex-col gap-1">
                          {worker.documents && worker.documents.length > 0 ? (
                            worker.documents.map((doc, index) => (
                              <a
                                key={index}
                                href={doc.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline font-medium text-sm"
                              >
                                [{doc.type}]
                              </a>
                            ))
                          ) : (
                            <span className="text-gray-500">No documents</span>
                          )}
                        </div>
                      </td>
                      <td className="px-2 py-2 align-middle flex items-center gap-2">
                        <button
                          onClick={() => handleVerifyWorker(worker.id)}
                          className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectWorker(worker.id)}
                          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
      <Footer />
    </div>
  );
}; 