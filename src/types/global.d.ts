// This file helps TypeScript understand the @/ path alias
declare module '@/server/firebase' {
  import { Firestore } from 'firebase/firestore';
  import { Auth } from 'firebase/auth';
  import { FirebaseStorage } from 'firebase/storage';
  
  export const db: Firestore;
  export const auth: Auth;
  export const storage: FirebaseStorage;
}

// Add other module declarations as needed
