import React, { useState } from 'react';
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