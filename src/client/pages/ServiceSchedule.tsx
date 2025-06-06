import React, { useEffect, useState } from 'react';
import { doc, getDoc, addDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import LoadingPage from '@/components/ui/LoadingPage';
import { useToast } from '@/components/ui/use-toast';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export const ServiceSchedule: React.FC = () => {
  const { workerId } = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [worker, setWorker] = useState<WorkerData | null>(null); // Changed any to WorkerData | null
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [description, setDescription] = useState('');
  const [booking, setBooking] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [calendarDays, setCalendarDays] = useState<Date[]>([]);
  const [emptySlots, setEmptySlots] = useState<number[]>([]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [existingBookings, setExistingBookings] = useState<Array<{scheduledDate: string, scheduledTime: string}>>([]);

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
    const timeSlot = worker.availability.timeSlots[0]; // Using the first time slot for now
    
    const [startHour, startMinute] = timeSlot.start.split(':').map(Number);
    const [endHour, endMinute] = timeSlot.end.split(':').map(Number);
    
    let currentHour = startHour;
    let currentMinute = startMinute;
    
    while (currentHour < endHour || (currentHour === endHour && currentMinute <= endMinute)) {
      const timeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
      
      // Check if this time slot is already booked
      const isBooked = selectedDate ? isTimeSlotBooked(selectedDate, timeString) : false;
      
      if (!isBooked) {
        slots.push(timeString);
      }
      
      // Increment by 30 minutes
      currentMinute += 30;
      if (currentMinute >= 60) {
        currentHour++;
        currentMinute = 0;
      }
    }
    
    return slots;
  };
  
  // Check if a specific time slot is already booked
  const isTimeSlotBooked = (date: Date, time: string): boolean => {
    if (!existingBookings.length) return false;
    
    const dateStr = date.toISOString().split('T')[0];
    const [hours, minutes] = time.split(':').map(Number);
    
    return existingBookings.some(booking => {
      const bookingDate = new Date(booking.scheduledDate);
      const bookingDateStr = bookingDate.toISOString().split('T')[0];
      const [bookingHours, bookingMinutes] = booking.scheduledTime.split(':').map(Number);
      
      return bookingDateStr === dateStr && 
             bookingHours === hours && 
             bookingMinutes === minutes;
    });
  };

  // Update available time slots when worker data or selected date changes
  useEffect(() => {
    if (worker?.availability?.timeSlots) {
      const slots = generateTimeSlots(selectedDate);
      setAvailableTimeSlots(slots);
      
      // Reset selected time if it's not in the available slots
      if (slots.length > 0) {
        if (!selectedTime || !slots.includes(selectedTime)) {
          setSelectedTime(slots[0]);
        }
      } else {
        setSelectedTime('');
      }
    }
  }, [worker, selectedDate, existingBookings]);

  interface Availability {
    days: string[];
    timeSlots: Array<{
      start: string;
      end: string;
    }>;
    unavailableDates: string[];
    updatedAt?: string;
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

  useEffect(() => {
    const fetchWorker = async () => {
      setLoading(true);
      try {
        if (!workerId) throw new Error('No worker selected');
        const workerDoc = await getDoc(doc(db, 'workers', workerId));
        if (workerDoc.exists()) {
          setWorker({ id: workerDoc.id, ...workerDoc.data() } as WorkerData); 
        } else {
          setWorker(null);
        }
      } catch (error: unknown) { 
        toast({
          title: 'Error',
          description: (error instanceof Error ? error.message : String(error)) || 'Failed to load worker info',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchWorker();
  }, [toast, workerId]);

  useEffect(() => {
    // Generate empty slots for the first day of the month
    const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
    // Convert Sunday (0) to 6, Monday (1) to 0, etc.
    const emptyDays = (firstDay + 6) % 7; // Adjust for Monday as first day
    setEmptySlots(Array(emptyDays).fill(0));
    
    // Generate days for the current month
    const daysInMonth = getDaysInMonth(calendarMonth, calendarYear);
    const days = Array.from({ length: daysInMonth }, (_, i) => new Date(calendarYear, calendarMonth, i + 1));
    setCalendarDays(days);
  }, [calendarMonth, calendarYear]);

  const isWorkerAvailable = (date: Date, time: string): boolean => {
    if (!worker?.availability) return false;
    
    const { days, timeSlots, unavailableDates } = worker.availability;
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    
    // Check if the selected day is in the worker's available days
    const isAvailableDay = days.includes(dayName);
    if (!isAvailableDay) return false;
    
    // Check if the selected date is marked as unavailable
    const dateStr = date.toISOString().split('T')[0];
    if (unavailableDates?.includes(dateStr)) return false;
    
    // Check if the time slot is already booked
    if (isTimeSlotBooked(date, time)) return false;
    
    // Check if the selected time is within any of the available time slots
    const [selectedHour, selectedMinute] = time.split(':').map(Number);
    const selectedDateTime = new Date(date);
    selectedDateTime.setHours(selectedHour, selectedMinute, 0, 0);
    
    return timeSlots.some(slot => {
      const [startHour, startMinute] = slot.start.split(':').map(Number);
      const [endHour, endMinute] = slot.end.split(':').map(Number);
      
      const slotStart = new Date(date);
      slotStart.setHours(startHour, startMinute, 0, 0);
      
      const slotEnd = new Date(date);
      slotEnd.setHours(endHour, endMinute, 0, 0);
      
      return selectedDateTime >= slotStart && selectedDateTime <= slotEnd;
    });
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBooking(true);
    try {
      if (!worker) throw new Error('Worker not found');
      if (!selectedDate || !selectedTime || !address || !city || !emergencyContact || !description) {
        toast({ 
          title: 'Error', 
          description: 'Please fill in all required fields', 
          variant: 'destructive' 
        });
        setBooking(false);
        return;
      }
      
      // Check worker availability
      if (!isWorkerAvailable(selectedDate, selectedTime)) {
        toast({
          title: 'Time Slot Unavailable',
          description: 'The selected time slot is no longer available. Please choose another time.',
          variant: 'destructive',
        });
        setBooking(false);
        return;
      }
      
      // Check if user is logged in
      if (!user) {
        toast({ 
          title: 'Authentication Required', 
          description: 'Please sign in to book a service', 
          variant: 'destructive' 
        });
        navigate('/login', { state: { from: `/service-schedule/${workerId}` } });
        setBooking(false);
        return;
      }
      
      // Get service type from worker's job title or use a default
      const serviceType = worker.jobTitle || worker.job_title || 'General Service';
      
      // Get client's name from user data
      const clientDoc = await getDoc(doc(db, 'users', user.uid));
      const clientData = clientDoc.data();
      const clientName = clientData?.firstName || clientData?.displayName || 'Client';
      
      // Create service request in "pending" state
      const docRef = await addDoc(collection(db, 'serviceRequests'), {
        workerId: worker.id,
        workerName: `${worker.firstName} ${worker.lastName}`.trim(),
        workerPhoneNumber: worker.phoneNumber,
        scheduledDate: selectedDate.toISOString(),
        scheduledTime: selectedTime,
        address: `${address}, ${city}`,
        emergencyContact,
        description,
        clientId: user.uid,
        clientName: clientName,
        serviceType: serviceType,
        status: 'pending',
        paymentStatus: 'pending',
        rating: null,
        review: null,
        completedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      toast({
        title: 'Redirecting to Payment',
        description: 'Preparing your payment options...',
      });
      
      // Redirect to payment page with booking data
      navigate('/payment', { 
        state: { 
          bookingData: {
            id: docRef.id,
            workerId: worker.id,
            workerName: `${worker.firstName} ${worker.lastName}`,
            scheduledDate: selectedDate.toISOString(),
            scheduledTime: selectedTime,
            address: `${address}, ${city}`,
            serviceType: serviceType,
          }
        }
      });
      
    } catch (error: unknown) { 
      toast({ title: 'Error', description: (error instanceof Error ? error.message : String(error)) || 'Failed to book', variant: 'destructive' });
      setBooking(false);
    }
  };

  // Helper to get days in a month
  function getDaysInMonth(month: number, year: number) {
    return new Date(year, month + 1, 0).getDate();
  }

  // Check if a date is available for booking
  const isDateAvailable = (date: Date): boolean => {
    if (!worker?.availability) return false;
    
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const dateStr = date.toISOString().split('T')[0];
    
    return (
      worker.availability.days.includes(dayName) &&
      !worker.availability.unavailableDates?.includes(dateStr) &&
      date >= new Date() // Can't book in the past
    );
  };

  // Helper to check if the displayed month/year is the current month/year
  const isCurrentMonth = calendarMonth === new Date().getMonth() && calendarYear === new Date().getFullYear();

  // Weekday headers (Monday to Sunday)
  const weekdayHeaders = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Find the weekday index of the 1st day of the month (0=Sunday, 1=Monday, ..., 6=Saturday)
  const firstDayOfMonth = new Date(calendarYear, calendarMonth, 1);
  let startDay = firstDayOfMonth.getDay(); // 0 (Sun) - 6 (Sat)

  // Adjust so that Monday is 0, Sunday is 6
  startDay = (startDay + 6) % 7;

  // Use the emptySlots state instead of a local variable

  if (loading) return <LoadingPage />;

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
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
                <img src={worker.profilePicture} alt="Worker" className="w-full h-56 object-cover" />
              ) : (
                <div className="w-full h-56 bg-gray-200 flex items-center justify-center">
                  <svg className="w-24 h-24 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
              )}
              <div className="p-4">
                <div className="font-semibold text-lg text-white bg-black bg-opacity-60 rounded px-2 inline-block mb-1">
                  {worker?.firstName} {worker?.lastName}
                </div>
                <div className="text-sm text-gray-200 bg-black bg-opacity-40 rounded px-2 inline-block">
                  {worker?.address}
                </div>
              </div>
            </div>
            <form className="bg-yellow-200 rounded-2xl p-6 space-y-4 shadow-lg" onSubmit={handleBooking}>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Enter Your Address</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 rounded border"
                  placeholder="Please provide the exact location for the service."
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  required
                  disabled={booking}
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">City/Town</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 rounded border"
                  placeholder="Cagayan de Oro"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  required
                  disabled={booking}
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Emergency Contact (Required)</label>
                <input
                  type="tel"
                  className="w-full px-3 py-2 rounded border"
                  placeholder="Enter Your Phone Number"
                  value={emergencyContact}
                  onChange={e => setEmergencyContact(e.target.value)}
                  required
                  disabled={booking}
                />
                <p className="text-xs text-gray-700 mt-1">In case of any changes or emergencies, the worker may need to contact you.</p>
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Service Description (Required)</label>
                <textarea
                  className="w-full px-3 py-2 rounded border min-h-[100px]"
                  placeholder="Please describe the service you need in detail..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  required
                  disabled={booking}
                />
                <p className="text-xs text-gray-700 mt-1">Provide as much detail as possible about the service you need.</p>
              </div>
              <button
                type="submit"
                className="w-full py-3 text-white rounded-full text-lg font-semibold transition disabled:opacity-60"
                style={{
                  backgroundColor: isHovered ? '#dc2626' : '#495E57',
                  cursor: booking ? 'not-allowed' : 'pointer',
                }}
                disabled={booking}
                onMouseEnter={() => !booking && setIsHovered(true)}
                onMouseLeave={() => !booking && setIsHovered(false)}
              >
                {booking ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Preparing Payment...
                  </div>
                ) : 'Proceed to Payment'}
              </button>
            </form>
          </div>
          {/* Right: Availability & Calendar */}
          <div className="flex-1 max-w-md">
            {worker?.availability ? (
              <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
                <div className="flex items-center justify-center mb-2">
                  <span className="text-lg font-semibold mr-2">📅</span>
                  <span className="text-lg font-semibold">Availability</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {worker.availability.unavailableDates && worker.availability.unavailableDates.length > 0
                    ? `Note: Some dates may be marked as unavailable`
                    : 'Fully available for the selected period'}
                </p>
              </div>
            ) : (
              <p className="mb-6 text-gray-700">
                Worker availability not specified. Please contact for scheduling.
              </p>
            )}
            <div className="w-full mb-6">
              <div className="flex items-center justify-center mb-2">
                <span className="text-lg font-semibold mr-2">📅</span>
                <span className="text-lg font-semibold">Select a Date</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <button
                  className="rounded-full bg-white w-8 h-8 flex items-center justify-center shadow"
                  disabled={isCurrentMonth || booking}
                  onClick={() => {
                    if (!isCurrentMonth && !booking) {
                      if (calendarMonth === 0) {
                        setCalendarMonth(11);
                        setCalendarYear(calendarYear - 1);
                      } else {
                        setCalendarMonth(calendarMonth - 1);
                      }
                    }
                  }}
                  type="button"
                >
                  {'<'}
                </button>
                <span className="font-semibold">
                  {new Date(calendarYear, calendarMonth).toLocaleString('default', { month: 'long', year: 'numeric' })}
                </span>
                <button
                  className="rounded-full bg-white w-8 h-8 flex items-center justify-center shadow"
                  disabled={booking}
                  onClick={() => {
                    if (!booking) {
                      if (calendarMonth === 11) {
                        setCalendarMonth(0);
                        setCalendarYear(calendarYear + 1);
                      } else {
                        setCalendarMonth(calendarMonth + 1);
                      }
                    }
                  }}
                  type="button"
                >
                  {'>'}
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {weekdayHeaders.map(d => (
                  <div key={d} className="font-semibold text-gray-700 py-1">{d}</div>
                ))}
                {emptySlots.map((_, idx) => (
                  <div key={`empty-${idx}`} />
                ))}
                {calendarDays.map((date) => {
                  const isAvailable = isDateAvailable(date);
                  const isPastDate = calendarYear === new Date().getFullYear() && 
                                   calendarMonth === new Date().getMonth() && 
                                   date.getDate() < new Date().getDate();
                  const isDisabled = booking || !isAvailable || isPastDate;
                  
                  return (
                    <button
                      key={date.toISOString()}
                      className={`py-2 rounded-full ${
                        selectedDate?.toDateString() === date.toDateString() 
                          ? 'bg-yellow-400 text-white font-bold' 
                          : isAvailable 
                            ? 'bg-white text-gray-700 hover:bg-gray-100' 
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      } transition`}
                      onClick={() => !isDisabled && setSelectedDate(date)}
                      type="button"
                      disabled={isDisabled}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="w-full mt-4">
              <label className="block text-gray-700 font-semibold mb-1">Enter Time</label>
              {availableTimeSlots.length > 0 ? (
                <select
                  className="w-full px-3 py-2 rounded border"
                  value={selectedTime}
                  onChange={e => setSelectedTime(e.target.value)}
                  required
                  disabled={booking}
                >
                  {availableTimeSlots.map((time) => (
                    <option key={time} value={time}>
                      {new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                      })}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-sm text-gray-500">No available time slots found for this worker.</p>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};