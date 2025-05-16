import React, { useState } from "react";
import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import { Link } from "react-router-dom";

const WorkerApplication: React.FC = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1: Basic Information
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    // Step 2: Personal Information
    profilePicture: null as File | null,
    jobTitle: "",
    age: "",
    dateOfBirth: "",
    phoneNumber: "",
    yearsOfExperience: "",
    nationalIdFront: null as File | null,
    nationalIdBack: null as File | null,
    nbiClearance: null as File | null,
    tesdaCertification: null as File | null,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
    } else {
      // Handle final form submission
      console.log("Form submitted:", formData);
    }
  };

  const jobTitles = [
    "Carpentry",
    "Technician",
    "Plumbing",
    "Electrical",
    "HVAC",
    "General Handyman"
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="z-10">
        <Navbar />
      </div>
      <section className="flex-grow flex items-center justify-center py-12 px-4 bg-white">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-8">
          <div className="flex justify-between mb-8">
            <div className={`flex-1 h-1 ${step >= 1 ? 'bg-[#FFD95F]' : 'bg-gray-200'}`}></div>
            <div className={`flex-1 h-1 mx-2 ${step >= 2 ? 'bg-[#FFD95F]' : 'bg-gray-200'}`}></div>
          </div>

          <h1 className="text-3xl font-bold text-center mb-2">
            {step === 1 ? "Create Your Account" : "Personal Information"}
          </h1>
          <p className="text-base text-center mb-8">
            {step === 1 
              ? "Already have an account? " 
              : "Please provide your personal and professional details"}
            {step === 1 && <Link to="/worker-login" className="underline font-medium">Log in</Link>}
          </p>

          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
            {step === 1 ? (
              <>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <label htmlFor="firstName" className="block text-gray-700 text-base mb-1">Given Name</label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                      required
                    />
                  </div>
                  <div className="flex-1">
                    <label htmlFor="lastName" className="block text-gray-700 text-base mb-1">Last Name</label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-gray-700 text-base mb-1">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                    required
                  />
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <label htmlFor="password" className="block text-gray-700 text-base mb-1">Password</label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                      required
                    />
                  </div>
                  <div className="flex-1">
                    <label htmlFor="confirmPassword" className="block text-gray-700 text-base mb-1">Confirm Password</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                      required
                    />
                  </div>
                </div>
                <div className="text-gray-500 text-sm mb-2">Use 8 or more characters with a mix of letters, numbers & symbols</div>
              </>
            ) : (
              <>
                <div className="flex flex-col items-center mb-6">
                  <label htmlFor="profilePicture" className="block text-gray-700 text-base mb-2">Profile Picture</label>
                  <div className="w-32 h-32 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                    {formData.profilePicture ? (
                      <img 
                        src={URL.createObjectURL(formData.profilePicture)} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    )}
                  </div>
                  <input
                    type="file"
                    id="profilePicture"
                    name="profilePicture"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="mt-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="jobTitle" className="block text-gray-700 text-base mb-1">Job Title</label>
                  <select
                    id="jobTitle"
                    name="jobTitle"
                    value={formData.jobTitle}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                    required
                  >
                    <option value="">Select your job title</option>
                    {jobTitles.map((title) => (
                      <option key={title} value={title}>{title}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <label htmlFor="age" className="block text-gray-700 text-base mb-1">Age</label>
                    <input
                      type="number"
                      id="age"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                      required
                    />
                  </div>
                  <div className="flex-1">
                    <label htmlFor="dateOfBirth" className="block text-gray-700 text-base mb-1">Date of Birth</label>
                    <input
                      type="date"
                      id="dateOfBirth"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phoneNumber" className="block text-gray-700 text-base mb-1">Phone Number</label>
                  <input
                    type="tel"
                    id="phoneNumber"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="yearsOfExperience" className="block text-gray-700 text-base mb-1">Years of Experience</label>
                  <input
                    type="number"
                    id="yearsOfExperience"
                    name="yearsOfExperience"
                    value={formData.yearsOfExperience}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                    required
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Required Documents</h3>
                  
                  <div>
                    <label htmlFor="nationalIdFront" className="block text-gray-700 text-base mb-1">National ID (Front)</label>
                    <input
                      type="file"
                      id="nationalIdFront"
                      name="nationalIdFront"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="nationalIdBack" className="block text-gray-700 text-base mb-1">National ID (Back)</label>
                    <input
                      type="file"
                      id="nationalIdBack"
                      name="nationalIdBack"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="nbiClearance" className="block text-gray-700 text-base mb-1">NBI Clearance</label>
                    <input
                      type="file"
                      id="nbiClearance"
                      name="nbiClearance"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="tesdaCertification" className="block text-gray-700 text-base mb-1">TESDA Certification</label>
                    <input
                      type="file"
                      id="tesdaCertification"
                      name="tesdaCertification"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div className="flex gap-4 mt-4">
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 bg-gray-200 text-black rounded-full py-3 text-base font-medium hover:bg-gray-300 transition-colors"
                >
                  Back
                </button>
              )}
              <button
                type="submit"
                className={`flex-1 bg-[#FFD95F] text-black rounded-full py-3 text-base font-medium hover:bg-opacity-90 transition-colors`}
              >
                {step === 1 ? "Continue" : "Submit Application"}
              </button>
            </div>
          </form>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default WorkerApplication; 