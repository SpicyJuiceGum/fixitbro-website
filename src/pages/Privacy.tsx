
import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const Privacy = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow px-5 py-16 bg-white">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
          <p className="text-gray-600 mb-8">Last updated: April 28, 2024</p>
          
          <div className="prose prose-lg max-w-none">
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-4">Introduction</h2>
              <p className="mb-4">
                FixItBro ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how your personal information is collected, used, and disclosed by FixItBro.
              </p>
              <p>
                This Privacy Policy applies to our website, and its associated subdomains (collectively, our "Service"). By accessing or using our Service, you signify that you have read, understood, and agree to our collection, storage, use, and disclosure of your personal information as described in this Privacy Policy.
              </p>
            </section>
            
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-4">Information We Collect</h2>
              <p className="mb-4">
                We collect information from you when you register on our website, place an order, subscribe to a newsletter, respond to a survey, fill out a form, or otherwise communicate with us. The information you provide may include:
              </p>
              <ul className="list-disc ml-6 mb-4">
                <li>Personal Information: Name, email address, mailing address, phone number</li>
                <li>Booking Information: Service details, appointment preferences, property information</li>
                <li>Payment Information: Credit card details, billing address (note that payment processing is handled by secure third-party payment processors)</li>
                <li>Communication Data: Messages, emails, or other communications between you and us</li>
              </ul>
              <p>
                We also automatically collect certain information when you visit, use or navigate our website. This information may include device information, IP address, browser type, referring/exit pages, operating system, date/time stamp, and clickstream data.
              </p>
            </section>
            
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-4">How We Use Your Information</h2>
              <p className="mb-4">We use the information we collect in various ways, including to:</p>
              <ul className="list-disc ml-6">
                <li>Provide, operate, and maintain our website</li>
                <li>Process and complete transactions</li>
                <li>Send confirmation emails and appointment reminders</li>
                <li>Improve, personalize, and expand our website and services</li>
                <li>Understand and analyze how you use our website</li>
                <li>Develop new products, services, features, and functionality</li>
                <li>Communicate with you about promotions, updates, and other information related to our services</li>
                <li>Process your requests and prevent fraud</li>
              </ul>
            </section>
            
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-4">Sharing Your Information</h2>
              <p className="mb-4">We may share your information with third parties in the following situations:</p>
              <ul className="list-disc ml-6">
                <li>With service providers who perform services for us</li>
                <li>With professional contractors assigned to perform your requested services</li>
                <li>To comply with legal obligations</li>
                <li>To protect and defend our rights and property</li>
                <li>With your consent or at your direction</li>
              </ul>
              <p>
                We do not sell, trade, or otherwise transfer your personally identifiable information to third parties for marketing purposes.
              </p>
            </section>
            
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-4">Cookies and Tracking Technologies</h2>
              <p>
                We use cookies and similar tracking technologies to track activity on our website and hold certain information. Cookies are files with a small amount of data which may include an anonymous unique identifier. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
              </p>
            </section>
            
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-4">Your Privacy Rights</h2>
              <p className="mb-4">
                Depending on your location, you may have certain rights regarding your personal information, including:
              </p>
              <ul className="list-disc ml-6">
                <li>Right to access the personal information we have about you</li>
                <li>Right to request correction of your personal information</li>
                <li>Right to request deletion of your personal information</li>
                <li>Right to object to processing of your personal information</li>
                <li>Right to data portability</li>
              </ul>
              <p>
                To exercise these rights, please contact us using the information provided in the "Contact Us" section below.
              </p>
            </section>
            
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-4">Data Security</h2>
              <p>
                We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process. However, despite our safeguards and efforts to secure your information, no electronic transmission over the Internet or information storage technology can be guaranteed to be 100% secure.
              </p>
            </section>
            
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-4">Changes to This Privacy Policy</h2>
              <p>
                We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date. You are advised to review this Privacy Policy periodically for any changes.
              </p>
            </section>
            
            <section>
              <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
              <p>
                If you have any questions about this Privacy Policy, please contact us at:
              </p>
              <p className="mt-4">
                <strong>Email:</strong> privacy@fixitbro.com<br />
                <strong>Phone:</strong> (800) 123-4567<br />
                <strong>Address:</strong> 123 Main Street, Suite 100, Anytown, USA 12345
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Privacy;
