import React, { useState, useEffect } from 'react';
import { useWorkerAuth } from '@/context/WorkerAuthContext';
import { useWorkerJobs } from '@/context/WorkerJobContext';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { sendEmail } from '../../services/emailService';
import { Job, JobStatus } from '@/types/job';
import { WorkerStatus } from '@/types/worker';

interface Transaction {
  id: string;
  serviceType?: string;
  serviceFee?: number;
  paidAt?: string | Date;
  status?: string;
}
import { LayoutDashboard, User, DollarSign } from 'lucide-react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/server/firebase';

const getStatusStyle = (status: string) => {
  const statusMap: Record<string, { bg: string; text: string }> = {
    'PENDING': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
    'ACCEPTED': { bg: 'bg-blue-100', text: 'text-blue-700' },
    'IN_PROGRESS': { bg: 'bg-indigo-100', text: 'text-indigo-700' },
    'COMPLETED': { bg: 'bg-green-100', text: 'text-green-700' },
    'CANCELLED': { bg: 'bg-red-100', text: 'text-red-700' },
  };
  
  return statusMap[status] || { bg: 'bg-gray-100', text: 'text-gray-700' };
};



const WorkerDashboard: React.FC = () => {
  const { worker, uploadProfilePicture } = useWorkerAuth();
  const { jobs, loading: jobsLoading, updateJobStatus } = useWorkerJobs();
  const navigate = useNavigate();

  // Optimistic UI: local copy of jobs for status dropdown
  const [localJobs, setLocalJobs] = useState<Job[]>([]);

  // Sync localJobs with jobs from context whenever jobs change
  useEffect(() => {
    setLocalJobs(jobs as Job[]);
  }, [jobs]);

  
  // State for profile data
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dob: '',
    experience: '',
    profilePic: '',
  });
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null);
  const [validationMsg, setValidationMsg] = useState('');
  const [activeSection, setActiveSection] = useState<'dashboard' | 'account'>('dashboard');
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [isLoadingEarnings, setIsLoadingEarnings] = useState(true);
  
  // Fetch worker's earnings and recent transactions from transactions collection
  const fetchEarnings = async (workerId: string) => {
    try {
      setIsLoadingEarnings(true);
      const transactionsRef = collection(db, 'transactions');
      const q = query(
        transactionsRef,
        where('workerId', '==', workerId),
        where('status', '==', 'paid')
      );

      const querySnapshot = await getDocs(q);
      let total = 0;
      const transactions: Transaction[] = [];

      querySnapshot.forEach((doc) => {
        const tx = { id: doc.id, ...doc.data() } as Transaction;
        total += tx.serviceFee || 0;
        transactions.push(tx);
      });

      // Sort transactions by date (newest first)
      transactions.sort((a, b) => 
        new Date(b.paidAt || 0).getTime() - new Date(a.paidAt || 0).getTime()
      );

      setTotalEarnings(total);
      setRecentTransactions(transactions.slice(0, 6)); // Get 6 most recent transactions
    } catch (error) {
      console.error('Error fetching earnings:', error);
    } finally {
      setIsLoadingEarnings(false);
    }
  };

  // Fetch worker data and jobs when component mounts or worker changes
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch worker profile data
        if (worker) {
          // Fetch worker's earnings and recent transactions
          await fetchEarnings(worker.id);
          
          setProfile({
            firstName: worker.firstName || '',
            lastName: worker.lastName || '',
            email: worker.email || '',
            phone: worker.phoneNumber || '',
            dob: worker.dateOfBirth || '',
            experience: worker.yearsOfExperience?.toString() || '',
            profilePic: worker.profilePicture || '',
          });
          setProfilePicPreview(worker.profilePicture || null);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load data. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [worker]);
  
  // Update local profile state when worker data changes
  useEffect(() => {
    if (worker) {
      setProfile(prev => ({
        ...prev,
        firstName: worker.firstName || '',
        lastName: worker.lastName || '',
        email: worker.email || '',
        phone: worker.phoneNumber || '',
        dob: worker.dateOfBirth || '',
        experience: worker.yearsOfExperience?.toString() || '',
        profilePic: worker.profilePicture || '',
      }));
      setProfilePicPreview(worker.profilePicture || null);
    }
  }, [worker]);
  
  useEffect(() => {
    if (!worker) return;
    if (worker.status !== WorkerStatus.VERIFIED) {
      if (worker.status === WorkerStatus.REJECTED) {
        navigate('/worker/rejected', { replace: true });
      } else if (worker.status === WorkerStatus.UNDER_REVIEW) {
        navigate('/worker/waiting-approval', { replace: true });
      } else {
        navigate('/worker/documents', { replace: true });
      }
    }
  }, [worker , navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleProfilePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfilePicPreview(URL.createObjectURL(file));
    setProfilePicFile(file);
  };

  const isProfileComplete = () =>
    profile.firstName &&
    profile.lastName &&
    profile.email &&
    profile.phone &&
    profile.dob &&
    profile.experience &&
    profilePicFile;

  // Placeholder for updating worker profile to backend
  const updateWorkerProfile = async (updatedProfile: typeof profile) => {
    // TODO: Replace this with your actual API call
    // Example: await api.updateWorkerProfile(updatedProfile);
    return new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate network delay
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isProfileComplete()) {
      setValidationMsg('Please fill in all fields and attach a profile picture.');
      return;
    }
    setValidationMsg('');
    setIsLoading(true);
    try {
      if (profilePicFile) {
        await uploadProfilePicture(profilePicFile);
      }
      // Call the placeholder update function
      await updateWorkerProfile(profile);
      setValidationMsg('Profile updated successfully!');
    } catch (err) {
      setValidationMsg('Failed to update profile. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (jobId: string, newStatus: JobStatus) => {
    if (!newStatus) return;

    // Find previous status for possible revert
    const prevJob = localJobs.find(j => j.id === jobId);
    const prevStatus = prevJob?.status;

    // Optimistically update localJobs
    setLocalJobs(prev => prev.map(job => job.id === jobId ? { ...job, status: newStatus } : job));

    try {
      // Convert status to lowercase with hyphens for client compatibility
      const clientStatus = newStatus.toLowerCase().replace('_', '-') as JobStatus;
      // Update the job status in the database
      await updateJobStatus(jobId, newStatus);
      // The jobs list will be automatically updated by the WorkerJobContext's onSnapshot listener
      // Send email notification
      const job = jobs.find(j => j.id === jobId) as Job | undefined;
      if (job) {
        const clientEmail = job.clientEmail || '';
        const clientName = job.clientName || 'Client';
        if (clientEmail) {
          try {
            await sendEmail({
              to: clientEmail,
              subject: `Job Status Update - ${job.serviceType || 'Your Service'}`,
              text: `Hello ${clientName},\n\nYour ${job.serviceType || 'service'} has been updated to status: ${newStatus.replace('_', ' ')}.\n\nThank you for using our service.\n\nBest regards,\nFixItBro Team`,
              html: `
                <div>
                  <h2>Hello ${clientName},</h2>
                  <p>Your ${job.serviceType || 'service'} has been updated to status: <strong>${newStatus.replace('_', ' ')}</strong>.</p>
                  <p>Thank you for using our service.</p>
                  <p>Best regards,<br>FixItBro Team</p>
                </div>
              `
            });
          } catch (emailError) {
            console.error('Error sending email:', emailError);
            // Don't fail the whole operation if email fails
          }
        }
      }
    } catch (error) {
      // Revert localJobs if update fails
      setLocalJobs(prev =>
  prev.map(job =>
    job.id === jobId && prevStatus !== undefined
      ? { ...job, status: prevStatus }
      : job
  )
);
      console.error('Error updating job status:', error);
      alert('Failed to update job status. Please try again.');
    }
  };

  
  const handleConfirmJob = (jobId: string) => {
    handleStatusChange(jobId, JobStatus.ACCEPTED);
  };
  
  const handleRejectJob = (jobId: string) => {
    handleStatusChange(jobId, JobStatus.REJECTED);
  };

  if (!worker || worker.status !== WorkerStatus.VERIFIED) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      <Navbar />
      <div className="flex-grow flex">
        <div className="fixed md:relative z-30 w-72">
          <div className="h-full bg-white shadow-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold">Menu</h2>
            </div>

            <nav className="space-y-1">
              <button
                onClick={() => setActiveSection('dashboard')}
                className={`w-full flex items-center p-2.5 transition-colors ${
                  activeSection === 'dashboard' ? 'bg-[#FFB800] text-white' : 'hover:bg-gray-50'
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span className="ml-3">Dashboard</span>
              </button>

              <button
                onClick={() => setActiveSection('account')}
                className={`w-full flex items-center p-2.5 transition-colors ${
                  activeSection === 'account' ? 'bg-[#FFB800] text-white' : 'hover:bg-gray-50'
                }`}
              >
                <User className="w-5 h-5" />
                <span className="ml-3">Account Settings</span>
              </button>
            </nav>
          </div>
        </div>

        <div className="flex-grow ml-30">
          {activeSection === 'dashboard' ? (
            <div className="w-full px-4 py-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Financial Summary Box */}
                <div className="bg-white rounded-[2.5rem] shadow-2xl p-4">
                  <h2 className="text-2xl font-bold mb-4">Financial Summary</h2>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-yellow-50 rounded-xl p-4">
                      <div className="flex items-center">
                        <div className="p-2 rounded-full bg-yellow-100 text-yellow-600 mr-3">
                          <DollarSign className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-sm text-gray-600 mb-1">Total Earnings</h3>
                          <p className="text-2xl font-bold text-gray-900">₱{totalEarnings.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-4">
                      <h3 className="text-sm text-gray-600 mb-1">Pending Payments</h3>
                      <p className="text-2xl font-bold text-gray-900">{(jobs as Job[])
                        .filter(job => job.status === JobStatus.IN_PROGRESS || job.status === JobStatus.ACCEPTED)
                        .length}</p>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <h3 className="font-semibold text-lg mb-2">Recent Earnings</h3>
                    <div className="space-y-2 h-[calc(100vh-12rem)] overflow-y-auto">
                      {isLoadingEarnings ? (
                        // Loading skeleton
                        Array.from({ length: 3 }).map((_, i) => (
                          <div key={i} className="animate-pulse flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                            <div className="space-y-2">
                              <div className="h-4 bg-gray-200 rounded w-24"></div>
                              <div className="h-3 bg-gray-100 rounded w-20"></div>
                            </div>
                            <div className="text-right">
                              <div className="h-4 bg-gray-200 rounded w-16 ml-auto mb-1"></div>
                              <div className="h-3 bg-gray-100 rounded w-12 ml-auto"></div>
                            </div>
                          </div>
                        ))
                      ) : recentTransactions.length > 0 ? (
                        recentTransactions.map((tx) => (
                          <div key={tx.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <div>
                              <p className="font-medium">{tx.serviceType || 'Service'}</p>
                              <p className="text-sm text-gray-500">
                                {tx.paidAt ? format(new Date(tx.paidAt), 'MMM d, yyyy') : 'N/A'}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">₱{tx.serviceFee?.toFixed(2) || '0.00'}</p>
                              <p className="text-sm text-green-600">Paid</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-4 text-gray-500">
                          No recent transactions found
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Job List Box */}
                <div className="bg-white rounded-[2.5rem] shadow-2xl p-4 flex flex-col" style={{ maxHeight: 'calc(100vh - -45px)' }}>
                  <h3 className="font-semibold text-xl mb-4">Job List</h3>
                  <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 40px)' }}>
                    <table className="min-w-full text-left">
                      <thead className="sticky top-0 bg-white">
                        <tr className="border-b">
                          <th className="py-3 px-4">Client</th>
                          <th className="py-3 px-4">Service Details</th>
                          <th className="py-3 px-4">Date & Time</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Contact</th>
                        </tr>
                      </thead>
                      <tbody>
                        {jobsLoading ? (
                          <tr>
                            <td colSpan={6} className="py-4 text-center text-gray-500">
                              Loading jobs...
                            </td>
                          </tr>
                        ) : jobs.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-4 text-center text-gray-500">
                              No jobs found
                            </td>
                          </tr>
                        ) : (
                          localJobs.map((job) => (
                            <tr key={job.id} className="border-b last:border-0 hover:bg-gray-50">
                              <td className="py-4 px-4">
                                <div className="font-medium">{job.clientName || 'Unknown Client'}</div>
                                <div className="text-sm text-gray-500">{job.address || 'N/A'}</div>
                              </td>
                              <td className="py-4 px-4">
                                <div className="font-medium">{job.serviceType || 'General Service'}</div>
                                <div className="text-sm text-gray-600 mt-1">
                                  {job.description || 'No description provided'}
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <div className="whitespace-nowrap">
                                  {job.scheduledDate 
                                    ? format(new Date(job.scheduledDate), 'MMM d, yyyy')
                                    : 'N/A'}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {job.scheduledTime || ''}
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center">
                                  <div className="relative inline-block min-w-[150px] z-10">
                                    <select
                                      value={job.status}
                                      onChange={(e) => handleStatusChange(job.id, e.target.value as JobStatus)}
                                      className={`${getStatusStyle(job.status).bg} ${getStatusStyle(job.status).text} border-0 py-2 pl-3 pr-8 text-xs font-semibold appearance-none w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 rounded-md shadow-sm`}
                                      style={{
                                        WebkitAppearance: 'none',
                                        MozAppearance: 'none',
                                        paddingRight: '2rem',
                                      }}
                                    >
                                      <option value="PENDING">PENDING</option>
                                      <option value="ACCEPTED">ACCEPTED</option>
                                      <option value="IN_PROGRESS">IN PROGRESS</option>
                                      <option value="COMPLETED">COMPLETED</option>
                                      <option value="CANCELLED">CANCELLED</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                                      </svg>
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <div className="whitespace-nowrap">{job.clientPhone || ''}</div>
                                {job.emergencyContact && (
                                  <div className="text-sm text-gray-500">
                                    {job.emergencyContact}
                                  </div>
                                )}
                                {job.status === JobStatus.PENDING && (
                                  <div className="mt-2 flex space-x-2">
                                    <button
                                      onClick={() => handleConfirmJob(job.id)}
                                      className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-1"
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      onClick={() => handleRejectJob(job.id)}
                                      className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="px-4 py-12">
              <div className="max-w-xl mx-auto bg-white rounded-[2.5rem] shadow-2xl p-6">
                <div className="flex flex-col items-center mb-6">
                  <div className="flex flex-col items-center mb-4 w-full">
                    {profilePicPreview ? (
                      <img
                        src={profilePicPreview}
                        alt="Profile"
                        className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg mb-2"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mb-2 border border-gray-200">
                        <span className="text-4xl text-gray-400">
                          {profile.firstName[0] || ''}{profile.lastName[0] || ''}
                        </span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureUpload}
                      className="mt-2"
                    />
                  </div>
                  <h2 className="text-2xl font-bold mb-6 mt-2">My Profile</h2>
                  <form className="w-full grid grid-cols-2 gap-4 mb-6" onSubmit={handleUpdate}>
                    <div>
                      <label className="block text-gray-600 text-sm mb-1">Given Name</label>
                      <input name="firstName" value={profile.firstName} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg bg-gray-50" />
                    </div>
                    <div>
                      <label className="block text-gray-600 text-sm mb-1">Last Name</label>
                      <input name="lastName" value={profile.lastName} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg bg-gray-50" />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                      <label className="block text-gray-600 text-sm mb-1">Email Address</label>
                      <input name="email" value={profile.email} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg bg-gray-50" />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                      <label className="block text-gray-600 text-sm mb-1">Mobile/Phone Number</label>
                      <input name="phone" value={profile.phone} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg bg-gray-50" />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                      <label className="block text-gray-600 text-sm mb-1">Date of Birth (DD/MM/YYYY)</label>
                      <input name="dob" value={profile.dob} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg bg-gray-50" />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                      <label className="block text-gray-600 text-sm mb-1">Years of working experience</label>
                      <input name="experience" value={profile.experience} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg bg-gray-50" />
                    </div>
                    {validationMsg && (
                      <div className="col-span-2 text-red-600 text-sm mb-2">{validationMsg}</div>
                    )}
                    <div className="col-span-2 flex justify-center">
                      <div className="flex flex-col space-y-2 w-2/3">
                        <button
                          type="submit"
                          className="w-full py-3 bg-yellow-300 rounded-full text-lg font-medium hover:bg-yellow-400 transition"
                          disabled={!isProfileComplete()}
                        >
                          Update Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('/worker/availability')}
                          className="w-full py-3 bg-white border-2 border-yellow-300 text-yellow-600 rounded-full text-lg font-medium hover:bg-gray-50 transition flex items-center justify-center gap-2"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Update Availability
                        </button>
                      </div>
                    </div>
                  </form>
                  <button className="text-gray-600 text-sm underline hover:text-gray-900">Change Password</button>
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

export default WorkerDashboard; 