import React, { useState, useEffect } from 'react';
import { CalendarDays, Wrench, User, FileText } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { collection, query, where, getDocs, getDoc, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/server/firebase';
import LoadingPage from '@/components/ui/LoadingPage';
import { WorkerStatus } from '@/types/worker';
import { LayoutDashboard, Users, Clock, CheckCircle, XCircle, RefreshCw, CreditCard, DollarSign, TrendingUp, Download, Calendar, Eye, AlertCircle } from 'lucide-react';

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

interface Transaction {
  id: string;
  amount: number;
  status: 'success' | 'failed' | 'refunded' | 'pending';
  type: 'booking' | 'withdrawal' | 'refund' | 'payout';
  date: string;
  description: string;
  userId: string;
  userName: string;
  platformFee: number;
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
  const [activeSection, setActiveSection] = useState<'dashboard' | 'workers' | 'reports' | 'payments'>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dateRange, setDateRange] = useState<{ start: Date | null; end: Date | null }>({ 
    start: new Date(new Date().setDate(1)), // Start of current month
    end: new Date() // Today
  });
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'workers' | 'clients'>('workers');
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

  // Filter transactions based on status
  useEffect(() => {
    if (!statusFilter) {
      setFilteredTransactions(transactions);
    } else {
      setFilteredTransactions(transactions.filter(tx => tx.status === statusFilter));
    }
  }, [transactions, statusFilter]);

  // Export transactions to CSV
  const exportToCSV = () => {
    const headers = ['ID', 'Date', 'User', 'Amount', 'Fee', 'Status', 'Type'];
    const csvContent = [
      headers.join(','),
      ...filteredTransactions.map(tx => [
        tx.id,
        new Date(tx.date).toLocaleString(),
        tx.userName,
        tx.amount,
        tx.platformFee || 0,
        tx.status,
        tx.type
      ].map(field => `"${field}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // View transaction details
  const viewTransactionDetails = (transaction: Transaction) => {
    // TODO: Implement transaction details modal
    console.log('View transaction:', transaction);
  };

  // Initiate refund
  const initiateRefund = (transaction: Transaction) => {
    // TODO: Implement refund flow
    console.log('Initiate refund for:', transaction);
  };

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

  // Initial data fetch
  useEffect(() => {
    const loadData = async () => {
      await Promise.all([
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
        collection(db, 'transactions'),
        where('date', '>=', Timestamp.fromDate(dateRange.start || new Date(0))),
        where('date', '<=', Timestamp.fromDate(dateRange.end || new Date()))
      );
      const transactionsSnapshot = await getDocs(transactionsQuery);
      const transactionsList = transactionsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Transaction[];
      
      // Calculate payment statistics
      const successfulPayments = transactionsList.filter(t => t.status === 'success').length;
      const failedPayments = transactionsList.filter(t => t.status === 'failed').length;
      const refundedPayments = transactionsList.filter(t => t.status === 'refunded').length;
      const totalRevenue = transactionsList
        .filter(t => t.status === 'success')
        .reduce((sum, t) => sum + (t.platformFee || 0), 0);
      const monthlyRevenue = transactionsList
        .filter(t => t.status === 'success' && new Date(t.date).getMonth() === new Date().getMonth())
        .reduce((sum, t) => sum + (t.platformFee || 0), 0);
        
      setTransactions(transactionsList);

      // Fetch completed bookings from Firebase
      const bookingsQuery = query(
        collection(db, 'bookings'),
        where('status', '==', 'completed')
      );
      const bookingsSnapshot = await getDocs(bookingsQuery);
      const totalBookings = bookingsSnapshot.size;

      // Update stats with non-real-time data
      setStats(prev => ({
        ...prev,
        totalUsers,
        activeUsersToday,
        totalBookings,
        totalRevenue,
        monthlyRevenue,
        successfulPayments,
        failedPayments,
        refundedPayments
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


              <button
                onClick={() => setActiveSection('payments')}
                className={`w-full flex items-center p-3 rounded-lg transition-colors ${
                  activeSection === 'payments' ? 'bg-yellow-100 text-yellow-700' : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <span className="ml-3">Payments</span>
                {(stats.failedPayments > 0 || stats.refundedPayments > 0) && (
                  <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {stats.failedPayments + stats.refundedPayments}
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
                      <User className="w-6 h-6" />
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

          {activeSection === 'payments' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold">Payment Dashboard</h2>
                  <p className="text-sm text-gray-500 mt-1">Monitor and manage all payment transactions</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                  <div className="flex gap-2 items-center">
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="date"
                        className="border rounded-lg pl-10 pr-3 py-2 text-sm w-full"
                        value={dateRange.start?.toISOString().split('T')[0] || ''}
                        onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value ? new Date(e.target.value) : null }))}
                      />
                    </div>
                    <span className="text-gray-500">to</span>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="date"
                        className="border rounded-lg pl-10 pr-3 py-2 text-sm w-full"
                        value={dateRange.end?.toISOString().split('T')[0] || ''}
                        onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value ? new Date(e.target.value) : null }))}
                      />
                    </div>
                  </div>
                  <button
                    onClick={fetchDashboardData}
                    className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-white rounded-lg font-medium flex items-center justify-center"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </button>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-lg border-t-4 border-green-500">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-green-50 text-green-600 mr-4">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Total Revenue</p>
                      <p className="text-2xl font-bold text-gray-800">₱{stats.totalRevenue?.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-lg border-t-4 border-blue-500">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-blue-50 text-blue-600 mr-4">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Monthly Revenue</p>
                      <p className="text-2xl font-bold text-gray-800">₱{stats.monthlyRevenue?.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-lg border-t-4 border-yellow-500">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-yellow-50 text-yellow-600 mr-4">
                      <CheckCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Successful</p>
                      <p className="text-2xl font-bold text-gray-800">{stats.successfulPayments}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-lg border-t-4 border-red-500">
                  <div className="flex items-center">
                    <div className="p-3 rounded-full bg-red-50 text-red-600 mr-4">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Requires Attention</p>
                      <div className="flex items-center">
                        <span className="text-2xl font-bold text-gray-800">
                          {stats.failedPayments + stats.refundedPayments}
                        </span>
                        {stats.refundedPayments > 0 && (
                          <span className="ml-2 px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                            {stats.refundedPayments} Refunded
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Transaction History */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="px-6 py-4 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">Transaction History</h3>
                    <p className="text-sm text-gray-500">All transactions within the selected date range</p>
                  </div>
                  <div className="flex flex-wrap gap-3 items-center">
                    <div className="flex items-center space-x-2 bg-gray-100 p-1 rounded-lg">
                      {['all', 'success', 'failed', 'refunded', 'pending'].map((filter) => (
                        <button
                          key={filter}
                          onClick={() => setStatusFilter(filter === 'all' ? null : filter as any)}
                          className={`px-3 py-1 text-sm rounded-md transition-colors ${
                            statusFilter === (filter === 'all' ? null : filter)
                              ? 'bg-white shadow-sm text-gray-900 font-medium'
                              : 'text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {filter.charAt(0).toUpperCase() + filter.slice(1)}
                        </button>
                      ))}
                    </div>
                    <button 
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium flex items-center text-sm"
                      onClick={exportToCSV}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export CSV
                    </button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Details</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Platform Fee</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-6 py-8 text-center">
                            <div className="flex flex-col items-center justify-center text-gray-400">
                              <FileText className="w-12 h-12 mb-2" />
                              <p className="text-lg font-medium">No transactions found</p>
                              <p className="text-sm">Try adjusting your filters or date range</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredTransactions.map((tx) => (
                          <tr key={tx.id} className={`${
                            tx.status === 'refunded' ? 'bg-yellow-50' : 'hover:bg-gray-50'
                          }`}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {new Date(tx.date).toLocaleDateString()}
                              </div>
                              <div className="text-xs text-gray-500">
                                {new Date(tx.date).toLocaleTimeString()}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium">
                                  {tx.userName.charAt(0).toUpperCase()}
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">{tx.userName}</div>
                                  <div className="text-xs text-gray-500">ID: {tx.userId.substring(0, 8)}...</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right">
                              <div className="text-sm font-medium text-gray-900">
                                ₱{tx.amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </div>
                              {tx.status === 'refunded' && (
                                <div className="text-xs text-yellow-600 mt-1">
                                  Refunded: ₱{tx.amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right">
                              <div className="text-sm text-gray-900">
                                ₱{tx.platformFee?.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
                              </div>
                              <div className="text-xs text-gray-500">
                                {tx.platformFee ? `${((tx.platformFee / tx.amount) * 100).toFixed(1)}%` : '0%'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  tx.status === 'success' ? 'bg-green-100 text-green-800' :
                                  tx.status === 'failed' ? 'bg-red-100 text-red-800' :
                                  tx.status === 'refunded' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {tx.status === 'success' && <CheckCircle className="w-3 h-3 mr-1" />}
                                  {tx.status === 'failed' && <XCircle className="w-3 h-3 mr-1" />}
                                  {tx.status === 'refunded' && <RefreshCw className="w-3 h-3 mr-1" />}
                                  {tx.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                                  {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                tx.type === 'booking' ? 'bg-blue-100 text-blue-800' :
                                tx.type === 'withdrawal' ? 'bg-purple-100 text-purple-800' :
                                tx.type === 'refund' ? 'bg-amber-100 text-amber-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center space-x-2">
                                <button 
                                  className="text-indigo-600 hover:text-indigo-900"
                                  onClick={() => viewTransactionDetails(tx)}
                                  title="View details"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                {tx.status === 'success' && tx.type !== 'refund' && (
                                  <button 
                                    className="text-yellow-600 hover:text-yellow-900"
                                    onClick={() => initiateRefund(tx)}
                                    title="Initiate refund"
                                  >
                                    <RefreshCw className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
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