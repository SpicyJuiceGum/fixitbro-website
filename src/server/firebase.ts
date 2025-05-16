// src/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBBT4BbLavfleITr0QqP-2fuJuR3H3P1fU",
  authDomain: "bubchat-a1c3b.firebaseapp.com",
  projectId: "bubchat-a1c3b",
  storageBucket: "bubchat-a1c3b.appspot.com",
  messagingSenderId: "337760451451",
  appId: "1:337760451451:web:1818c4cc3978948cde9bde",
  measurementId: "G-T4GFYNW05D"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export { app };
