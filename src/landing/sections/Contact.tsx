import React from "react";
import { useForm } from "react-hook-form";

interface ContactFormData {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
}

export const Contact = () => {
  const { register, handleSubmit } = useForm<ContactFormData>();

  const onSubmit = (data: ContactFormData) => {
    console.log(data);
    // Handle form submission
  };

  return (
    <section className="max-w-5xl mx-auto mt-[50px] px-4 mb-16 rounded-[40px]">
      <div className="flex flex-col items-center md:items-center md:justify-center gap-2 rounded-[40px]">
        {/* Title and Form */}
        <h2 className="text-4xl font-bold text-black mb-0 text-center">
          Get in touch.
        </h2>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-[#495E57] rounded-[40px] shadow-[1px_25px_31px_1px_#00000024] p-8 flex flex-col gap-2 max-w-lg w-full text-white"
        >
          <p className="text-sm text-gray-200 mb-3">
            We encourage our team to fearlessly challenge conventions and pioneer new paths.
          </p>
          <div className="flex gap-2">
            <div className="w-1/2">
              <label className="text-base text-white">Name</label>
              <input
                {...register("firstName")}
                placeholder="First Name"
                className="border bg-[#5d6d6a] text-white placeholder-gray-300 p-2.5 rounded-[40px] border-gray-400 w-full mb-2 focus:ring-2 focus:ring-[#FFD95F]"
              />
            </div>
            <div className="w-1/2">
              <label className="text-base text-white">Surname</label>
              <input
                {...register("lastName")}
                placeholder="Last Name"
                className="border bg-[#5d6d6a] text-white placeholder-gray-300 p-2.5 rounded-[40px] border-gray-400 w-full focus:ring-2 focus:ring-[#FFD95F]"
              />
            </div>
          </div>
          <div>
            <label className="text-base text-white">Email</label>
            <input
              {...register("email")}
              type="email"
              placeholder="You@email.com"
              className="border bg-[#5d6d6a] text-white placeholder-gray-300 p-2.5 rounded-[40px] border-gray-400 w-full focus:ring-2 focus:ring-[#FFD95F]"
            />
          </div>
          <div>
            <label className="text-base text-white">Message</label>
            <textarea
              {...register("message")}
              placeholder="Hello."
              className="border bg-[#5d6d6a] text-white placeholder-gray-300 p-2.5 rounded-[40px] border-gray-400 w-full h-20 focus:ring-2 focus:ring-[#FFD95F]"
            />
          </div>
          <button
            type="submit"
            className="bg-[#FFD95F] text-black py-2.5 mt-2 font-bold hover:bg-opacity-90 transition-colors rounded-[40px]"
          >
            Submit
          </button>
        </form>
      </div>
    </section>
  );
};
