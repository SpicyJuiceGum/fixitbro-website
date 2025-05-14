import React, { useState } from 'react';
import { useWorkerAuth } from '@/context/WorkerAuthContext';

export const DocumentUpload: React.FC = () => {
  const { worker, uploadDocument, uploadProfilePicture, error } = useWorkerAuth();
  const [uploading, setUploading] = useState(false);

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'nbi' | 'validId' | 'certification') => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      await uploadDocument(file, type);
      alert(`${type.toUpperCase()} uploaded successfully!`);
    } catch (err) {
      console.error('Document upload failed:', err);
      alert('Failed to upload document. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      await uploadProfilePicture(file);
      alert('Profile picture uploaded successfully!');
    } catch (err) {
      console.error('Profile picture upload failed:', err);
      alert('Failed to upload profile picture. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (!worker) {
    return <div>Please log in to upload documents.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Upload Documents</h2>
      {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{error}</div>}

      <div className="space-y-6">
        {/* Profile Picture Upload */}
        <div>
          <h3 className="text-lg font-medium mb-2">Profile Picture</h3>
          <input
            type="file"
            accept="image/*"
            onChange={handleProfilePictureUpload}
            disabled={uploading}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
        </div>

        {/* NBI Clearance Upload */}
        <div>
          <h3 className="text-lg font-medium mb-2">NBI Clearance (Required)</h3>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => handleDocumentUpload(e, 'nbi')}
            disabled={uploading}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
        </div>

        {/* Valid ID Upload */}
        <div>
          <h3 className="text-lg font-medium mb-2">Valid ID (Required)</h3>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => handleDocumentUpload(e, 'validId')}
            disabled={uploading}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
        </div>

        {/* Certifications Upload */}
        <div>
          <h3 className="text-lg font-medium mb-2">Certifications (Optional)</h3>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => handleDocumentUpload(e, 'certification')}
            disabled={uploading}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
          <p className="mt-1 text-sm text-gray-500">
            Upload TESDA or other trade certifications if available
          </p>
        </div>

        {uploading && (
          <div className="text-center text-gray-600">
            Uploading... Please wait.
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 rounded-md">
          <h4 className="font-medium text-blue-800">Status: {worker.status}</h4>
          <p className="text-sm text-blue-600 mt-1">
            Your documents are being reviewed. You will be notified once the verification is complete.
          </p>
        </div>
      </div>
    </div>
  );
}; 