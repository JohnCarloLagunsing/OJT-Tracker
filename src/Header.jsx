import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase/basic-firebase';

function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [ojtHours, setOjtHours] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Public navigation links (shown when not logged in)
  const publicNavLinks = [
    { label: 'HOME', to: '/' },
    { label: 'ABOUT', to: '/about' },
    { label: 'FEATURES', to: '/features'},
    { label: 'SERVICES', to:'/services'},
    { label: 'CONTACT', to: '/contact' },
  ];

  // Authenticated navigation links (shown when logged in)
  const authNavLinks = [
    { label: 'DASHBOARD', to: '/dashboard' },
  ];

  // Handle logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
      setMobileMenuOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user || null);
      
      // Fetch OJT hours if user is logged in
      if (user) {
        try {
          const userRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            setOjtHours(userDoc.data().ojtHours);
          }
        } catch (error) {
          console.error('Error fetching OJT hours:', error);
        }
      } else {
        setOjtHours(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Determine if we should show the logout button
  const shouldShowLogout = currentUser && location.pathname === '/dashboard';

  // Burger menu animation
  const BurgerIcon = ({ open, onClick }) => (
    <button
      className="md:hidden flex flex-col justify-center items-center w-10 h-10 z-50 relative focus:outline-none group bg-transparent shadow-none border-none"
      aria-label={open ? 'Close menu' : 'Open menu'}
      aria-expanded={open}
      onClick={onClick}
      style={{ background: 'none', boxShadow: 'none', border: 'none' }}
    >
      <span
        className={`block w-7 h-1 rounded-full bg-cyan-300 transition-all duration-300 ease-in-out transform ${open ? 'rotate-45 translate-y-2' : ''}`}
      ></span>
      <span
        className={`block w-7 h-1 rounded-full bg-cyan-300 transition-all duration-300 ease-in-out my-1 ${open ? 'opacity-0' : ''}`}
      ></span>
      <span
        className={`block w-7 h-1 rounded-full bg-cyan-300 transition-all duration-300 ease-in-out transform ${open ? '-rotate-45 -translate-y-2' : ''}`}
      ></span>
    </button>
  );

  return (
    <>
      <nav className="relative sticky top-0 z-50 w-full bg-white/95 backdrop-blur shadow-md flex items-center justify-between px-4 sm:px-8 md:px-10 xl:px-32 py-3 sm:py-4 lg:py-6 border-b border-white">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 bg-cyan-500 rounded-full flex items-center justify-center text-white font-extrabold text-lg sm:text-xl md:text-2xl shadow">O</div>
          <span className="font-extrabold text-lg sm:text-xl md:text-2xl text-gray-900 tracking-wide">OJT Tracker</span>
        </div>
        
        {/* Desktop Navigation */}
        <ul className="hidden md:flex gap-4 md:gap-8 xl:gap-10 text-base md:text-lg font-semibold items-center">
          {(currentUser && location.pathname === '/dashboard' ? authNavLinks : publicNavLinks).map((link) => (
            <li key={link.label}>
              <Link
                to={link.to}
                className={
                  location.pathname === link.to
                    ? 'text-cyan-600 font-bold border-b-4 border-cyan-500 pb-1 transition-all hover:text-cyan-700 hover:border-cyan-700'
                    : 'text-gray-700 hover:text-cyan-600 transition-colors pb-1 border-b-4 border-transparent hover:border-cyan-200'
                }
                style={{ letterSpacing: '0.02em' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
          {shouldShowLogout && (
            <li>
              <button
                onClick={() => setShowLogoutModal(true)}
                className="bg-cyan-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-cyan-700 transition-all shadow-sm"
                style={{ letterSpacing: '0.02em' }}
              >
                LOGOUT
              </button>
            </li>
          )}
        </ul>
        {/* Burger Icon for mobile */}
        <BurgerIcon open={mobileMenuOpen} onClick={() => setMobileMenuOpen((v) => !v)} />
      </nav>
      
      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-[64px] left-2 right-2 bg-white shadow-xl rounded-xl border border-cyan-100 z-[9999] animate-fade-in">
          <ul className="flex flex-col py-2 items-center">
            {(currentUser && location.pathname === '/dashboard' ? authNavLinks : publicNavLinks).map((link) => (
              <li key={link.label} className="w-full flex justify-center">
                <Link
                  to={link.to}
                  className={
                    location.pathname === link.to
                      ? 'block w-full text-center px-6 py-3 text-cyan-600 font-bold bg-cyan-50 rounded-lg transition-all hover:text-cyan-700 hover:bg-cyan-100'
                      : 'block w-full text-center px-6 py-3 text-gray-700 rounded-lg hover:text-cyan-600 hover:bg-cyan-50 transition-colors'
                  }
                  style={{ letterSpacing: '0.02em' }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {shouldShowLogout && (
              <li className="w-full flex justify-center">
                <button
                  onClick={() => setShowLogoutModal(true)}
                  className="block w-full text-center px-6 py-3 bg-cyan-600 text-white font-semibold rounded-lg hover:bg-cyan-700 transition-all"
                  style={{ letterSpacing: '0.02em' }}
                >
                  LOGOUT
                </button>
              </li>
            )}
          </ul>
        </div>
      )}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl p-6 w-[90%] max-w-sm text-center">
            <h2 className="text-lg font-bold text-gray-800 mb-3">Confirm Logout</h2>
            <p className="text-gray-600 mb-6">Are you sure you want to log out?</p>
            <div className="flex justify-center gap-4">
              <button
                onClick={async () => {
                  await handleLogout();
                  setShowLogoutModal(false);
                }}
                className="bg-cyan-600 text-white px-4 py-2 rounded-lg hover:bg-cyan-700 transition-all"
              >
                Yes, Logout
              </button>
              <button
                onClick={() => setShowLogoutModal(false)}
                className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Header;