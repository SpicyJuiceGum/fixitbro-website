import React from 'react';

const LoadingPage: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-yellow-100 to-gray-100">
    <div className="flex flex-col items-center">
      <svg className="animate-spin h-16 w-16 text-yellow-500 mb-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
      </svg>
      <h2 className="text-2xl font-bold text-gray-700 mb-2">Loading...</h2>
      <p className="text-gray-500 text-center max-w-xs">Please wait while we prepare your experience.</p>
    </div>
  </div>
);

export default LoadingPage; 