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
    <section className="flex justify-between items-start mt-[50px] p-10 max-md:flex-col max-md:items-center">
      <h2 className="text-8xl font-bold text-black max-sm:text-7xl">
        Get in touch.
      </h2>

      <div className="flex flex-col gap-5 max-md:items-center">
        <div className="flex flex-col">
          <h3 className="text-xl text-[rgba(255,217,95,1)]">Working Mail</h3>
          <p className="text-xl font-light text-black">project@fixitbro.com</p>
        </div>
        <div className="flex flex-col">
          <h3 className="text-xl text-[rgba(255,217,95,1)]">Office Address</h3>
          <p className="text-xl font-light text-black">
            Claro M. Recto Avenue, Lapasan 9000 Cagayan de Oro City, Philippines
          </p>
        </div>
        <div className="flex flex-col">
          <h3 className="text-xl text-[rgba(255,217,95,1)]">Office Phone</h3>
          <p className="text-xl font-light text-black">+63 912 432 2134</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <div className="flex flex-col gap-[5px]">
          <label className="text-base text-[rgba(30,30,30,1)]">Name</label>
          <p className="text-base text-[rgba(117,117,117,1)]">
            We encourage our team to fearlessly challenge conventions and
            pioneer new paths.
          </p>
          <input
            {...register("firstName")}
            placeholder="First Name"
            className="border text-[rgba(179,179,179,1)] p-2.5 rounded-[5px] border-solid border-[rgba(217,217,217,1)]"
          />
        </div>

        <div className="flex flex-col gap-[5px]">
          <label className="text-base text-[rgba(30,30,30,1)]">Surname</label>
          <input
            {...register("lastName")}
            placeholder="Last Name"
            className="border text-[rgba(179,179,179,1)] p-2.5 rounded-[5px] border-solid border-[rgba(217,217,217,1)]"
          />
        </div>

        <div className="flex flex-col gap-[5px]">
          <label className="text-base text-[rgba(30,30,30,1)]">Email</label>
          <input
            {...register("email")}
            type="email"
            placeholder="You@email.com"
            className="border text-[rgba(179,179,179,1)] p-2.5 rounded-[5px] border-solid border-[rgba(217,217,217,1)]"
          />
        </div>

        <div className="flex flex-col gap-[5px]">
          <label className="text-base text-[rgba(30,30,30,1)]">Message</label>
          <textarea
            {...register("message")}
            placeholder="Hello."
            className="border text-[rgba(179,179,179,1)] p-2.5 rounded-[5px] border-solid border-[rgba(217,217,217,1)] h-20"
          />
        </div>

        <button
          type="submit"
          className="text-neutral-100 text-center bg-[color:var(--sds-color-background-brand-default)] px-5 py-2.5 rounded-[5px] hover:opacity-90 transition-opacity"
        >
          Submit
        </button>
      </form>
    </section>
  );
};
