import React, { useState } from 'react';
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";

const statsData = [
  { label: 'Total Users', value: '2,680' },
  { label: 'Workers Registered', value: '92' },
  { label: 'Active Users Today', value: '380' },
  { label: 'Active Workers Today', value: '20' },
  { label: 'Total Bookings', value: '476' },
  { label: 'Pending Requests', value: '3' },
];

const pendingRequests = [
  { name: 'Perry Ward', job: 'Plumbing', date: '03/24/2025', phone: '0966-207-1944' },
  { name: 'Grant Williams', job: 'Electrician', date: '02/28/2025', phone: '0923-510-9008' },
  { name: 'John Kerr', job: 'Carpentry', date: '03/12/2025', phone: '0943-210-9774' },
];

const AdminDashboard = () => {
  const [selected, setSelected] = useState<number[]>([]);

  const handleSelect = (idx: number) => {
    setSelected((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-b from-gray-100 to-white py-12">
        {/* Statistics Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-xl mb-12 flex flex-col items-center">
          <h2 className="text-2xl font-semibold mb-8 text-center">Website Statistics</h2>
          <div className="grid grid-cols-2 gap-y-6 gap-x-12 w-full mb-8">
            <div>
              <div className="text-gray-700">Total Users</div>
              <div className="text-xl font-semibold">2,680</div>
            </div>
            <div>
              <div className="text-gray-700">Workers Registered</div>
              <div className="text-xl font-semibold">92</div>
            </div>
            <div>
              <div className="text-gray-700">Active Users Today</div>
              <div className="text-xl font-semibold">380</div>
            </div>
            <div>
              <div className="text-gray-700">Active Workers Today</div>
              <div className="text-xl font-semibold">20</div>
            </div>
            <div>
              <div className="text-gray-700">Total Bookings</div>
              <div className="text-xl font-semibold">476</div>
            </div>
            <div>
              <div className="text-gray-700">Pending Requests</div>
              <div className="text-xl font-semibold">3</div>
            </div>
          </div>
          <button className="w-2/3 py-3 bg-yellow-300 rounded-full text-lg font-medium hover:bg-yellow-400 transition mb-2">Refresh</button>
        </div>

        {/* Pending Worker Request Table */}
        <div className="w-full max-w-4xl mt-4 flex flex-col items-center">
          <h3 className="font-semibold text-lg mb-3">Pending Worker Request</h3>
          <div className="bg-white rounded-xl shadow overflow-x-auto w-full">
            <table className="min-w-full text-left">
              <thead>
                <tr className="border-b">
                  <th className="py-3 px-4"><input type="checkbox" disabled /></th>
                  <th className="py-3 px-4">Worker Name</th>
                  <th className="py-3 px-4">Job Position</th>
                  <th className="py-3 px-4">Request Date</th>
                  <th className="py-3 px-4">Phone Number</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingRequests.map((req, idx) => (
                  <tr key={idx} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selected.includes(idx)}
                        onChange={() => handleSelect(idx)}
                      />
                    </td>
                    <td className="py-3 px-4">{req.name}</td>
                    <td className="py-3 px-4">{req.job}</td>
                    <td className="py-3 px-4">{req.date}</td>
                    <td className="py-3 px-4">{req.phone}</td>
                    <td className="py-3 px-4 text-blue-700 font-semibold cursor-pointer hover:underline">[View Credentials]</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end mt-6 w-full">
            <button className="bg-gray-700 text-white px-8 py-2 rounded-full text-base font-medium hover:bg-gray-800 transition">Approve Application</button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default AdminDashboard; 