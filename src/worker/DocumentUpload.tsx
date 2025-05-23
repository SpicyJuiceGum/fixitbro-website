import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkerAuth } from '@/context/WorkerAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { FiUploadCloud } from 'react-icons/fi';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';

const jobTitles = [
  'Carpentry',
  'Technician',
  'Plumbing',
];

export const DocumentUpload: React.FC = () => {
  const { worker, uploadDocument, uploadProfilePicture, error } = useWorkerAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [profilePicPreview, setProfilePicPreview] = useState<string | null>(null);
  const [profilePicFile, setProfilePicFile] = useState<File | null>(null);
  const [isSubmit, setIsSubmit] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    console.log(' this page loads');
    
  }, [])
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

  // Profile picture selection (doesn't upload immediately)
  const handleProfilePictureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    console.log('profile upload')
    if (!file) return;

  
    // Just save the file and preview for later upload
    setProfilePicFile(file);
    setProfilePicPreview(URL.createObjectURL(file));
  }; 
  

  // Document file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'nationalId' | 'nbi' | 'certification') => {
    const file = e.target.files?.[0] || null;
    if (type === 'nationalId') setNationalId(file);
    if (type === 'nbi') setNbiClearance(file);
    if (type === 'certification') setCertification(file);
  };

  // Validate form
  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    // Required fields
    if (!jobTitle) errors.jobTitle = 'Job title is required';
    if (!age) errors.age = 'Age is required';
    if (!dateOfBirth) errors.dateOfBirth = 'Date of birth is required';
    if (!phoneNumber) errors.phoneNumber = 'Phone number is required';
    if (!yearsOfExperience) errors.yearsOfExperience = 'Years of experience is required';
    
    // Required files
    if (!nationalId) errors.nationalId = 'National ID is required';
    if (!nbiClearance) errors.nbiClearance = 'NBI Clearance is required';
    if (!certification) errors.certification = 'Certification is required';
    if (!profilePicFile) errors.profilePic = 'Profile picture is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker) return;
    
    // Validate form before submission
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields and upload all required documents.",
        variant: "destructive",
      });
      return;
    }
    
    setUploading(true);
    setIsSubmit(true);
    
    try {
      // Upload profile picture if selected
      if (profilePicFile) {
        await uploadProfilePicture(profilePicFile);
      }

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
      
      // Navigate to waiting approval page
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
  async function workerUpdateProfessionalInfo(fields: Record<string, any>) { // eslint-disable-line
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
        <div
          className="w-full max-w-3xl bg-white rounded-[2.5rem] shadow-2xl px-16 py-8 flex flex-col gap-8 border border-gray-100"
          style={{ boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.10)' }}
        >
          <h1 className="text-3xl font-semibold text-center mb-2">Professional Information</h1>
          {/* Profile Picture Upload */}
          <div className="flex flex-col items-center">
            <label
              htmlFor="profilePic"
              className={`flex flex-col items-center justify-center w-40 h-40 border-2 border-dashed rounded-xl cursor-pointer hover:bg-yellow-50 transition mb-2 ${formErrors.profilePic ? 'border-red-500' : 'border-yellow-300'}`}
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
                onChange={handleProfilePictureUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
          <form onSubmit={handleSubmit}>
              {/* Professional Info Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-x-8 gap-y-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Job Title/Position</label>
              <select
                className={`w-full border rounded px-3 py-2 bg-white ${formErrors.jobTitle ? 'border-red-500' : ''}`}
                value={jobTitle}
                onChange={e => {
                  setJobTitle(e.target.value);
                  if (formErrors.jobTitle) setFormErrors(prev => ({...prev, jobTitle: ''}));
                }}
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
                className={`w-full border rounded px-3 py-2 ${formErrors.age ? 'border-red-500' : ''}`}
                value={age}
                onChange={e => {
                  setAge(e.target.value === '' ? '' : parseInt(e.target.value));
                  if (formErrors.age) setFormErrors(prev => ({...prev, age: ''}));
                }}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Date of Birth (DD/MM/YYYY)</label>
              <input
                type="text"
                className={`w-full border rounded px-3 py-2 ${formErrors.dateOfBirth ? 'border-red-500' : ''}`}
                value={dateOfBirth}
                onChange={e => {
                  setDateOfBirth(e.target.value);
                  if (formErrors.dateOfBirth) setFormErrors(prev => ({...prev, dateOfBirth: ''}));
                }}
                placeholder="DD/MM/YYYY"
                required
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-sm font-medium mb-1">Mobile/Phone Number</label>
              <input
                type="text"
                className={`w-full border rounded px-3 py-2 ${formErrors.phoneNumber ? 'border-red-500' : ''}`}
                value={phoneNumber}
                onChange={e => {
                  setPhoneNumber(e.target.value);
                  if (formErrors.phoneNumber) setFormErrors(prev => ({...prev, phoneNumber: ''}));
                }}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Years of working experience</label>
              <input
                type="number"
                className={`w-full border rounded px-3 py-2 ${formErrors.yearsOfExperience ? 'border-red-500' : ''}`}
                value={yearsOfExperience}
                onChange={e => {
                  setYearsOfExperience(e.target.value === '' ? '' : parseInt(e.target.value));
                  if (formErrors.yearsOfExperience) setFormErrors(prev => ({...prev, yearsOfExperience: ''}));
                }}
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
              <label className={`flex flex-col items-center border-2 rounded-xl p-6 cursor-pointer hover:border-yellow-400 transition min-h-[160px] ${formErrors.nationalId ? 'border-red-500' : ''}`}>
                <span className="text-3xl mb-2">📇</span>
                <span className="font-semibold">National ID</span>
                <span className="text-xs text-gray-500 mb-2">Front and back side</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={e => {
                    handleFileChange(e, 'nationalId');
                    if (formErrors.nationalId) setFormErrors(prev => ({...prev, nationalId: ''}));
                  }}
                  disabled={uploading}
                />
                {nationalId && <span className="text-green-600 text-xs mt-1">Selected: {nationalId.name}</span>}
              </label>
              {/* NBI Clearance */}
              <label className={`flex flex-col items-center border-2 rounded-xl p-6 cursor-pointer hover:border-yellow-400 transition min-h-[160px] ${formErrors.nbiClearance ? 'border-red-500' : ''}`}>
                <span className="text-3xl mb-2">🪪</span>
                <span className="font-semibold">NBI Clearance</span>
                <span className="text-xs text-gray-500 mb-2">Scanned Copy</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={e => {
                    handleFileChange(e, 'nbi');
                    if (formErrors.nbiClearance) setFormErrors(prev => ({...prev, nbiClearance: ''}));
                  }}
                  disabled={uploading}
                />
                {nbiClearance && <span className="text-green-600 text-xs mt-1">Selected: {nbiClearance.name}</span>}
              </label>
              {/* Certifications */}
              <label className={`flex flex-col items-center border-2 rounded-xl p-6 cursor-pointer hover:border-yellow-400 transition min-h-[160px] ${formErrors.certification ? 'border-red-500' : ''}`}>
                <span className="text-3xl mb-2">🎓</span>
                <span className="font-semibold">Certifications</span>
                <span className="text-xs text-gray-500 mb-2 text-center">TESDA NC (Plumbing, Electrical, Carpentry, Welding) or Other Trade Certifications</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={e => {
                    handleFileChange(e, 'certification');
                    if (formErrors.certification) setFormErrors(prev => ({...prev, certification: ''}));
                  }}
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
            {isSubmit ? 'Submitting...' : 'Submit'}
          </button>
          {error && <div className="text-red-600 text-center mt-2">{error}</div>}
        
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}; 