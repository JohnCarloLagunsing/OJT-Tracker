import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase/basic-firebase';
import Home from './Home.jsx';
import About from './About.jsx';
import Header from './Header.jsx';
import Contact from './Contact.jsx';
import Services from './Services.jsx';
import Features from './Features.jsx';
import Dashboard from './Dashboard.jsx';
import OjtHoursModal from './OjtHoursModal.jsx';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <motion.div
              initial={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex-1 w-full"
            >
              <Home />
            </motion.div>
          }
        />
        <Route
          path="/about"
          element={
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="flex-1 w-full"
            >
              <About />
            </motion.div>
          }
        />
        <Route
          path="/features"
          element={
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="flex-1 w-full"
            >
              <Features/>
            </motion.div>
          }
        />
        <Route
          path="/services"
          element={
            <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="flex-1 w-full"
          >
              <Services />
            </motion.div>
          }
        />
        <Route
          path="/contact"
          element={
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="flex-1 w-full"
            >
              <Contact />
            </motion.div>
          }
        />
        <Route
          path="/dashboard"
          element={
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex-1 w-full"
            >
              <Dashboard />
            </motion.div>
          }
        />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const [showOJTModal, setShowOJTModal] = useState(false);

  // Debug: Log modal state changes
  useEffect(() => {
    console.log('App showOJTModal state changed to:', showOJTModal);
  }, [showOJTModal]);

  useEffect(() => {
    // Check if device is mobile (touch device)
    const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    if (isHome && !isMobile) {
      // Only hide overflow on desktop devices
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      // Allow scrolling on mobile devices and non-home pages
      document.body.style.overflow = 'auto';
      document.documentElement.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
      document.documentElement.style.overflow = 'auto';
    };
  }, [isHome]);

  // Check if user needs to set OJT hours
  useEffect(() => {
    let timeoutId;
    
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          console.log('Auth state changed, user signed in:', user.uid);
          
          // Add a delay to ensure modals are closed and UI is settled
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          const userRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userRef);
          
          const ojtHours = userDoc.exists() ? userDoc.data()?.ojtHours : null;
          console.log('Checking OJT hours - Document exists:', userDoc.exists(), 'Has hours:', ojtHours);
          
          // Show modal if user doesn't have OJT hours set
          if (!userDoc.exists() || !ojtHours) {
            console.log('No OJT hours found, showing modal');
            // Clear any existing timeout
            if (timeoutId) clearTimeout(timeoutId);
            
            // Set timeout to ensure UI is ready
            timeoutId = setTimeout(() => {
              console.log('Setting showOJTModal to true');
              setShowOJTModal(true);
            }, 500);
          } else {
            console.log('User already has OJT hours set:', ojtHours);
          }
        } catch (error) {
          console.error('Error checking OJT hours:', error);
          // If Firestore connection error, show a helpful message
          if (error.code === 'unavailable' || error.message?.includes('WebChannelConnection')) {
            console.error('⚠️ Firestore is not enabled! Please enable it in Firebase Console.');
            alert('⚠️ Firestore database is not enabled. Please enable it in Firebase Console to continue.');
          }
        }
      } else {
        // User signed out
        setShowOJTModal(false);
      }
    });

    return () => {
      unsubscribe();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  return (
    <div className={`min-h-screen bg-gradient-to-br from-cyan-50 to-cyan-100 flex flex-col font-sans overflow-x-hidden overflow-y-auto`}>
      <Header />
      <AnimatedRoutes />
      <OjtHoursModal isOpen={showOJTModal} onClose={() => setShowOJTModal(false)} />
      {/* Fade-in animation keyframes */}
      <style>{`
        .animate-fade-in {
          animation: fadeIn 0.4s cubic-bezier(0.4,0,0.2,1);
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: none; }
        }
      `}</style>
    </div>
  );
}

export default App;