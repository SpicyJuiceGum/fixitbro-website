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

const statusBadge = (status: string) => {
  const statusMap: Record<string, { bg: string; text: string }> = {
    'PENDING': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
    'ACCEPTED': { bg: 'bg-blue-100', text: 'text-blue-700' },
    'IN_PROGRESS': { bg: 'bg-indigo-100', text: 'text-indigo-700' },
    'COMPLETED': { bg: 'bg-green-100', text: 'text-green-700' },
    'CANCELLED': { bg: 'bg-red-100', text: 'text-red-700' },
  };
  
  const statusStyle = statusMap[status] || { bg: 'bg-gray-100', text: 'text-gray-700' };
  
  return (
    <span className={`${statusStyle.bg} ${statusStyle.text} px-3 py-1 rounded-full text-xs font-semibold`}>
      {status.replace('_', ' ')}
    </span>
  );
};

const WorkerDashboard: React.FC = () => {
  const { worker, uploadProfilePicture } = useWorkerAuth();
  const { jobs, loading: jobsLoading, updateJobStatus } = useWorkerJobs();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    firstName: worker?.firstName || '',
    lastName: worker?.lastName || '',
    email: worker?.email || '',
    phone: worker?.phoneNumber || '',
    dob: worker?.dateOfBirth || '',
    experience: worker?.yearsOfExperience?.toString() || '',
    profilePic: worker?.profilePicture || '',
  });
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(profile.profilePic || null);
  const [validationMsg, setValidationMsg] = useState('');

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
  }, [worker, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };
//test
  // Only store the file and preview, do not upload here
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

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isProfileComplete()) {
      setValidationMsg('Please fill in all fields and attach a profile picture.');
      return;
    }
    setValidationMsg('');
    // Upload the profile picture if a new file is present
    if (profilePicFile) {
      await uploadProfilePicture(profilePicFile);
    }
    // TODO: Implement the rest of the update logic
    // ...
  };

  const handleStatusChange = async (jobId: string, newStatus: JobStatus) => {
    if (!newStatus) return;
    
    try {
      await updateJobStatus(jobId, newStatus);
      
      // Get the job details to send email
      const job = jobs.find(j => j.id === jobId) as Job | undefined;
      if (job) {
        const clientEmail = job.clientEmail || '';
        const clientName = job.clientName || 'Client';
        
        if (clientEmail) {
          // Send email notification
          await sendEmail({
            to: clientEmail,
            subject: `Job Status Update - ${job.title || 'Your Job'}`,
            text: `Hello ${clientName},\n\nYour job has been updated to status: ${newStatus.replace('_', ' ')}.\n\nThank you for using our service.\n\nBest regards,\nFixItBro Team`,
            html: `
              <div>
                <h2>Hello ${clientName},</h2>
                <p>Your job has been updated to status: <strong>${newStatus.replace('_', ' ')}</strong>.</p>
                <p>Thank you for using our service.</p>
                <p>Best regards,<br>FixItBro Team</p>
              </div>
            `
          });
        }
      }
    } catch (error) {
      console.error('Error updating job status:', error);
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
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-b from-gray-100 to-white flex flex-col items-center py-12">
        {/* Profile Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-xl flex flex-col items-center mb-12">
          {/* Profile Picture Upload - OUTSIDE the form */}
          <div className="flex flex-col items-center mb-4 w-full">
            <label className="block text-gray-600 text-sm mb-1">Profile Picture</label>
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

        {/* Job List Table */}
        <div className="w-full max-w-4xl">
          <h3 className="font-semibold text-lg mb-3 ml-2">Job List</h3>
          <div className="bg-white rounded-xl shadow overflow-x-auto">
            <table className="min-w-full text-left">
              <thead>
                <tr className="border-b">
                  <th className="py-3 px-4"><input type="checkbox" disabled /></th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Phone Number</th>
                  <th className="py-3 px-4"></th>
                </tr>
              </thead>
              <tbody>
                {jobsLoading ? (
                  <tr>
                    <td colSpan={7} className="py-4 text-center text-gray-500">
                      Loading jobs...
                    </td>
                  </tr>
                ) : jobs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-4 text-center text-gray-500">
                      No jobs found
                    </td>
                  </tr>
                ) : (
                  jobs.map((job) => (
                    <tr key={job.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <input 
                          type="checkbox" 
                          checked={job.status === JobStatus.COMPLETED}
                          onChange={(e) => handleStatusChange(job.id, e.target.checked ? JobStatus.COMPLETED : JobStatus.IN_PROGRESS)}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="py-3 px-4">{job.clientName || 'Unknown Client'}</td>
                      <td className="py-3 px-4">{job.address || 'N/A'}</td>
                      <td className="py-3 px-4">
                        {job.scheduledDate 
                          ? format(new Date(job.scheduledDate), 'MM/dd/yyyy') 
                          : 'N/A'}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={job.status}
                          onChange={(e) => updateJobStatus(job.id, e.target.value as any)}
                          className={`${statusBadge(job.status).props.className} border-0 py-1 pr-8 text-xs font-semibold`}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="ACCEPTED">ACCEPTED</option>
                          <option value="IN_PROGRESS">IN PROGRESS</option>
                          <option value="COMPLETED">COMPLETED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">{job.clientPhone || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {job.serviceType || 'Job #' + job.id.substring(0, 6)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {job.description || 'No description provided'}
                        </div>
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
                      <td className="py-3 px-4">
                        <div className="relative group">
                          <button className="text-gray-400 hover:text-gray-600">
                            ⋮
                          </button>
                          <div className="hidden group-hover:block absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg z-10">
                            <div className="py-1">
                              <button
                                onClick={() => updateJobStatus(job.id, JobStatus.CANCELLED)}
                                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                              >
                                Cancel Job
                              </button>
                            </div>
                          </div>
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
      <Footer />
    </>
  );
};

export default WorkerDashboard; 