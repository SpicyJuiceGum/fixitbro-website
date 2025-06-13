import React, { useState, useEffect } from 'react';
import { Transaction } from '@/types';
import { useToast } from '@/components/ui/use-toast';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { collection, query, where, getDocs, getDoc, Timestamp, doc, updateDoc, addDoc } from 'firebase/firestore';
import { db } from '@/server/firebase';
import LoadingPage from '@/components/ui/LoadingPage';
import { LayoutDashboard, Clock, CheckCircle, XCircle, RefreshCw, Users, Wrench, CalendarDays, DollarSign } from 'lucide-react';
import { WorkerStatus } from '@/types/worker';

interface DashboardStats {
  totalUsers: number;
  totalWorkers: number;
  activeUsersToday: number;
  activeWorkersToday: number;
  totalBookings: number;
  pendingRequests: number;
  totalRevenue: number;
  monthlyRevenue: number;
  successfulPayments: number;
  failedPayments: number;
  refundedPayments: number;
}

// Transaction interface is now imported from types file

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
    pendingRequests: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    successfulPayments: 0,
    failedPayments: 0,
    refundedPayments: 0
  });
  const [pendingWorkers, setPendingWorkers] = useState<PendingWorker[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);
  const [activeSection, setActiveSection] = useState<'dashboard' | 'workers' | 'reports'>('dashboard');
  const [activeTab, setActiveTab] = useState<'workers' | 'clients'>('workers');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Default to last 30 days
    end: new Date()
  });

  const [allUsers, setAllUsers] = useState<Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'worker' | 'client';
    status: 'active' | 'inactive' | 'pending';
    lastActive?: Date;
    phoneNumber?: string;
  }>>([]);
  // Filter users based on role
  const workers = allUsers.filter(user => user.role === 'worker');
  const clients = allUsers.filter(user => user.role === 'client');

  // Fetch all users with their contact information
  useEffect(() => {
    const fetchAllUsers = async () => {
      try {
        console.log('Fetching users...');
        // First, get all users from the users collection
        const usersQuery = query(collection(db, 'users'));
        const usersSnapshot = await getDocs(usersQuery);
        console.log('Total users found:', usersSnapshot.size);
        
        // Fetch additional profile data for each user based on their role
        const usersData = await Promise.all(usersSnapshot.docs.map(async (userDoc) => {
          const userData = userDoc.data();
          console.log(`Processing user ${userDoc.id}:`, { email: userData.email, role: userData.role });
          
          let phoneNumber = userData.phoneNumber || '';
          console.log('Initial phone number from user doc:', phoneNumber);
          
          // If no phone number in user data, try to fetch from role-specific collection
          if (!phoneNumber) {
            const profilePath = `${userData.role}s/${userDoc.id}`;
            console.log(`Fetching profile from: ${profilePath}`);
            try {
              const profileRef = doc(db, `${userData.role}s`, userDoc.id);
              const profileDoc = await getDoc(profileRef);
              console.log('Profile doc exists:', profileDoc.exists());
              
              if (profileDoc.exists()) {
                const profileData = profileDoc.data() as { phoneNumber?: string; contactNumber?: string };
                console.log('Profile data:', profileData);
                phoneNumber = profileData.phoneNumber || profileData.contactNumber || '';
                console.log('Found phone number in profile:', phoneNumber);
              }
            } catch (error) {
              console.error(`Error fetching ${userData.role} profile for user ${userDoc.id}:`, error);
            }
          }
          
          const userWithPhone = {
            id: userDoc.id,
            firstName: userData.firstName || '',
            lastName: userData.lastName || '',
            email: userData.email || '',
            role: userData.role || 'client',
            status: userData.status || 'active',
            phoneNumber,
            lastActive: userData.lastActive?.toDate()
          };
          
          console.log('Final user data:', userWithPhone);
          return userWithPhone;
        }));
        
        console.log('All users with phone numbers:', usersData);
        setAllUsers(usersData);
      } catch (error) {
        console.error('Error fetching users:', error);
        toast({
          title: 'Error',
          description: 'Failed to fetch users',
          variant: 'destructive',
        });
      }
    };

    fetchAllUsers();
  }, []);

  // Fetch workers data
  const fetchWorkersData = async () => {
    try {
      const workersSnapshot = await getDocs(collection(db, 'workers'));
      const totalWorkers = workersSnapshot.size;
      
      // Get pending and under review workers
      const pendingWorkersList = workersSnapshot.docs
        .filter(doc => {
          const worker = doc.data();
          return worker.status === WorkerStatus.PENDING_VERIFICATION || 
                 worker.status === WorkerStatus.UNDER_REVIEW;
        })
        .map(doc => {
          const worker = doc.data();
          return {
            id: doc.id,
            firstName: worker.first_name || worker.firstName || '',
            lastName: worker.last_name || worker.lastName || '',
            email: worker.email || '',
            jobTitle: worker.job_title || worker.jobTitle || '',
            documents: worker.documents || [],
            createdAt: worker.created_at || worker.createdAt || new Date().toISOString(),
            phoneNumber: worker.phone_number || worker.phoneNumber || ''
          };
        });

      // Update stats
      setStats(prev => ({
        ...prev,
        totalWorkers,
        pendingRequests: pendingWorkersList.length
      }));
      setPendingWorkers(pendingWorkersList);
    } catch (error) {
      console.error('Error fetching workers data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch workers data",
        variant: "destructive",
      });
    }
  };

  // Function to initialize bookings collection with sample data
  const initializeBookingsCollection = async () => {
    try {
      // Check if bookings collection exists by trying to read from it
      const bookingsRef = collection(db, 'bookings');
      const snapshot = await getDocs(bookingsRef);
      
      // If no bookings exist, create a sample one
      if (snapshot.empty) {
        console.log('Initializing bookings collection with sample data...');
        const sampleBooking = {
          userId: 'sample-user-id',
          workerId: 'sample-worker-id',
          serviceType: 'Plumbing',
          status: 'completed',
          amount: 1500.00,
          address: '123 Sample St, Sample City',
          scheduledDate: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        // Add the sample booking
        await addDoc(bookingsRef, sampleBooking);
        console.log('Sample booking created successfully');
      }
    } catch (error) {
      console.error('Error initializing bookings collection:', error);
    }
  };

  // Initial data fetch
  useEffect(() => {
    const loadData = async () => {
      await Promise.all([
        initializeBookingsCollection(),
        fetchDashboardData(),
        fetchWorkersData()
      ]);
    };
    
    loadData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Get today's date at midnight
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayTimestamp = Timestamp.fromDate(today);

      // Fetch all non-admin users from Firebase
      const usersQuery = query(
        collection(db, 'users'),
        where('role', '!=', 'admin')
      );
      const usersSnapshot = await getDocs(usersQuery);
      const totalUsers = usersSnapshot.size;

      // Fetch active users and filter client-side to avoid composite index
      const activeUsersQuery = query(
        collection(db, 'users'),
        where('lastActive', '>=', todayTimestamp)
      );
      const activeUsersSnapshot = await getDocs(activeUsersQuery);
      // Filter out admin users client-side
      const activeUsersToday = activeUsersSnapshot.docs
        .filter(doc => doc.data().role !== 'admin')
        .length;

      // Fetch transactions for the selected date range
      const transactionsQuery = query(
        collection(db, 'payments'),
        where('createdAt', '>=', Timestamp.fromDate(dateRange.start || new Date(0))),
        where('createdAt', '<=', Timestamp.fromDate(dateRange.end || new Date()))
      );
      const transactionsSnapshot = await getDocs(transactionsQuery);
      const transactionsList = transactionsSnapshot.docs.map(doc => ({
        id: doc.id,
        amount: doc.data().amount,
        status: doc.data().status === 'paid' ? 'success' : doc.data().status,
        type: 'booking',
        date: doc.data().createdAt,
        description: doc.data().serviceType,
        userId: doc.data().userId,
        userName: '', // We'll fetch this later if needed
        platformFee: doc.data().platformFee
      })) as Transaction[];
      
      // Fetch total service requests (bookings)
      let totalBookings = 0;
      try {
        const serviceRequestsSnapshot = await getDocs(collection(db, 'serviceRequests'));
        totalBookings = serviceRequestsSnapshot.size;
        console.log('Total service requests (bookings) fetched:', totalBookings);
      } catch (error) {
        console.error('Error fetching service requests (bookings):', error);
        toast({
          title: "Warning",
          description: "Could not load service requests count",
          variant: "destructive",
        });
      }

      // Fetch active workers today
      const activeWorkersQuery = query(
        collection(db, 'workers'),
        where('lastActive', '>=', todayTimestamp)
      );
      const activeWorkersSnapshot = await getDocs(activeWorkersQuery);
      const activeWorkersToday = activeWorkersSnapshot.size;

      // Calculate total revenue and monthly revenue from successful transactions
      const totalRevenue = transactionsList
        .filter(t => t.status === 'success')
        .reduce((sum, t) => sum + t.amount, 0);
      const monthlyRevenue = transactionsList
        .filter(t => t.status === 'success' && new Date(t.date) >= new Date(new Date().setMonth(new Date().getMonth() - 1)))
        .reduce((sum, t) => sum + t.amount, 0);

      setTransactions(transactionsList);
      setStats(prev => ({
        ...prev,
        totalUsers,
        activeUsersToday,
        totalBookings,
        pendingRequests: prev.pendingRequests, // Will be updated by fetchWorkersData
        totalWorkers: prev.totalWorkers,       // Will be updated by fetchWorkersData
        activeWorkersToday,
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        monthlyRevenue: parseFloat(monthlyRevenue.toFixed(2)),
      }));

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
      <div className="flex-grow flex overflow-hidden">
        {/* Sidebar */}
        <div className="fixed md:relative z-30 w-64 bg-white shadow-xl h-[calc(100vh-4rem)] md:h-auto flex-shrink-0">
          <div className="p-4">
            <h2 className="text-xl font-bold text-gray-800 mb-6 px-4">Admin Panel</h2>
            <nav className="space-y-1">
              <button
                onClick={() => setActiveSection('dashboard')}
                className={`w-full flex items-center p-3 rounded-lg transition-colors ${
                  activeSection === 'dashboard' ? 'bg-yellow-100 text-yellow-700' : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span className="ml-3">Dashboard</span>
              </button>

              <button
                onClick={() => setActiveSection('workers')}
                className={`w-full flex items-center p-3 rounded-lg transition-colors ${
                  activeSection === 'workers' ? 'bg-yellow-100 text-yellow-700' : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <Users className="w-5 h-5" />
                <span className="ml-3">Workers</span>
                {stats.pendingRequests > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {stats.pendingRequests}
                  </span>
                )}
              </button>



            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 sm:p-6 sm:pr-40 sm:pl-1 ml-0 md:ml-60 overflow-y-auto h-[calc(100vh-4rem)] w-full max-w-[calc(100vw-15rem)]">
          {activeSection === 'dashboard' && (
            <>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">Admin Dashboard</h1>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Total Users Card */}
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-gray-500">Total Users</p>
                      <p className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Total Workers Card */}
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                      <Wrench className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-gray-500">Total Workers</p>
                      <p className="text-2xl font-bold">{workers.length.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Total Clients Card */}
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-indigo-100 text-indigo-600 mr-4">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-gray-500">Total Clients</p>
                      <p className="text-2xl font-bold">{clients.length.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Pending Requests Card */}
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-yellow-100 text-yellow-600 mr-4">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-gray-500">Pending Requests</p>
                      <p className="text-2xl font-bold">{pendingWorkers.length}</p>
                    </div>
                  </div>
                </div>

                {/* Total Bookings Card */}
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                      <CalendarDays className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-gray-500">Total Bookings</p>
                      <p className="text-2xl font-bold">{stats.totalBookings.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Total Revenue Card */}
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-gray-500">Total Revenue</p>
                      <p className="text-2xl font-bold">₱{stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Users List Card */}
              <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
                <h2 className="text-xl font-semibold mb-4">Users Management</h2>
                
                {/* Tabs */}
                <div className="border-b border-gray-200 mb-4">
                  <nav className="-mb-px flex space-x-8">
                    <button
                      onClick={() => setActiveTab('workers')}
                      className={`py-4 px-1 border-b-2 font-medium text-sm ${
                        activeTab === 'workers'
                          ? 'border-yellow-500 text-yellow-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      Workers ({workers.length})
                    </button>
                    <button
                      onClick={() => setActiveTab('clients')}
                      className={`py-4 px-1 border-b-2 font-medium text-sm ${
                        activeTab === 'clients'
                          ? 'border-yellow-500 text-yellow-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      Clients ({clients.length})
                    </button>
                  </nav>
                </div>

                {/* Users Table - Personal Information Only */}
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Number</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {(activeTab === 'workers' ? workers : clients).map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium">
                                {user.firstName?.[0]}{user.lastName?.[0] || ''}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.firstName} {user.lastName}
                                </div>
                                <div className="text-xs text-gray-500">
                                  <div>ID: {user.id.substring(0, 8)}...</div>
                                  {user.phoneNumber && (
                                    <div className="mt-1">{user.phoneNumber}</div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{user.email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {user.phoneNumber || '-'}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white p-4 sm:p-12 rounded-2xl shadow-lg mb-6 sm:mb-8">
                <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
                <div className="space-y-4">
                  {pendingWorkers.slice(0, 5).map((worker) => (
                    <div key={worker.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                          {worker.firstName[0]}{worker.lastName?.[0] || ''}
                        </div>
                        <div>
                          <p className="font-medium">{worker.firstName} {worker.lastName}</p>
                          <p className="text-sm text-gray-500">Applied as {worker.jobTitle}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleVerifyWorker(worker.id)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-full"
                          title="Approve"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleRejectWorker(worker.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-full"
                          title="Reject"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="bg-white p-4 sm:p-12 rounded-2xl shadow-lg mb-6 sm:mb-8">
                <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {transactions.slice(0, 10).map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-gray-900">{new Date(transaction.date).toLocaleDateString()}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-gray-900">{transaction.description}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium">
                              ₱{transaction.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              transaction.status === 'success' ? 'bg-green-100 text-green-800' :
                              transaction.status === 'failed' ? 'bg-red-100 text-red-800' :
                              transaction.status === 'refunded' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {transaction.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-gray-500">{transaction.type}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeSection === 'workers' && (
            <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Worker Applications</h2>
                <button
                  onClick={fetchDashboardData}
                  className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-white rounded-lg font-medium flex items-center"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <input
                          type="checkbox"
                          checked={selectedWorkerIds.length === pendingWorkers.length && pendingWorkers.length > 0}
                          onChange={handleSelectAll}
                          className="h-4 w-4 text-yellow-500 focus:ring-yellow-400 border-gray-300 rounded"
                        />
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Documents</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pendingWorkers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                          No pending worker requests
                        </td>
                      </tr>
                    ) : (
                      pendingWorkers.map((worker) => (
                        <tr key={worker.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <input
                              type="checkbox"
                              checked={selectedWorkerIds.includes(worker.id)}
                              onChange={() => handleSelectWorker(worker.id)}
                              className="h-4 w-4 text-yellow-500 focus:ring-yellow-400 border-gray-300 rounded"
                            />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                                {worker.firstName[0]}{worker.lastName?.[0] || ''}
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{worker.firstName} {worker.lastName}</div>
                                <div className="text-sm text-gray-500">{worker.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {worker.jobTitle}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {worker.createdAt ? new Date(worker.createdAt).toLocaleDateString() : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {worker.phoneNumber || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <div className="flex flex-wrap gap-2">
                              {worker.documents?.length > 0 ? (
                                worker.documents.map((doc, index) => (
                                  <a
                                    key={index}
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded hover:bg-blue-100"
                                  >
                                    {doc.type}
                                  </a>
                                ))
                              ) : (
                                <span className="text-gray-400">No documents</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex justify-end space-x-2">
                              <button
                                onClick={() => handleVerifyWorker(worker.id)}
                                className="text-green-600 hover:text-green-900"
                                title="Approve"
                              >
                                <CheckCircle className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleRejectWorker(worker.id)}
                                className="text-red-600 hover:text-red-900"
                                title="Reject"
                              >
                                <XCircle className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === 'reports' && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-6">Reports</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold mb-4">User Statistics</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Users:</span>
                      <span className="font-medium">{stats.totalUsers}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Active Today:</span>
                      <span className="font-medium">{stats.activeUsersToday}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold mb-4">Worker Statistics</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Workers:</span>
                      <span className="font-medium">{stats.totalWorkers}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Active Today:</span>
                      <span className="font-medium">{stats.activeWorkersToday}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}


        </div>
      </div>
      <Footer />
    </div>
  );
};