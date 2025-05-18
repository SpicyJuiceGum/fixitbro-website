import React, { useState, useEffect } from 'react';
import { useWorkerAuth } from '@/context/WorkerAuthContext';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { useNavigate } from 'react-router-dom';
import { WorkerStatus } from '@/types/worker';

const jobList = [
  { name: 'Finn Porter', address: '1234, Street, City', date: 'mm/dd/year', status: 'COMPLETED', phone: '0911111111' },
  { name: 'Thomas Wayne', address: '4321, Street, City', date: 'mm/dd/year', status: 'CANCELLED', phone: '0911111112' },
];

const statusBadge = (status: string) => {
  if (status === 'COMPLETED') return <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">COMPLETED</span>;
  if (status === 'CANCELLED') return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">CANCELLED</span>;
  return <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">{status}</span>;
};

const WorkerDashboard: React.FC = () => {
  const { worker, signOut, uploadProfilePicture } = useWorkerAuth();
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
              <button
                type="submit"
                className="w-2/3 py-3 bg-yellow-300 rounded-full text-lg font-medium hover:bg-yellow-400 transition mb-2"
                disabled={!isProfileComplete()}
              >
                Update
              </button>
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
                {jobList.map((job, idx) => (
                  <tr key={idx} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-3 px-4"><input type="checkbox" /></td>
                    <td className="py-3 px-4">{job.name}</td>
                    <td className="py-3 px-4">{job.address}</td>
                    <td className="py-3 px-4">{job.date}</td>
                    <td className="py-3 px-4">{statusBadge(job.status)}</td>
                    <td className="py-3 px-4">{job.phone}</td>
                    <td className="py-3 px-4 text-gray-400 cursor-pointer">⋮</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="mt-8 flex justify-end w-full max-w-4xl">
          <button
            onClick={async () => {
              try {
                await signOut();
                window.location.href = '/worker/login';
              } catch (err) {
                alert('Logout failed: ' + (err instanceof Error ? err.message : String(err)));
              }
            }}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Sign Out
          </button>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default WorkerDashboard; 