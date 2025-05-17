import React, { useState } from 'react';
import { useWorkerAuth } from '@/context/WorkerAuthContext';

export const WorkerLoginForm: React.FC = () => {
  const { login, error } = useWorkerAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      window.location.href = '/worker/documents';
    } catch (err) {
      // error handled by context
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-sm mx-auto mt-20 p-8 bg-white rounded-2xl shadow-lg border border-gray-100">
      <h2 className="text-2xl font-bold mb-6 text-center">Worker Login</h2>
      {error && <div className="mb-4 text-red-600 text-center">{error}</div>}
      <input
        type="email"
        placeholder="Email"
        className="w-full mb-4 p-3 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-300"
        value={email}
        onChange={e => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        className="w-full mb-6 p-3 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-300"
        value={password}
        onChange={e => setPassword(e.target.value)}
        required
      />
      <button type="submit" className="w-full bg-yellow-400 hover:bg-yellow-500 text-white py-3 rounded-xl font-bold text-lg transition">
        Login
      </button>
    </form>
  );
}; 