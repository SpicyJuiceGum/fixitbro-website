import { useState, useEffect } from 'react';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useWorkerAuth } from '@/context/WorkerAuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/landing/Navbar';

type TimeSlot = {
  start: string;
  end: string;
};

type WorkerAvailability = {
  days: string[];
  timeSlots: TimeSlot[];
  servicePrice?: number;
  unavailableDates?: string[];
  updatedAt?: string;
};

const AvailabilityPage = () => {
  const { worker } = useWorkerAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [month, setMonth] = useState<Date>(new Date());
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [timeSlots, setTimeSlots] = useState({
    start: '09:00',
    end: '17:00',
  });
  const [servicePrice, setServicePrice] = useState<number | ''>('');
  const [days, setDays] = useState<string[]>([]);

  const dayOptions = [
    { value: 'sunday', label: 'Sunday' },
    { value: 'monday', label: 'Monday' },
    { value: 'tuesday', label: 'Tuesday' },
    { value: 'wednesday', label: 'Wednesday' },
    { value: 'thursday', label: 'Thursday' },
    { value: 'friday', label: 'Friday' },
    { value: 'saturday', label: 'Saturday' },
  ];

  // Load saved availability when component mounts
  useEffect(() => {
    if (worker?.availability) {
      const availability = worker.availability as WorkerAvailability;
      setDays(availability.days || []);
      setTimeSlots({
        start: availability.timeSlots?.[0]?.start || '09:00',
        end: availability.timeSlots?.[0]?.end || '17:00',
      });
      setServicePrice(availability.servicePrice || '');
      
      if (worker.availability.unavailableDates) {
        const unavailableDates = worker.availability.unavailableDates
          .filter((dateStr: string) => dateStr) // Filter out any falsy values
          .map((dateStr: string) => new Date(dateStr));
        setSelectedDates(unavailableDates);
      }
    }
  }, [worker]);

  const toggleDay = (day: string) => {
    setDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day]
    );
  };

  const handleDateSelect = (dates: Date[] | undefined) => {
    if (!dates) return;
    setSelectedDates(dates);
  };

  const handleSave = async () => {
    if (!worker) return;
    
    try {
      setIsSaving(true);
      
      // Validate time slots and price
      const startTime = new Date(`1970-01-01T${timeSlots.start}`);
      const endTime = new Date(`1970-01-01T${timeSlots.end}`);
      
      if (endTime <= startTime) {
        throw new Error('End time must be after start time');
      }

      if (servicePrice === '' || Number(servicePrice) <= 0) {
        throw new Error('Please enter a valid service price');
      }
      
      const workerRef = doc(db, 'workers', worker.id);
      const availabilityData: WorkerAvailability = {
        days,
        timeSlots: [{
          start: timeSlots.start,
          end: timeSlots.end,
        }],
        servicePrice: Number(servicePrice),
        unavailableDates: selectedDates
          .filter(date => date && !isNaN(date.getTime()))
          .map(date => date.toISOString().split('T')[0]),
        updatedAt: new Date().toISOString()
      };
      
      await updateDoc(workerRef, {
        availability: availabilityData,
        lastUpdated: new Date().toISOString()
      });
      
      // Show success message
      toast({
        title: 'Availability updated',
        description: 'Your availability has been saved successfully.',
      });
      
      // Navigate back to dashboard
      navigate('/worker/dashboard');
    } catch (error) {
      console.error('Error updating availability:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update availability. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold mb-6">Update Your Availability</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Regular Working Days</h3>
              <div className="grid grid-cols-2 gap-2 mb-6">
                {dayOptions.map((day) => (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => toggleDay(day.value)}
                    className={`py-2 px-4 rounded-md text-sm font-medium ${
                      days.includes(day.value) 
                        ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
              
              <h3 className="text-lg font-semibold mb-4">Working Hours</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={timeSlots.start}
                    onChange={(e) => setTimeSlots(prev => ({ ...prev, start: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input
                    type="time"
                    value={timeSlots.end}
                    onChange={(e) => setTimeSlots(prev => ({ ...prev, end: e.target.value }))}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  />
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Service Price (₱)</label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">₱</span>
                  </div>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={servicePrice}
                    onChange={(e) => {
                      // Allow numbers and one decimal point
                      const value = e.target.value;
                      // Only update if the value is a valid number or empty
                      if (value === '' || /^\d*\.?\d*$/.test(value)) {
                        setServicePrice(value === '' ? '' : Number(value));
                      }
                    }}
                    onBlur={() => {
                      // Format the number with 2 decimal places when input loses focus
                      if (servicePrice !== '') {
                        const num = parseFloat(servicePrice.toString());
                        setServicePrice(isNaN(num) ? '' : parseFloat(num.toFixed(2)));
                      }
                    }}
                    onKeyPress={(e) => {
                      // Allow numbers, single decimal point, and backspace
                      if (!/[0-9.]/.test(e.key) || 
                          (e.key === '.' && servicePrice.toString().includes('.'))) {
                        e.preventDefault();
                      }
                    }}
                    placeholder="0.00"
                    className="pl-7 block w-full rounded-md border-0 py-1.5 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-yellow-500 sm:text-sm sm:leading-6"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">Enter your hourly or fixed service price in Philippine Peso (₱)</p>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-4">Mark Unavailable Dates</h3>
              <p className="text-sm text-gray-600 mb-4">
                Select dates when you won't be available. These will override your regular working days.
              </p>
              
              <div className="mb-6">
                <CalendarComponent
                  mode="multiple"
                  selected={selectedDates}
                  onSelect={handleDateSelect}
                  className="rounded-md border"
                  month={month}
                  onMonthChange={setMonth}
                  modifiers={{
                    unavailable: selectedDates,
                  }}
                  modifiersStyles={{
                    unavailable: {
                      backgroundColor: '#fef3c7',
                      borderColor: '#fcd34d',
                      color: '#92400e',
                    },
                  }}
                  initialFocus
                />
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
                <div className="w-4 h-4 rounded-full bg-yellow-100 border border-yellow-300"></div>
                <span>Marked as unavailable</span>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end space-x-4 pt-6 border-t">
            <Button
              variant="outline"
              onClick={() => navigate('/worker/dashboard')}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-yellow-400 hover:bg-yellow-500 text-gray-900"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvailabilityPage;
