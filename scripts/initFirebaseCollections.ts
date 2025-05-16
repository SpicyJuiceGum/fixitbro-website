import { db } from '../src/lib/firebase.ts';
import { collection, doc, setDoc, Timestamp } from 'firebase/firestore';

async function initializeFirebaseCollections() {
  try {
    // Initialize users collection
    const usersCollection = collection(db, 'users');
    const userDoc = doc(usersCollection, 'template');
    await setDoc(userDoc, {
      email: 'template@example.com',
      firstName: 'Template',
      lastName: 'User',
      lastActive: Timestamp.now(),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      role: 'user',
      status: 'active'
    });

    // Initialize workers collection
    const workersCollection = collection(db, 'workers');
    const workerDoc = doc(workersCollection, 'template');
    await setDoc(workerDoc, {
      email: 'template@example.com',
      firstName: 'Template',
      lastName: 'Worker',
      lastActive: Timestamp.now(),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      status: 'active',
      jobTitle: 'Template Job',
      skills: ['Template Skill'],
      hourlyRate: 0,
      documents: []
    });

    // Initialize bookings collection
    const bookingsCollection = collection(db, 'bookings');
    const bookingDoc = doc(bookingsCollection, 'template');
    await setDoc(bookingDoc, {
      userId: 'template-user-id',
      workerId: 'template-worker-id',
      status: 'pending',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      serviceType: 'Template Service',
      description: 'Template Description',
      location: 'Template Location',
      scheduledDate: Timestamp.now(),
      amount: 0
    });

    console.log('Firebase collections initialized successfully!');
  } catch (error) {
    console.error('Error initializing Firebase collections:', error);
  }
}

// Run the initialization
initializeFirebaseCollections(); 