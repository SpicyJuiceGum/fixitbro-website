import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const About: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow w-[1920px] h-[2565px] relative bg-white overflow-hidden">
        <div className="w-[1920px] px-96 py-24 left-0 top-[2139px] absolute bg-lime-50 inline-flex justify-start items-start gap-8">
            <div className="w-[502px] h-60 relative overflow-hidden">
                <div className="w-96 h-5 left-0 top-[143px] absolute justify-start text-black text-sm font-normal font-['Inter'] leading-tight">© 2025 FixItBro. All rights reserved</div>
                <div className="left-0 top-[87px] absolute inline-flex flex-col justify-start items-start gap-3 overflow-hidden">
                    <div className="inline-flex justify-start items-center gap-6 overflow-hidden">
                        <div className="justify-start text-black text-base font-medium font-['Inter'] leading-normal">About</div>
                        <div className="justify-start text-black text-base font-medium font-['Inter'] leading-normal">Features</div>
                        <div className="justify-start text-black text-base font-medium font-['Inter'] leading-normal">Careers</div>
                        <div className="justify-start text-black text-base font-medium font-['Inter'] leading-normal">Help</div>
                        <div className="justify-start text-black text-base font-medium font-['Inter'] leading-normal">Privacy Policy</div>
                    </div>
                </div>
                <img className="w-28 h-14 left-[-4px] top-[48px] absolute" src="https://placehold.co/116x57" />
            </div>
        </div>
        <div className="w-[550px] h-80 py-6 left-[685px] top-[1660px] absolute bg-amber-300 rounded-[51px] inline-flex flex-col justify-start items-center gap-4">
            <div className="w-44 h-20 text-center justify-center text-black text-6xl font-bold font-['Inter'] leading-[64px]">5%</div>
            <div className="w-52 h-2 justify-end text-black text-base font-light font-['Inter'] leading-none">Revenue & Service Fees</div>
            <div className="w-[473px] h-24 justify-center text-black text-base font-normal font-['Inter'] leading-none">To keep the platform running and improve our services, FixItBro takes a small percentage from each transaction. This helps us maintain our system, provide support, and expand our reach.</div>
        </div>
        <div className="left-[400px] top-[1329px] absolute inline-flex justify-start items-center gap-24">
            <div className="w-[455px] h-28 text-center justify-center text-black text-6xl font-black font-['Inter'] leading-[64px]">Our Mission</div>
            <div className="w-[573px] h-16 text-right justify-center text-black text-xl font-light font-['Inter'] leading-snug">We aim to bridge the gap between skilled professionals and homeowners in need of reliable repairs. By providing an easy-to-use platform, we connect users with trusted carpenters, technicians, and plumbers ensuring quality service at fair pricing.</div>
        </div>
        <div className="w-64 left-[832px] top-[1043px] absolute inline-flex justify-start items-center gap-16">
            <img className="w-20 h-24" src="https://placehold.co/88x97" />
            <img className="w-28 h-28" src="https://placehold.co/119x119" />
        </div>
        <div className="w-[550px] h-52 left-[685px] top-[320px] absolute inline-flex flex-col justify-start items-center gap-11">
            <div className="self-stretch h-20 text-center justify-center text-black text-6xl font-black font-['Inter'] leading-[64px]">Meet Our Team</div>
            <div className="w-[499px] h-16 text-center justify-center text-black text-lg font-light font-['Inter'] leading-none">FixItBro was founded by a group of Computer Engineering students from the University of Science and Technology of Southern Philippines. As part of our academic journey, we were challenged to identify real-world problems and create a digital solution that benefits both users and service providers.</div>
            <img className="w-[1120px] h-[456px] rounded-[59px]" src="https://placehold.co/1120x456" />
        </div>
        <div className="w-[1920px] h-44 left-0 top-0 absolute">
            <div className="w-[1982px] h-44 left-[-41.99px] top-0 absolute bg-white shadow-[0px_21px_46px_0px_rgba(0,0,0,0.10)] shadow-[0px_83px_83px_0px_rgba(0,0,0,0.09)] shadow-[0px_186px_112px_0px_rgba(0,0,0,0.05)] shadow-[0px_331px_132px_0px_rgba(0,0,0,0.01)] shadow-[0px_517px_145px_0px_rgba(0,0,0,0.00)]" />
            <div data-state="Inactive" className="w-48 h-16 left-[1520px] top-[64px] absolute">
                <div className="w-48 h-16 left-0 top-0 absolute bg-gray-600 rounded-[65px]" />
                <div className="w-36 h-14 left-[10px] top-[7px] absolute text-center justify-center text-white text-xl font-normal font-['Inter']">Work with Us</div>
            </div>
            <div className="w-4 h-4 left-[1746px] top-[89px] absolute overflow-hidden">
                <div className="w-3.5 h-2 left-[2.25px] top-[10.50px] absolute bg-zinc-700" />
                <div className="w-2 h-2 left-[4.50px] top-0 absolute bg-zinc-700" />
            </div>
            <div className="w-9 h-9 left-[1737px] top-[81px] absolute bg-white/0 rounded-full border border-zinc-700" />
            <div className="left-[703px] top-[78px] absolute inline-flex justify-start items-center gap-12">
                <div data-state="Inactive" className="w-28 h-11 relative">
                    <div className="w-28 h-11 left-0 top-0 absolute text-center justify-center text-Text-Default-Secondary text-base font-normal font-['Inter']">Our Services</div>
                    <img className="w-3 h-3 left-[120.39px] top-[24.41px] absolute origin-top-left rotate-[143.46deg]" src="https://placehold.co/12x12" />
                </div>
                <div data-state="Inactive" className="w-16 h-11 relative">
                    <div className="w-20 h-11 left-[-7.68px] top-0 absolute text-center justify-center text-Text-Default-Secondary text-base font-normal font-['Inter']">Reviews</div>
                </div>
                <div data-state="Hover" className="w-16 h-11 relative">
                    <div className="w-20 h-11 left-0 top-0 absolute text-center justify-center text-black text-base font-normal font-['Inter']">About us</div>
                </div>
                <div data-state="Inactive" className="w-24 h-11 relative">
                    <div className="w-24 h-11 left-0 top-0 absolute text-center justify-center text-Text-Default-Secondary text-base font-normal font-['Inter']">Dashboard</div>
                </div>
            </div>
            <img className="w-48 h-24 left-[85px] top-[51px] absolute" src="https://placehold.co/196x96" />
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default About;
