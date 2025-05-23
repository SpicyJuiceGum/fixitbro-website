/*import React, { useState } from 'react';
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { Footer } from "@/landing/sections/Footer";
import { Navbar } from '@/landing/Navbar';
import { FiUser } from 'react-icons/fi';

const mockBookings = [
  {
    name: 'Anthony V. Delgado',
    job: 'Plumbing',
    date: '03/20/2025',
    time: '7:00AM - 8:00AM',
    status: 'CONFIRMED',
    phone: '0966-957-1933',
  },
  {
    name: 'Miguel Defalco',
    job: 'Carpentry',
    date: '03/19/2025',
    time: '12:00PM - 3:00PM',
    status: 'CANCELLED',
    phone: '0922-864-2050',
  },
];

const ClientDashboard = () => {
  const { user, userProfile, signOut } = useAuth();
  const { toast } = useToast();
  const [firstName, setFirstName] = useState(userProfile?.firstName || '');
  const [lastName, setLastName] = useState(userProfile?.lastName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(userProfile?.phoneNumber || '');
  const [updating, setUpdating] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    // TODO: Implement update logic
    setTimeout(() => {
      toast({ title: 'Profile updated!' });
      setUpdating(false);
    }, 1000);
  };

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "Success",
        description: "You have been logged out successfully!",
      });
      window.location.href = "/login";
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen w-full flex flex-col items-center bg-gradient-to-b from-gray-100 to-white py-12">
        <div className="bg-white rounded-[2.5rem] shadow-2xl px-12 py-10 w-full max-w-xl flex flex-col items-center mb-12 border border-gray-100" style={{ boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.10)' }}>
          <div className="flex flex-col items-center mb-6">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-2 border border-gray-200">
              <FiUser className="text-5xl text-gray-400" />
            </div>
            <h2 className="text-3xl font-semibold mb-2">My Profile</h2>
          </div>
          <form className="w-full" onSubmit={handleUpdate}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Given Name</label>
                <input type="text" className="w-full border rounded px-3 py-2" value={firstName} onChange={e => setFirstName(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Last Name</label>
                <input type="text" className="w-full border rounded px-3 py-2" value={lastName} onChange={e => setLastName(e.target.value)} required />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm text-gray-600 mb-1">Email Address</label>
                <input type="email" className="w-full border rounded px-3 py-2" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm text-gray-600 mb-1">Mobile/Phone Number</label>
                <input type="text" className="w-full border rounded px-3 py-2" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Optional" />
              </div>
            </div>
            <button type="submit" className="w-full py-3 rounded-full bg-yellow-400 hover:bg-yellow-500 text-white font-bold text-lg shadow transition disabled:opacity-60 mb-2" disabled={updating}>{updating ? 'Updating...' : 'Update'}</button>
          </form>
          <button className="text-gray-700 underline text-sm mt-2 mb-2" type="button">Change Password</button>
          <button onClick={handleLogout} className="text-red-500 underline text-sm mt-2">Logout</button>
        </div>
        <div className="w-full max-w-5xl">
          <h3 className="text-xl font-semibold mb-4 ml-2">Recently Booked</h3>
          <div className="overflow-x-auto rounded-2xl shadow">
            <table className="min-w-full bg-white">
              <thead>
                <tr className="text-left text-gray-700 border-b">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Job Position</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Worker's Phone Number</th>
                  <th className="py-3 px-4"></th>
                </tr>
              </thead>
              <tbody>
                {mockBookings.map((b, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-3 px-4">{b.name}</td>
                    <td className="py-3 px-4">{b.job}</td>
                    <td className="py-3 px-4">{b.date} | {b.time}</td>
                    <td className="py-3 px-4">
                      {b.status === 'CONFIRMED' ? (
                        <span className="bg-green-100 text-green-600 px-3 py-1 rounded text-xs font-semibold">CONFIRMED</span>
                      ) : (
                        <span className="bg-red-100 text-red-600 px-3 py-1 rounded text-xs font-semibold">CANCELLED</span>
                      )}
                    </td>
                    <td className="py-3 px-4">{b.phone}</td>
                    <td className="py-3 px-4 text-right"> <span className="text-gray-400 cursor-pointer">&#8942;</span> </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ClientDashboard;
*/

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { useToast } from '@/components/ui/use-toast';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import LoadingPage from '@/components/ui/LoadingPage';
import { useAuth } from '@/context/AuthContext';

interface ServiceRequest {
  id: string;
  clientId: string;
  workerId: string;
  serviceType: string;
  description: string;
  status: string;
  scheduledDate: string;
  scheduledTime: string;
  address: string;
  clientName: string;
  workerName: string;
  workerPhoneNumber?: string;
}

export const ClientDashboard: React.FC = () => {  
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { user, userProfile, isLoading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState<ServiceRequest[]>([]);
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
  });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('payment_cancelled') === 'true') {
      toast({
        title: "Payment Cancelled",
        description: "Your payment was cancelled. You can try booking again.",
        variant: "destructive",
      });
      // Remove the query parameter from the URL
      navigate(location.pathname, { replace: true });
    }
  }, [location, navigate, toast]);

  useEffect(() => {
    if (userProfile) {
      setProfileForm({
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        email: userProfile.email || '',
        phoneNumber: userProfile.phoneNumber || '',
      });
    }
  }, [userProfile]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        if (!user) {
          navigate('/login');
          return;
        }
        const servicesQuery = query(
          collection(db, 'serviceRequests'),
          where('clientId', '==', user.uid)
        );
        const querySnapshot = await getDocs(servicesQuery);
        const servicesData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as ServiceRequest[];
        setServices(servicesData);
      } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
        console.error('Error fetching services:', error);
        toast({
          title: 'Error',
          description: error.message || 'Failed to load services',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, [navigate, toast, user]);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({ ...prev, [name]: value }));
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    try {
      if (!user) throw new Error('User not authenticated');
      await updateDoc(doc(db, 'users', user.uid), {
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        phoneNumber: profileForm.phoneNumber,
        updatedAt: new Date().toISOString(),
      });
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
    } catch (error: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      toast({
        title: 'Error',
        description: error.message || 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading || authLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-xl mx-auto bg-white rounded-[2.5rem] shadow-2xl p-10 mb-12">
          <div className="flex flex-col items-center mb-6">
            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mb-2">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <h2 className="text-2xl font-semibold mb-1">My Profile</h2>
          </div>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Given Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={profileForm.firstName}
                  onChange={handleProfileChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={profileForm.lastName}
                  onChange={handleProfileChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email Address</label>
              <input
                type="email"
                value={profileForm.email}
                className="w-full border rounded px-3 py-2 bg-gray-50"
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mobile/Phone Number</label>
              <input
                type="tel"
                name="phoneNumber"
                value={profileForm.phoneNumber}
                onChange={handleProfileChange}
                className="w-full border rounded px-3 py-2"
                placeholder="Optional"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-white rounded-full text-lg font-semibold transition disabled:opacity-60"
              disabled={updating}
            >
              {updating ? 'Updating...' : 'Update'}
            </button>
          </form>
          <div className="text-center mt-4">
            <button
              type="button"
              className="text-sm text-gray-700 underline hover:text-yellow-600"
              onClick={() => navigate('/change-password')}
            >
              Change Password
            </button>
          </div>
        </div>
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-semibold mb-4">Recently Booked</h2>
          <div className="bg-white rounded-2xl shadow-xl overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left font-semibold">Name</th>
                  <th className="px-4 py-3 text-left font-semibold">Job Position</th>
                  <th className="px-4 py-3 text-left font-semibold">Date & Time</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-left font-semibold">Worker's Phone Number</th>
                </tr>
              </thead>
              <tbody>
                {services.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-gray-500">No bookings found.</td>
                  </tr>
                ) : (
                  services.map((service) => (
                    <tr key={service.id} className="border-t">
                      <td className="px-4 py-3">{service.workerName}</td>
                      <td className="px-4 py-3">{service.serviceType}</td>
                      <td className="px-4 py-3">{`${new Date(service.scheduledDate).toLocaleDateString()} | ${service.scheduledTime}`}</td>
                      <td className="px-4 py-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          service.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          service.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {service.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3">{service.workerPhoneNumber || '—'}</td>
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