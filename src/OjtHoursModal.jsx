import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from './firebase/basic-firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

function OjtHoursModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1 = hours, 2 = start date
  const [hours, setHours] = useState('');
  const [startDate, setStartDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Debug: Log when modal state changes
  React.useEffect(() => {
    console.log('OJT Hours Modal isOpen changed to:', isOpen);
  }, [isOpen]);

  // Reset modal state when closed
  React.useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setHours('');
      setStartDate('');
      setError('');
    }
  }, [isOpen]);

  const handleHoursSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Validate hours
    const hoursNum = parseInt(hours);
    if (isNaN(hoursNum) || hoursNum <= 0 || hoursNum > 9999) {
      setError('Please enter a valid number of hours (1-9999)');
      return;
    }

    // Move to next step
    setStep(2);
  };

  const handleStartDateSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!startDate) {
      setError('Please select a start date');
      return;
    }

    setIsLoading(true);

    try {
      const user = auth.currentUser;
      if (!user) {
        setError('Please sign in first');
        return;
      }

      const hoursNum = parseInt(hours);

      // Get existing user data
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists()) {
        // Update existing user document with OJT hours and start date
        await setDoc(userRef, {
          ojtHours: hoursNum,
          ojtStartDate: startDate,
          ojtHoursUpdated: new Date().toISOString()
        }, { merge: true });
      } else {
        // Create new user document with OJT hours and start date
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          ojtHours: hoursNum,
          ojtStartDate: startDate,
          ojtHoursUpdated: new Date().toISOString(),
          createdAt: new Date().toISOString()
        });
      }

      // Close modal after successful save
      onClose();
      
      // Redirect to dashboard
      setTimeout(() => {
        navigate('/dashboard');
      }, 300);
    } catch (err) {
      console.error('Error saving OJT data:', err);
      setError('Failed to save data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-all z-[90]" 
        onClick={onClose} 
      />
      
      {/* Modal Content */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 z-[100] animate-fade-in">
        {/* Step 1: OJT Hours */}
        {step === 1 && (
          <>
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
              OJT Hours Setup
            </h2>
            
            <p className="text-gray-600 text-center mb-6">
              Please enter the total number of hours required for your internship.
            </p>

            <form onSubmit={handleHoursSubmit} className="space-y-4">
              <div>
                <input
                  type="number"
                  placeholder="Enter total OJT hours"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  min="1"
                  max="9999"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-200 bg-gray-50 text-center text-2xl"
                  required
                  autoFocus
                />
                {error && (
                  <p className="text-sm text-red-500 mt-2">{error}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={!hours}
                className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-3 rounded-lg transition-all shadow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            </form>

            <p className="text-xs text-gray-500 text-center mt-4">
              Step 1 of 2
            </p>
          </>
        )}

        {/* Step 2: Start Date */}
        {step === 2 && (
          <>
            <button
              onClick={() => setStep(1)}
              className="absolute top-6 left-6 text-cyan-500 hover:text-cyan-600 transition-colors p-0 bg-transparent border-0"
              disabled={isLoading}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
              OJT Start Date
            </h2>
            
            <p className="text-gray-600 text-center mb-6">
              When will you start your internship?
            </p>

            <form onSubmit={handleStartDateSubmit} className="space-y-4">
              <div>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-200 bg-gray-50 text-center text-lg"
                  required
                  disabled={isLoading}
                  autoFocus
                />
                {error && (
                  <p className="text-sm text-red-500 mt-2">{error}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || !startDate}
                className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-3 rounded-lg transition-all shadow disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Saving...' : 'Save & Continue'}
              </button>
            </form>

            <p className="text-xs text-gray-500 text-center mt-4">
              Step 2 of 2 • You can update this later in your profile settings.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default OjtHoursModal;