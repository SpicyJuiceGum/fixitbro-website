import { Navbar } from "@/landing/Navbar";
import { Footer } from "@/landing/sections/Footer";
import { Hero } from "@/landing/sections/Hero";
import { Services } from "@/landing/sections/Services";
import { Testimonial } from "@/landing/sections/Testimonial";
import { Contact } from "@/landing/sections/Contact";
import { Link } from 'react-router-dom';
import { useEffect } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/server/firebase";
import { createDocument } from "@/server/firestoreservice";
import { signInWithEmailAndPassword } from "firebase/auth";

const Index = () => {
  // useEffect(() => {
  //   const test = async () => {
  //     const docRef = await createDocument('test', {
  //       name: 'John Doe',
  //       age: 30,
  //       createdAt: new Date()
  //     })
  //     const user = await createUserWithEmailAndPassword(auth, 'test@test.com', 'test123')
  //     const user = await createDocument('user', {
  //       name: 'anfsdjf',
  //       age: 12
  //     })      
  //   }
  //   test()
  //   console.log('test');
    
  // }, [])
  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;700;900&display=swap"
        rel="stylesheet"
      />

      <div className="min-h-screen flex flex-col">
        <Navbar />

        <main className="flex-grow">
          <Hero />
          <Services />
          <Testimonial />
          <Contact />
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Index;
