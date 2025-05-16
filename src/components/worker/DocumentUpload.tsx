import React, { useState } from 'react';
import { useWorkerAuth } from '@/context/WorkerAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { FiUploadCloud } from 'react-icons/fi';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import { useNavigate } from 'react-router-dom';

const jobTitles = [
  'Carpentry',
  'Technician',
  'Plumbing',
];

export const DocumentUpload: React.FC = () => {
  const { worker, uploadDocument, uploadProfilePicture, error } = useWorkerAuth();
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null);
  const [selectedProfilePic, setSelectedProfilePic] = useState<File | null>(null);
  const navigate = useNavigate();

  // Professional info state
  const [jobTitle, setJobTitle] = useState(worker?.jobTitle || '');
  const [age, setAge] = useState(worker?.age ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(worker?.dateOfBirth || '');
  const [phoneNumber, setPhoneNumber] = useState(worker?.phoneNumber || '');
  const [yearsOfExperience, setYearsOfExperience] = useState(worker?.yearsOfExperience ?? '');

  // Document upload state
  const [nationalId, setNationalId] = useState<File | null>(null);
  const [nbiClearance, setNbiClearance] = useState<File | null>(null);
  const [certification, setCertification] = useState<File | null>(null);

  // Profile picture upload
  const handleProfilePictureSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfilePicPreview(URL.createObjectURL(file));
    setSelectedProfilePic(file);
  };

  const handleProfilePictureUpload = async () => {
    if (!selectedProfilePic) return;
    try {
      setUploading(true);
      await uploadProfilePicture(selectedProfilePic);
      toast({
        title: "Success",
        description: "Profile picture uploaded successfully!",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to upload profile picture. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  // Document file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'nationalId' | 'nbi' | 'certification') => {
    const file = e.target.files?.[0] || null;
    if (type === 'nationalId') setNationalId(file);
    if (type === 'nbi') setNbiClearance(file);
    if (type === 'certification') setCertification(file);
  };

  // Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker) return;
    setUploading(true);
    try {
      // Update professional info in backend
      await workerUpdateProfessionalInfo({
        jobTitle,
        age,
        dateOfBirth,
        phoneNumber,
        yearsOfExperience,
      });
      // Upload documents if selected
      if (nationalId) await uploadDocument(nationalId, 'validId');
      if (nbiClearance) await uploadDocument(nbiClearance, 'nbi');
      if (certification) await uploadDocument(certification, 'certification');
      toast({
        title: "Success",
        description: "Information and documents submitted successfully!",
      });
      navigate('/worker/waiting-approval');
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to submit. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  // Helper to update professional info in backend (Firestore)
  async function workerUpdateProfessionalInfo(fields: Record<string, any>) {
    const { db } = await import('@/server/firebase');
    const { doc, updateDoc } = await import('firebase/firestore');
    await updateDoc(doc(db, 'workers', worker!.id), {
      ...fields,
      updatedAt: new Date(),
    });
  }

  if (!worker) {
    return <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      <Navbar />
      <main className="flex-grow flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Please log in to upload documents</h2>
          <p className="text-gray-600">You need to be logged in to access this page.</p>
        </div>
      </main>
      <Footer />
    </div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      <Navbar />
      <main className="flex-grow flex items-center justify-center py-8">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-3xl bg-white rounded-[2.5rem] shadow-2xl px-16 py-8 flex flex-col gap-8 border border-gray-100"
          style={{ boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.10)' }}
        >
          <h1 className="text-3xl font-semibold text-center mb-2">Professional Information</h1>
          {/* Profile Picture Upload */}
          <div className="flex flex-col items-center mb-6">
            <label
              htmlFor="profilePic"
              className="flex flex-col items-center justify-center w-40 h-40 border-2 border-dashed border-yellow-300 rounded-xl cursor-pointer hover:bg-yellow-50 transition mb-2"
            >
              {profilePicPreview ? (
                <img src={profilePicPreview} alt="Profile Preview" className="w-full h-full object-cover rounded-xl" />
              ) : (
                <>
                  <FiUploadCloud className="text-4xl text-gray-400 mb-2" />
                  <span className="text-xs text-gray-500 text-center px-2">Choose a nice & professional picture to get more clients.</span>
                </>
              )}
              <input
                id="profilePic"
                type="file"
                accept="image/*"
                onChange={handleProfilePictureSelect}
                className="hidden"
                disabled={uploading}
              />
            </label>
            {selectedProfilePic && (
              <button
                type="button"
                onClick={handleProfilePictureUpload}
                disabled={uploading}
                className="px-4 py-2 bg-yellow-400 text-white rounded-lg hover:bg-yellow-500 disabled:opacity-50"
              >
                {uploading ? 'Uploading...' : 'Upload Profile Picture'}
              </button>
            )}
          </div>
          {/* Professional Info Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-x-8 gap-y-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Job Title/Position</label>
              <select
                className="w-full border rounded px-3 py-2 bg-white"
                value={jobTitle}
                onChange={e => setJobTitle(e.target.value)}
                required
              >
                <option value="" disabled>Select</option>
                {jobTitles.map(title => (
                  <option key={title} value={title}>{title}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-1">
              <label className="block text-sm font-medium mb-1">Age</label>
              <input
                type="number"
                className="w-full border rounded px-3 py-2"
                value={age}
                onChange={e => setAge(e.target.value === '' ? '' : parseInt(e.target.value))}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Date of Birth (DD/MM/YYYY)</label>
              <input
                type="text"
                className="w-full border rounded px-3 py-2"
                value={dateOfBirth}
                onChange={e => setDateOfBirth(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-sm font-medium mb-1">Mobile/Phone Number</label>
              <input
                type="text"
                className="w-full border rounded px-3 py-2"
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Years of working experience</label>
              <input
                type="number"
                className="w-full border rounded px-3 py-2"
                value={yearsOfExperience}
                onChange={e => setYearsOfExperience(e.target.value === '' ? '' : parseInt(e.target.value))}
                required
              />
            </div>
          </div>
          {/* Divider */}
          <div className="my-2">
            <hr />
          </div>
          {/* Document Upload Cards */}
          <div>
            <h2 className="font-semibold text-lg mb-1">Select document type for verification</h2>
            <p className="text-xs text-gray-500 mb-4">Valid government issued document</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* National ID */}
              <label className="flex flex-col items-center border-2 rounded-xl p-6 cursor-pointer hover:border-yellow-400 transition min-h-[160px]">
                <span className="text-3xl mb-2">📇</span>
                <span className="font-semibold">National ID</span>
                <span className="text-xs text-gray-500 mb-2">Front and back side</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={e => handleFileChange(e, 'nationalId')}
                  disabled={uploading}
                />
                {nationalId && <span className="text-green-600 text-xs mt-1">Selected: {nationalId.name}</span>}
              </label>
              {/* NBI Clearance */}
              <label className="flex flex-col items-center border-2 rounded-xl p-6 cursor-pointer hover:border-yellow-400 transition min-h-[160px]">
                <span className="text-3xl mb-2">🪪</span>
                <span className="font-semibold">NBI Clearance</span>
                <span className="text-xs text-gray-500 mb-2">Scanned Copy</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={e => handleFileChange(e, 'nbi')}
                  disabled={uploading}
                />
                {nbiClearance && <span className="text-green-600 text-xs mt-1">Selected: {nbiClearance.name}</span>}
              </label>
              {/* Certifications */}
              <label className="flex flex-col items-center border-2 rounded-xl p-6 cursor-pointer hover:border-yellow-400 transition min-h-[160px]">
                <span className="text-3xl mb-2">🎓</span>
                <span className="font-semibold">Certifications</span>
                <span className="text-xs text-gray-500 mb-2 text-center">TESDA NC (Plumbing, Electrical, Carpentry, Welding) or Other Trade Certifications</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={e => handleFileChange(e, 'certification')}
                  disabled={uploading}
                />
                {certification && <span className="text-green-600 text-xs mt-1">Selected: {certification.name}</span>}
              </label>
            </div>
          </div>
          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-white font-bold text-lg shadow transition disabled:opacity-60 mt-2"
            disabled={uploading}
          >
            {uploading ? 'Submitting...' : 'Submit'}
          </button>
          {error && <div className="text-red-600 text-center mt-2">{error}</div>}
        </form>
      </main>
      <Footer />
    </div>
  );
}; 