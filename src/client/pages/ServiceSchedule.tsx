import React, { useEffect, useState } from 'react';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '@/server/firebase';
import { Navbar } from '@/landing/Navbar';
import { Footer } from '@/landing/sections/Footer';
import LoadingPage from '@/components/ui/LoadingPage';
import { useToast } from '@/components/ui/use-toast';
import { useParams } from 'react-router-dom';

export const ServiceSchedule: React.FC = () => {
  const { workerId } = useParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [worker, setWorker] = useState<any>(null);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    const fetchWorker = async () => {
      setLoading(true);
      try {
        if (!workerId) throw new Error('No worker selected');
        const workerDoc = await getDoc(doc(db, 'workers', workerId));
        if (workerDoc.exists()) {
          setWorker({ id: workerDoc.id, ...workerDoc.data() });
        } else {
          setWorker(null);
        }
      } catch (error: any) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load worker info',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };
    fetchWorker();
  }, [toast, workerId]);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBooking(true);
    try {
      if (!worker) throw new Error('Worker not found');
      if (!selectedDate || !selectedTime || !address || !city || !emergencyContact) {
        toast({ title: 'Error', description: 'Please fill in all required fields', variant: 'destructive' });
        setBooking(false);
        return;
      }
      await addDoc(collection(db, 'serviceRequests'), {
        workerId: worker.id,
        workerName: `${worker.firstName} ${worker.lastName}`,
        workerPhoneNumber: worker.phoneNumber,
        scheduledDate: selectedDate.toISOString(),
        scheduledTime: selectedTime,
        address: `${address}, ${city}`,
        emergencyContact,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
      toast({ title: 'Success', description: 'Booking confirmed!' });
      setAddress('');
      setCity('');
      setEmergencyContact('');
      setSelectedDate(null);
      setSelectedTime('');
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to book', variant: 'destructive' });
    } finally {
      setBooking(false);
    }
  };

  // Mock calendar for January
  const daysInMonth = 31;
  const today = new Date();
  const thisMonth = today.getMonth();
  const thisYear = today.getFullYear();
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => new Date(thisYear, thisMonth, i + 1));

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
                />
                <p className="text-xs text-gray-700 mt-1">In case of any changes or emergencies, the worker may need to contact you.</p>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-white rounded-full text-lg font-semibold transition disabled:opacity-60"
                disabled={booking}
              >
                {booking ? 'Booking...' : 'Confirm Booking'}
              </button>
            </form>
          </div>
          {/* Right: Availability & Calendar */}
          <div className="flex-1 max-w-lg bg-yellow-100 rounded-3xl shadow-2xl p-8 flex flex-col items-center">
            <h2 className="text-2xl font-bold mb-2">Worker's Availability</h2>
            <p className="mb-6 text-gray-700">Flexible hours! Available daily from <span className="font-bold">7:00 AM - 8:00 PM</span>.<br />Book anytime within this range.</p>
            <div className="w-full mb-6">
              <div className="flex items-center justify-center mb-2">
                <span className="text-lg font-semibold mr-2">📅</span>
                <span className="text-lg font-semibold">Select a Date</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <button className="rounded-full bg-white w-8 h-8 flex items-center justify-center shadow" disabled>{'<'}</button>
                <span className="font-semibold">{today.toLocaleString('default', { month: 'long' })}</span>
                <button className="rounded-full bg-white w-8 h-8 flex items-center justify-center shadow" disabled>{'>'}</button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                  <div key={d} className="font-semibold text-gray-700 py-1">{d}</div>
                ))}
                {calendarDays.map(date => (
                  <button
                    key={date.toISOString()}
                    className={`py-2 rounded-full ${selectedDate?.toDateString() === date.toDateString() ? 'bg-yellow-400 text-white font-bold' : 'bg-white text-gray-700'} transition`}
                    onClick={() => setSelectedDate(date)}
                    type="button"
                  >
                    {date.getDate()}
                  </button>
                ))}
              </div>
            </div>
            <div className="w-full mt-4">
              <label className="block text-gray-700 font-semibold mb-1">Enter Time</label>
              <input
                type="time"
                className="w-full px-3 py-2 rounded border"
                value={selectedTime}
                onChange={e => setSelectedTime(e.target.value)}
                min="07:00"
                max="20:00"
                required
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}; 