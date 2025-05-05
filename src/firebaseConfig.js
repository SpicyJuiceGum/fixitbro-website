// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDsuVovucmMwS9n_rWgoUeow3OVikNIVq0",
  authDomain: "fix-it-bro-7d5f7.firebaseapp.com",
  projectId: "fix-it-bro-7d5f7",
  storageBucket: "fix-it-bro-7d5f7.firebasestorage.app",
  messagingSenderId: "121205911471",
  appId: "1:121205911471:web:d4dd1a0675d42ec323495a",
  measurementId: "G-8TS3NDJB0P"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);