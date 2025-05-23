import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '@/server/firebase';
import { useToast } from '@/components/ui/use-toast';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

interface WorkerProfile {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  skills: string[];
  experience: number;
  hourlyRate: number;
  documents: string[];
  status: string;
}

export const WorkerProfile: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState<WorkerProfile | null>(null);
  const [formData, setFormData] = useState<Partial<WorkerProfile>>({});

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = auth.currentUser;
        if (!user) {
          navigate('/worker/login');
          return;
        }

        const workerDoc = await getDoc(doc(db, 'workers', user.uid));
        if (!workerDoc.exists()) {
          throw new Error('Profile not found');
        }

        const data = workerDoc.data() as WorkerProfile;
        setProfile(data);
        setFormData(data);
      } catch (error: any) { // eslint-disable-line
        console.error('Error fetching profile:', error);
        toast({
          title: "Error",
          description: error.message || "Failed to load profile",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const skills = e.target.value.split(',').map(skill => skill.trim());
    setFormData(prev => ({
      ...prev,
      skills
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not authenticated');
      }

      await updateDoc(doc(db, 'workers', user.uid), {
        ...formData,
        updatedAt: new Date().toISOString()
      });

      toast({
        title: "Success",
        description: "Profile updated successfully",
      });

      // Refresh profile data
      const workerDoc = await getDoc(doc(db, 'workers', user.uid));
      if (workerDoc.exists()) {
        setProfile(workerDoc.data() as WorkerProfile);
      }
    } catch (error: any) { // eslint-disable-line
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Upload to Firebase Storage
      const storage = getStorage();
      const path = `${user.uid}/${file.name}`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      const newDocuments = [...(profile?.documents || []), downloadURL];
      await updateDoc(doc(db, 'workers', user.uid), {
        documents: newDocuments,
        updatedAt: new Date().toISOString()
      });

      setProfile(prev => prev ? { ...prev, documents: newDocuments } : null);
      toast({
        title: "Success",
        description: "Document uploaded successfully",
      });
    } catch (error: any) { // eslint-disable-line
      console.error('Error uploading document:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleFileDelete = async (fileUrl: string) => {
    setUploading(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('User not authenticated');
      }
      // Delete from Firebase Storage
      const storage = getStorage();
      const storageRef = ref(storage, fileUrl);
      await deleteObject(storageRef);

      const newDocuments = (profile?.documents || []).filter(doc => doc !== fileUrl);
      await updateDoc(doc(db, 'workers', user.uid), {
        documents: newDocuments,
        updatedAt: new Date().toISOString()
      });
      setProfile(prev => prev ? { ...prev, documents: newDocuments } : null);
      toast({
        title: "Success",
        description: "Document deleted successfully",
      });
    } catch (error: any) { // eslint-disable-line
      console.error('Error deleting document:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete document",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto bg-white rounded-[2.5rem] shadow-2xl p-8">
          <h1 className="text-3xl font-semibold mb-8">Worker Profile</h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName || ''}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName || ''}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={formData.email || ''}
                className="w-full border rounded px-3 py-2 bg-gray-50"
                disabled
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Phone Number</label>
              <input
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber || ''}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Address</label>
              <input
                type="text"
                name="address"
                value={formData.address || ''}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Skills (comma-separated)</label>
              <input
                type="text"
                value={(formData.skills || []).join(', ')}
                onChange={handleSkillsChange}
                className="w-full border rounded px-3 py-2"
                required
                placeholder="e.g. Plumbing, Electrical, Carpentry"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Experience (years)</label>
              <input
                type="number"
                name="experience"
                value={formData.experience || ''}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Hourly Rate (₱)</label>
              <input
                type="number"
                name="hourlyRate"
                value={formData.hourlyRate || ''}
                onChange={handleChange}
                className="w-full border rounded px-3 py-2"
                required
                min="0"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Documents</label>
              <div className="space-y-2">
                {profile?.documents?.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <a href={doc} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                      Document {index + 1}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleFileDelete(doc)}
                      className="text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                ))}
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="w-full"
                  disabled={uploading}
                />
                {uploading && (
                  <p className="text-sm text-gray-500">Uploading document...</p>
                )}
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/worker/dashboard')}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-yellow-400 hover:bg-yellow-500 text-white rounded-lg shadow transition disabled:opacity-60"
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}; 