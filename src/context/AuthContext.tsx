import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  getAuth, 
  onAuthStateChanged, 
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  UserCredential
} from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import { app } from '../server/firebase';

export type UserRole = 'admin' | 'worker' | 'client';

export interface UserProfile {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  createdAt: string;
  isVerified: boolean;
  phoneNumber?: string;
  address?: string;
}

export interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<UserCredential>;
  signUp: (email: string, password: string, firstName: string, lastName: string, role: UserRole) => Promise<void>;
  signOut: () => Promise<void>;
  hasRole: (role: UserRole) => boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const auth = getAuth(app);
  const db = getFirestore(app);

  useEffect(() => {
    console.log('Setting up auth state listener...');
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user?.email);
      setUser(user);
      
      if (user) {
        console.log('Fetching user profile...');
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const profile = userDoc.data() as UserProfile;
            console.log('User profile loaded:', profile);
            setUserProfile(profile);
          } else {
            console.log('No user profile found');
            setUserProfile(null);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          // Check if error is due to blocked request
          if (error instanceof Error && error.message.includes('ERR_BLOCKED_BY_CLIENT')) {
            setError('Please disable your ad blocker or add an exception for this site to use all features.');
          } else {
            setError('Error loading user profile. Please try again.');
          }
          setUserProfile(null);
        }
      } else {
        console.log('No user, clearing profile');
        setUserProfile(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []); // eslint-disable-line

  const signIn = async (email: string, password: string) => {
    console.log('Signing in user:', email);
    const result = await signInWithEmailAndPassword(auth, email, password);
    console.log('Sign in successful');
    return result;
  };

  const signUp = async (email: string, password: string, firstName: string, lastName: string, role: UserRole) => {
    console.log('Creating new user:', email);
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    const userProfile: UserProfile = {
      uid: user.uid,
      email: user.email!,
      firstName,
      lastName,
      role,
      createdAt: new Date().toISOString(),
      isVerified: role === 'admin', // Only admins are automatically verified
      phoneNumber: undefined
    };

    console.log('Creating user profile:', userProfile);
    await setDoc(doc(db, 'users', user.uid), userProfile);
    console.log('User profile created successfully');
  };

  const signOut = async () => {
    console.log('Signing out user');
    try {
      // First clear the local state
      setUser(null);
      setUserProfile(null);
      // Then sign out from Firebase
      await firebaseSignOut(auth);
      console.log('Sign out successful');
    } catch (error) {
      console.error('Error signing out:', error);
      // Restore state if sign out fails
      setUser(user);
      setUserProfile(userProfile);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut();
      setUser(null);
      setUserProfile(null);
    } catch (error) {
      console.error('Error logging out:', error);
      throw error;
    }
  };

  const hasRole = (role: UserRole) => {
    return userProfile?.role === role;
  };

  const value = {
    user,
    userProfile,
    isLoading,
    error,
    signIn,
    signUp,
    signOut,
    logout,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => { // eslint-disable-line
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 