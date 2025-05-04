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
    <section className="max-w-5xl mx-auto mt-[50px] px-4 mb-16">
      <div className="flex flex-col md:flex-row md:items-start gap-24">
        {/* Left: Title and Form */}
        <div className="flex-1">
          <h2 className="text-7xl font-bold text-black mb-18 text-left">
            Get in touch.
          </h2>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="bg-white rounded-xl shadow-[1px_25px_31px_1px_#00000024] p-8 flex flex-col gap-5"
          >
            <div>
              <label className="text-base text-gray-900">Name</label>
              <p className="text-sm text-gray-400 mb-1">
                We encourage our team to fearlessly challenge conventions and pioneer new paths.
              </p>
              <input
                {...register("firstName")}
                placeholder="First Name"
                className="border text-gray-400 p-2.5 rounded-md border-gray-200 w-full mb-2"
              />
            </div>
            <div>
              <label className="text-base text-gray-900">Surname</label>
              <input
                {...register("lastName")}
                placeholder="Last Name"
                className="border text-gray-400 p-2.5 rounded-md border-gray-200 w-full"
              />
            </div>
            <div>
              <label className="text-base text-gray-900">Email</label>
              <input
                {...register("email")}
                type="email"
                placeholder="You@email.com"
                className="border text-gray-400 p-2.5 rounded-md border-gray-200 w-full"
              />
            </div>
            <div>
              <label className="text-base text-gray-900">Message</label>
              <textarea
                {...register("message")}
                placeholder="Hello."
                className="border text-gray-400 p-2.5 rounded-md border-gray-200 w-full h-20"
              />
            </div>
            <button
              type="submit"
              className="bg-black text-white py-2.5 rounded-md mt-2"
            >
              Submit
            </button>
          </form>
        </div>
        {/* Right: Contact Info */}
        <div className="flex flex-col gap-8 min-w-[220px] md:pt-44">
          <div>
            <h3 className="text-lg text-[#FFD95F] font-semibold">Working Mail</h3>
            <p className="text-base text-black">project@fixitbro.com</p>
          </div>
          <div>
            <h3 className="text-lg text-[#FFD95F] font-semibold">Office Address</h3>
            <p className="text-base text-black">
              Claro M. Recto Avenue, Lapasan<br />
              9000 Cagayan de Oro City, Philippines
            </p>
          </div>
          <div>
            <h3 className="text-lg text-[#FFD95F] font-semibold">Office Phone</h3>
            <p className="text-base text-black">+63 912 432 2134</p>
          </div>
        </div>
      </div>
    </section>
  );
};
