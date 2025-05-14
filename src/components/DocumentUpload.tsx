import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';

const DocumentUpload: React.FC = () => {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // TODO: Implement file upload logic
      toast({
        title: "Success",
        description: `${type} uploaded successfully. Waiting for admin verification.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload document. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-6">Document Verification</h1>
        <p className="text-gray-600 mb-6">
          Please upload the following documents for verification. Your account will be reviewed by an admin.
        </p>

        <div className="space-y-6">
          <div className="border rounded-lg p-4">
            <h2 className="font-semibold mb-2">NBI Clearance</h2>
            <input
              type="file"
              onChange={(e) => handleFileUpload(e, 'NBI Clearance')}
              disabled={isUploading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <div className="border rounded-lg p-4">
            <h2 className="font-semibold mb-2">Valid ID</h2>
            <input
              type="file"
              onChange={(e) => handleFileUpload(e, 'Valid ID')}
              disabled={isUploading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <div className="border rounded-lg p-4">
            <h2 className="font-semibold mb-2">Certification (if any)</h2>
            <input
              type="file"
              onChange={(e) => handleFileUpload(e, 'Certification')}
              disabled={isUploading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>
        </div>

        <div className="mt-6 text-sm text-gray-500">
          <p>Note: Your documents will be reviewed by our admin team. You will be notified once verified.</p>
        </div>
      </div>
    </div>
  );
};

export default DocumentUpload; 