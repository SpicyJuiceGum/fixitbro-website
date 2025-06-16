import { useEffect, useState } from 'react';
import { doc, getDoc, addDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import LoadingPage from '@/components/ui/LoadingPage';
import { useToast } from '@/components/ui/use-toast';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface Availability {
  days: string[];
  timeSlots: Array<{
    start: string;
    end: string;
  }>;
  unavailableDates: string[];
  updatedAt?: string;
  servicePrice?: number;
}

interface WorkerData { 
  id: string;
  profilePicture?: string;
  firstName?: string;
  lastName?: string;
  address?: string;
  jobTitle?: string;
  job_title?: string;
  phoneNumber?: string;
  availability?: Availability;
}

const ServiceSchedule: React.FC = () => {
  const { workerId } = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [worker, setWorker] = useState<WorkerData | null>(null);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [description, setDescription] = useState('');
  const [booking, setBooking] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [existingBookings, setExistingBookings] = useState<Array<{scheduledDate: string, scheduledTime: string}>>([]);
  
  // Fetch worker data
  useEffect(() => {
    const fetchWorker = async () => {
      if (!workerId) return;
      
      try {
        const workerDoc = await getDoc(doc(db, 'workers', workerId));
        if (workerDoc.exists()) {
          setWorker({ id: workerDoc.id, ...workerDoc.data() } as WorkerData);
        } else {
          toast({
            title: 'Error',
            description: 'Worker not found',
            variant: 'destructive',
          });
          navigate('/');
        }
      } catch (error) {
        console.error('Error fetching worker:', error);
        toast({
          title: 'Error',
          description: 'Failed to fetch worker details',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchWorker();
  }, [workerId, toast, navigate]);

  // Fetch existing bookings for the worker
  useEffect(() => {
    const fetchBookings = async () => {
      if (!worker?.id) return;
      
      try {
        const bookingsRef = collection(db, 'serviceRequests');
        const q = query(
          bookingsRef,
          where('workerId', '==', worker.id),
          where('status', 'in', ['pending', 'accepted', 'in_progress'])
        );
        
        const querySnapshot = await getDocs(q);
        const bookings = querySnapshot.docs.map(doc => ({
          scheduledDate: doc.data().scheduledDate,
          scheduledTime: doc.data().scheduledTime
        }));
        
        setExistingBookings(bookings);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      }
    };
    
    fetchBookings();
  }, [worker?.id]);

  // Generate time slots based on worker's availability and existing bookings
  const generateTimeSlots = (selectedDate?: Date | null) => {
    if (!worker?.availability?.timeSlots?.length) return [];
    
    const slots: string[] = [];
    const timeSlot = worker.availability.timeSlots[0];
    
    const [startHour, startMinute] = timeSlot.start.split(':').map(Number);
    const [endHour, endMinute] = timeSlot.end.split(':').map(Number);
    
    let currentHour = startHour;
    let currentMinute = startMinute;
    
    while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
      const timeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
      
      // Check if this time slot is already booked
      const isBooked = existingBookings.some(
        booking => 
          booking.scheduledDate === selectedDate?.toISOString().split('T')[0] && 
          booking.scheduledTime === timeString
      );
      
      if (!isBooked) {
        slots.push(timeString);
      }
      
      // Move to next time slot (30-minute intervals)
      currentMinute += 30;
      if (currentMinute >= 60) {
        currentHour++;
        currentMinute = 0;
      }
    }
    
    return slots;
  };

  // Handle date selection
  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    const slots = generateTimeSlots(date);
    setAvailableTimeSlots(slots);
    setSelectedTime('');
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: 'Error',
        description: 'Please log in to book a service',
        variant: 'destructive',
      });
      return;
    }
    
    if (!selectedDate || !selectedTime || !description || !address || !city || !emergencyContact) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      setBooking(true);
      
      // Get client details
      const clientDoc = await getDoc(doc(db, 'users', user.uid));
      const clientData = clientDoc.data();
      
      // Get worker details
      const workerDoc = await getDoc(doc(db, 'users', workerId || ''));
      const workerData = workerDoc.data();
      
      // Create service request
      const serviceRequest = {
        clientId: user.uid,
        clientName: `${clientData?.firstName || ''} ${clientData?.lastName || ''}`.trim(),
        workerId: workerId,
        workerName: worker ? `${worker.firstName || ''} ${worker.lastName || ''}`.trim() : 'Unknown Worker',
        serviceType: worker?.jobTitle || worker?.job_title || 'General Service',
        description,
        status: 'pending',
        address: `${address}, ${city}`,
        emergencyContact,
        scheduledDate: selectedDate.toISOString().split('T')[0],
        scheduledTime: selectedTime,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        paymentStatus: 'pending',
        workerPhoneNumber: worker?.phoneNumber || '',
      };
      
      // Add the service request to Firestore
      const docRef = await addDoc(collection(db, 'serviceRequests'), serviceRequest);
      
      toast({
        title: 'Success',
        description: 'Service request submitted successfully!',
      });
      
      // Redirect to client dashboard with a flag to refresh
      navigate('/client/dashboard', { 
        state: { refresh: true, newBooking: { id: docRef.id, ...serviceRequest } } 
      });
      
      // Reset form
      setDescription('');
      setAddress('');
      setCity('');
      setEmergencyContact('');
      setSelectedDate(null);
      setSelectedTime('');
      setAvailableTimeSlots([]);
      
    } catch (error) {
      console.error('Error submitting service request:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit service request. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setBooking(false);
    }
  };

  // Helper to get days in a month
  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Check if a date is available for booking
  const isDateAvailable = (date: Date): boolean => {
    if (!worker?.availability) return false;
    
    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const dateString = date.toISOString().split('T')[0];
    
    // Check if the date is in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) return false;
    
    // Check if the day of week is in the worker's available days
    if (!worker.availability.days?.includes(dayOfWeek)) return false;
    
    // Check if the date is in the unavailable dates
    if (worker.availability.unavailableDates?.includes(dateString)) return false;
    
    return true;
  };

  // Weekday headers (Monday to Sunday)
  const weekdayHeaders = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  if (loading) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8">
        <h1 className="text-5xl font-extrabold text-center mb-2">Schedule a worker now</h1>
        <p className="text-center text-gray-600 mb-10 max-w-2xl mx-auto">
          Choose the right expert for your home repair needs. Whether it's woodwork, electrical fixes, or plumbing solutions, our skilled professionals are ready to help.
        </p>
        
        <div className="flex flex-col md:flex-row gap-8 justify-center">
          {/* Left: Worker Card & Booking Form */}
          <div className="flex-1 max-w-md">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mb-4">
              {worker?.profilePicture ? (
                <img 
                  src={worker.profilePicture} 
                  alt="Worker" 
                  className="w-full h-56 object-cover" 
                />
              ) : (
                <div className="w-full h-56 bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-400">No photo available</span>
                </div>
              )}
              
              <div className="p-6">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-2xl font-bold">
                    {worker?.firstName} {worker?.lastName}
                  </h2>
                  {worker?.availability?.servicePrice && (
                    <div className="bg-yellow-100 text-yellow-800 text-sm font-semibold px-3 py-1 rounded-full">
                      ₱{Number(worker.availability.servicePrice).toFixed(2)}/day
                    </div>
                  )}
                </div>
                <p className="text-gray-600 mb-4">
                  {worker?.jobTitle || worker?.job_title || 'Professional Worker'}
                </p>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">
                      Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2 border rounded"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 border rounded"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">
                      Emergency Contact <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                      className="w-full px-3 py-2 border rounded"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">
                      Service Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3 py-2 border rounded"
                      rows={3}
                      required
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={booking || !selectedDate || !selectedTime}
                    className={`w-full py-3 px-4 rounded-lg font-semibold text-white ${
                      booking || !selectedDate || !selectedTime
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {booking ? 'Booking...' : 'Book Now'}
                  </button>
                </form>
              </div>
            </div>
          </div>
          
          {/* Right: Availability & Calendar */}
          <div className="flex-1 max-w-md">
            {worker?.availability ? (
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (calendarMonth === 0) {
                        setCalendarMonth(11);
                        setCalendarYear(calendarYear - 1);
                      } else {
                        setCalendarMonth(calendarMonth - 1);
                      }
                    }}
                    className="p-2 rounded-full hover:bg-gray-100"
                  >
                    &larr;
                  </button>
                  <h3 className="text-xl font-semibold">
                    {new Date(calendarYear, calendarMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      if (calendarMonth === 11) {
                        setCalendarMonth(0);
                        setCalendarYear(calendarYear + 1);
                      } else {
                        setCalendarMonth(calendarMonth + 1);
                      }
                    }}
                    className="p-2 rounded-full hover:bg-gray-100"
                  >
                    &rarr;
                  </button>
                </div>
                
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {weekdayHeaders.map(day => (
                    <div key={day} className="text-sm font-medium text-gray-500">
                      {day}
                    </div>
                  ))}
                </div>
                
                <div className="grid grid-cols-7 gap-1">
                  {Array.from({ length: new Date(calendarYear, calendarMonth, 1).getDay() || 7 }).map((_, index) => (
                    <div key={`empty-${index}`} className="h-10"></div>
                  ))}
                  
                  {Array.from({ length: getDaysInMonth(calendarMonth, calendarYear) }, (_, i) => {
                    const day = i + 1;
                    const date = new Date(calendarYear, calendarMonth, day);
                    const isAvailable = isDateAvailable(date);
                    const isSelected = selectedDate?.toDateString() === date.toDateString();
                    
                    return (
                      <button
                        key={day}
                        onClick={() => isAvailable && handleDateSelect(date)}
                        disabled={!isAvailable}
                        className={`h-10 rounded-full flex items-center justify-center ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : isAvailable
                            ? 'hover:bg-gray-100'
                            : 'text-gray-300 cursor-not-allowed'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
                
                <div className="mt-6">
                  <h4 className="font-semibold mb-2">Available Time Slots:</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {availableTimeSlots.length > 0 ? (
                      availableTimeSlots.map((time) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setSelectedTime(time)}
                          className={`py-2 px-3 rounded border ${
                            selectedTime === time
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'border-gray-300 hover:border-blue-500'
                          }`}
                        >
                          {time}
                        </button>
                      ))
                    ) : (
                      <p className="text-gray-500">
                        {selectedDate 
                          ? 'No available time slots for selected date'
                          : 'Please select a date'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <p className="text-gray-600">This worker hasn't set their availability yet.</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ServiceSchedule;
