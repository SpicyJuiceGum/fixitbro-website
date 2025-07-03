import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";

const About = () => {
  return (
    <div className="w-full bg-white text-black">
      <Navbar />
      <main className="px-4 md:px-16 lg:px-32 py-16 space-y-32 pt-120">
        {/* Revenue Section */}
        <section className="max-w-3xl mx-auto">
          <div className="bg-amber-300 rounded-[24px] p-10 text-center space-y-6 shadow-2xl">
            <h3 className="text-6xl font-bold text-black">5%</h3>
            <p className="text-lg font-light text-black">
              Revenue & Service Fees
            </p>
            <p className="text-lg font-normal text-black">
              To keep the platform running and improve our services, FixItBro takes
              a small percentage from each transaction. This helps us maintain our
              system, provide support, and expand our reach.
            </p>
          </div>
        </section>

        {/* Our Mission */}
        <section className="max-w-5xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 bg-white p-10">
            <div className="lg:w-1/3">
              <h2 className="text-4xl font-black text-black">
                Our Mission
              </h2>
            </div>
            <div className="lg:w-2/3">
              <p className="text-xl text-gray-700 font-light text-justify">
                We aim to bridge the gap between skilled blue collar workers and homeowners
                in need of reliable repairs. By providing an easy-to-use platform, we
                connect users with trusted carpenters, technicians, and plumbers
                ensuring quality service at fair pricing.
              </p>
            </div>
          </div>
        </section>

        {/* Our Vision */}
        <section className="max-w-5xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-16 bg-white p-10">
            <div className="lg:w-2/3">
              <p className="text-xl text-gray-700 font-light text-justify">
                To become the leading platform for home repair services in Cagayan De Oro City, 
                empowering skilled blue collar workers and making quality home maintenance accessible 
                to every subdivision households. We envision a future where finding reliable repair services 
                is as simple as a few clicks, creating a community of trusted service providers 
                and satisfied homeowners.
              </p>
            </div>
            <div className="lg:w-1/3">
              <h2 className="text-4xl font-black text-black">
                Our Vision
              </h2>
            </div>
          </div>
        </section>

        {/* Meet Our Team */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
            <div className="w-20 h-1 bg-amber-500 mx-auto"></div>
            <p className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto">
              The passionate individuals behind FixItBro who work tirelessly to connect you with the best service professionals.
            </p>
          </div>
          
          <div className="flex flex-nowrap justify-center gap-4 max-w-full overflow-x-auto py-4 px-2">
            {/* Team Member 1 */}
            <div className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="h-64 bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center">
                <svg className="h-32 w-32 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path>
                </svg>
              </div>
              <div className="p-6">
                <h3 className="text-base font-bold text-gray-900 whitespace-nowrap overflow-hidden text-ellipsis">John Caleb Restituto</h3>
                <p className="text-amber-600 font-medium">Project Manager</p>
                <p className="mt-3 text-gray-600">Leading the team with vision and strategy to deliver exceptional service.</p>
              </div>
            </div>

            {/* Team Member 2 */}
            <div className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="h-64 bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center">
                <svg className="h-32 w-32 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path>
                </svg>
              </div>
              <div className="p-6">
                <h3 className="text-base font-bold text-gray-900 whitespace-nowrap overflow-hidden text-ellipsis">Miguel Cecelio Elican</h3>
                <p className="text-amber-600 font-medium">Lead Researcher</p>
                <p className="mt-3 text-gray-600">Ensuring our platform is built on solid research and user insights.</p>
              </div>
            </div>

            {/* Team Member 3 */}
            <div className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="h-64 bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center">
                <svg className="h-32 w-32 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path>
                </svg>
              </div>
              <div className="p-6">
                <h3 className="text-base font-bold text-gray-900 whitespace-nowrap overflow-hidden text-ellipsis">Nino Renzonald Driz</h3>
                <p className="text-amber-600 font-medium">UX Researcher</p>
                <p className="mt-3 text-gray-600">Focused on creating seamless user experiences through in-depth research.</p>
              </div>
            </div>

            {/* Team Member 4 */}
            <div className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="h-64 bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center">
                <svg className="h-32 w-32 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path>
                </svg>
              </div>
              <div className="p-6">
                <h3 className="text-base font-bold text-gray-900 whitespace-nowrap overflow-hidden text-ellipsis">Cristian Dave Gulay</h3>
                <p className="text-amber-600 font-medium">Lead Developer</p>
                <p className="mt-3 text-gray-600">Building robust and scalable solutions to power our platform.</p>
              </div>
            </div>

            {/* Team Member 5 */}
            <div className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="h-64 bg-gradient-to-r from-amber-400 to-yellow-500 flex items-center justify-center">
                <svg className="h-32 w-32 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path>
                </svg>
              </div>
              <div className="p-6">
                <h3 className="text-base font-bold text-gray-900 whitespace-nowrap overflow-hidden text-ellipsis">Rhiane Miguel Dalumpines</h3>
                <p className="text-amber-600 font-medium">Full Stack Developer</p>
                <p className="mt-3 text-gray-600">Crafting beautiful and functional interfaces for our users.</p>
              </div>
            </div>


          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default About;
