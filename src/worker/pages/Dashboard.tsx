import React from 'react';
import { useWorkerAuth } from '@/context/WorkerAuthContext';

const WorkerDashboard: React.FC = () => {
  const { worker, signOut } = useWorkerAuth();

  console.log('Dashboard rendering, worker:', worker);

  if (!worker) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center space-x-4 mb-6">
          {worker.profilePicture ? (
            <img
              src={worker.profilePicture}
              alt={`${worker.firstName} ${worker.lastName}`}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center">
              <span className="text-2xl text-gray-500">
                {worker.firstName[0]}{worker.lastName[0]}
              </span>
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold">
              Welcome, {worker.firstName} {worker.lastName}
            </h1>
            <p className="text-gray-600">Verified Worker</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Quick Stats */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium text-blue-800">Completed Jobs</h3>
            <p className="text-2xl font-bold text-blue-600">0</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-medium text-green-800">Earnings</h3>
            <p className="text-2xl font-bold text-green-600">₱0.00</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <h3 className="font-medium text-purple-800">Rating</h3>
            <p className="text-2xl font-bold text-purple-600">N/A</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-gray-600">No recent activity</p>
          </div>
        </div>

        {/* Available Jobs */}
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Available Jobs</h2>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-gray-600">No available jobs at the moment</p>
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={async () => {
              console.log('Logout button clicked');
              try {
                console.log('Attempting to sign out...');
                await signOut();
                console.log('Sign out successful, redirecting...');
                window.location.href = '/worker/login';
              } catch (err) {
                console.error('Detailed logout error:', {
                  error: err,
                  message: err instanceof Error ? err.message : String(err),
                  stack: err instanceof Error ? err.stack : undefined
                });
                alert('Logout failed: ' + (err instanceof Error ? err.message : String(err)));
              }
            }}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard; 