import React, { useState, useEffect, useCallback } from 'react';
import { signInWithGoogle, signUpWithEmailPassword, auth } from './firebase/basic-firebase';
import { updateProfile } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

function SignUpModal({ isOpen, onClose, onSwitchToSignIn }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('signup');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordValid, setIsPasswordValid] = useState(true);
  const [isUsernameValid, setIsUsernameValid] = useState(true);
  const [isEmailValid, setIsEmailValid] = useState(true);
  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [shouldBlinkUsername, setShouldBlinkUsername] = useState(false);
  const [shouldBlinkEmail, setShouldBlinkEmail] = useState(false);
  const [shouldBlinkPassword, setShouldBlinkPassword] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [errorToastVisible, setErrorToastVisible] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState('');

  // Toast component
  const Toast = ({ message, isVisible, onClose }) => (
    <div className={`fixed top-8 left-1/2 z-[60] transform -translate-x-1/2 transition-all duration-300 ${
      isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
    }`}>
      <div className="bg-green-500 text-white px-8 py-6 rounded-xl shadow-2xl flex items-center space-x-4 min-w-[340px]">
        {/* Animated Check Icon */}
        <div className="flex-shrink-0">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <svg 
              className="w-6 h-6 text-green-500 animate-pulse" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={3} 
                d="M5 13l4 4L19 7"
                className="animate-[draw_0.5s_ease-in-out]"
              />
            </svg>
          </div>
        </div>
        <div className="flex-1">
          <p className="font-semibold text-base">{message}</p>
        </div>
      </div>
    </div>
  );

  // Error Toast component
  const ErrorToast = ({ message, isVisible, onClose }) => (
    <div className={`fixed top-8 left-1/2 z-[60] transform -translate-x-1/2 transition-all duration-300 ${
      isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'
    }`}>
      <div className="bg-red-500 text-white px-8 py-6 rounded-xl shadow-2xl flex items-center space-x-4 min-w-[340px]">
        <div className="flex-shrink-0">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <svg 
              className="w-6 h-6 text-red-500 animate-pulse" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={3} 
                d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              />
            </svg>
          </div>
        </div>
        <div className="flex-1">
          <p className="font-semibold text-base">{message}</p>
        </div>
      </div>
    </div>
  );

  // Debounce function
  const debounce = useCallback((func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
  }, []);

  // Check if username exists
  const checkUsername = async (username) => {
    if (!username || username.length < 3) return;
    
    setIsCheckingUsername(true);
    try {
      const response = await fetch('http://localhost:5000/api/signup/check-username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      
      const result = await response.json();
      if (result.exists) {
        setIsUsernameValid(false);
        setUsernameError('Username already in use');
      } else {
        setIsUsernameValid(true);
        setUsernameError('');
      }
    } catch (error) {
      console.error('Username check error:', error);
    } finally {
      setIsCheckingUsername(false);
    }
  };

  // Check if email exists
  const checkEmail = async (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) return;
    
    setIsCheckingEmail(true);
    try {
      const response = await fetch('http://localhost:5000/api/signup/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      const result = await response.json();
      if (result.exists) {
        setIsEmailValid(false);
        setEmailError('Email already in use');
      } else {
        setIsEmailValid(true);
        setEmailError('');
      }
    } catch (error) {
      console.error('Email check error:', error);
    } finally {
      setIsCheckingEmail(false);
    }
  };

  // Debounced check functions
  const debouncedCheckUsername = useCallback(debounce(checkUsername, 500), []);
  const debouncedCheckEmail = useCallback(debounce(checkEmail, 500), []);

  const blinkWarning = (setBlink) => {
    setBlink(true);
    setTimeout(() => setBlink(false), 5000);
  };

  // handling submit
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    let hasError = false;
  
    // Validate username
    if (!isUsernameValid || !username) {
      blinkWarning(setShouldBlinkUsername);
      hasError = true;
    }
  
    // Validate email
    if (!isEmailValid || !email) {
      blinkWarning(setShouldBlinkEmail);
      hasError = true;
    }
  
    // Validate password
    if (!validatePassword(password)) {
      setIsPasswordValid(false);
      blinkWarning(setShouldBlinkPassword);
      hasError = true;
    }
  
    // If any errors, don't proceed
    if (hasError) return;
  
    setIsLoading(true);
  
    try {
      // Use Firebase email/password signup
      const result = await signUpWithEmailPassword(email, password, username);
      
      if (result.user) {
        // User successfully created account
        console.log('Sign-up successful:', result.user);
        
        // Show toast notification
        setShowToast(true);
        
        // Clear form fields
        setUsername('');
        setEmail('');
        setPassword('');
        
        // Reset validation states
        setIsUsernameValid(true);
        setIsEmailValid(true);
        setIsPasswordValid(true);
        setUsernameError('');
        setEmailError('');
        
        // Hide toast and redirect to dashboard after 2 seconds
        setTimeout(() => {
          setShowToast(false);
          onClose();
          navigate('/dashboard');
        }, 2000);
      }
    } catch (error) {
      console.error('Sign-up error:', error);
      
      // Show user-friendly error messages
      const code = error?.code || 'unknown';
      let friendly = 'Failed to create account. Please try again.';
      
      if (code === 'auth/email-already-in-use') {
        friendly = 'This email is already registered. Please sign in instead.';
        setEmailError('Email already in use');
        setIsEmailValid(false);
      } else if (code === 'auth/invalid-email') {
        friendly = 'Invalid email address. Please check your email.';
        setEmailError('Invalid email format');
        setIsEmailValid(false);
      } else if (code === 'auth/weak-password') {
        friendly = 'Password is too weak. Please use a stronger password.';
        setIsPasswordValid(false);
      } else if (code === 'auth/network-request-failed') {
        friendly = 'Network error. Please check your connection and try again.';
      }
      
      setErrorToastMessage(friendly);
      setErrorToastVisible(true);
      setTimeout(() => setErrorToastVisible(false), 3500);
    } finally {
      setIsLoading(false);
    }
  };

  //password validation function
  const validatePassword = (value) => {
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return strongPasswordRegex.test(value);
  };

  // Reset error states when user starts typing
  const handleUsernameChange = (e) => {
    const value = e.target.value;
    setUsername(value);
    
    // Reset validation state immediately when typing
    setIsUsernameValid(true);
    setUsernameError('');
    
    // Trigger debounced check
    debouncedCheckUsername(value);
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    
    // Reset validation state immediately when typing
    setIsEmailValid(true);
    setEmailError('');
    
    // Trigger debounced check
    debouncedCheckEmail(value);
  };

  // handle google signup
  const handleGoogleSignUp = async () => {
    try {
      setIsLoading(true);
      
      // Use Firebase Google authentication
      const result = await signInWithGoogle();
      
      if (result.user) {
        // User successfully signed in with Google
        console.log('Google sign-up successful:', result.user);
        
        // Ask for the user's name (prefill with existing displayName if present)
        const currentDisplayName = result.user.displayName || '';
        const inputName = window.prompt('Enter your name to complete your profile:', currentDisplayName);
        
        if (typeof inputName === 'string') {
          const trimmedName = inputName.trim();
          if (trimmedName && trimmedName !== currentDisplayName) {
            try {
              await updateProfile(result.user, { displayName: trimmedName });
              console.log('Display name updated to:', trimmedName);
            } catch (profileErr) {
              console.error('Failed to update display name:', profileErr);
            }
          }
        }
        
        // You can access user info like:
        // result.user.displayName - user's name
        // result.user.email - user's email
        // result.user.photoURL - user's profile picture
        // result.user.uid - unique user ID
        
        // Show success message
        // Optional: You can also show a success toast
        setShowToast(true);
        
        // Close modal and redirect
        onClose();
      }
      
    } catch (error) {
      console.error('Google sign-up error:', error);
      
      // Show error toast with code for quick diagnosis
      const code = error?.code || 'unknown';
      const message = error?.message || 'Failed to sign up with Google.';
      let friendly = 'Failed to sign up with Google. Please try again.';
      if (code === 'auth/popup-closed-by-user') friendly = 'Popup closed. Please try again and complete sign in.';
      if (code === 'auth/popup-blocked') friendly = 'Popup was blocked by the browser. Allow popups for this site.';
      if (code === 'auth/unauthorized-domain') friendly = 'Unauthorized domain. Add this origin in Firebase Authorized domains.';
      if (code === 'auth/internal-error') friendly = 'Internal error from Google. Try Incognito and check authorized domains.';
      if (code === 'auth/network-request-failed') friendly = 'Network error. Check your connection and try again.';

      setErrorToastMessage(`${friendly} (${code})`);
      setErrorToastVisible(true);
      setTimeout(() => setErrorToastVisible(false), 3500);
      
      setIsLoading(false);
    }
  };

  // No redirect handling needed - popup only (Option A)
  // useEffect(() => {
  //   // Removed redirect handling for popup-only mode
  // }, []);

  if (!isOpen) return null;

  return (
    <>
      {/* Toast Notification */}
      <Toast 
        message="Signup successful!" 
        isVisible={showToast}
        onClose={() => setShowToast(false)}
      />
      <ErrorToast 
        message={errorToastMessage}
        isVisible={errorToastVisible}
        onClose={() => setErrorToastVisible(false)}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-all z-40" onClick={onClose} />
        
        {/* Modal Content */}
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 z-50">
          {/* Close Button */}
        
          <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Create Account</h2>
          
          {/* Social Login */}
          <div className="flex justify-center gap-4 mb-4 ">
            <button
              className="bg-white border border-gray-300 hover:border-gray-300 hover:bg-gray-100 hover:shadow-lg rounded-lg px-6 py-3 flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              type="button"
              onClick={handleGoogleSignUp}
              disabled={isLoading}
              title="Sign up with Google"
            >
              {/* Google Icon SVG */}
              <svg width="20" height="20" viewBox="0 0 24 24" className="mr-2">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span className="text-sm font-medium text-gray-700 ">
                {isLoading ? 'Loading...' : 'Continue with Google'}
              </span>
            </button>
          </div>

          <div className="flex items-center mb-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="mx-3 text-gray-400 text-sm">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>
          
          {/* Manual Form */}
          <div className="space-y-4">
            <div>
              <input 
                type="text" 
                placeholder="Username" 
                value={username} 
                onChange={handleUsernameChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 bg-gray-50 transition-all ${
                  isUsernameValid ? 'border-gray-300 focus:ring-cyan-200' : 'border-red-500 focus:ring-red-300'
                }`}
                required
              />
              {isCheckingUsername && (
                <p className="text-sm mt-1 text-gray-500">
                  Checking username...
                </p>
              )}
              {!isUsernameValid && usernameError && !isCheckingUsername && (
                <p className={`text-sm mt-1 text-red-500 ${shouldBlinkUsername ? 'animate-pulse' : ''}`}>
                {usernameError}
              </p>
              )}
            </div>
            
            <div>
              <input 
                type="email" 
                placeholder="Email" 
                value={email} 
                onChange={handleEmailChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 bg-gray-50 transition-all ${
                  isEmailValid ? 'border-gray-300 focus:ring-cyan-200' : 'border-red-500 focus:ring-red-300'
                }`}
                required
              />
              {isCheckingEmail && (
                <p className="text-sm mt-1 text-gray-500">
                  Checking email...
                </p>
              )}
              {!isEmailValid && emailError && !isCheckingEmail && (
               <p className={`text-sm mt-1 text-red-500 ${shouldBlinkEmail ? 'animate-pulse' : ''}`}>
               {emailError}
             </p>
              )}
            </div>
            
            <div>
              <input 
                type="password" 
                placeholder="Password" 
                value={password} 
                onChange={(e) => {
                  const value = e.target.value;
                  setPassword(value);
                  setIsPasswordValid(value === '' || validatePassword(value)); // only validate if user starts typing
                }}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 bg-gray-50 transition-all ${
                  password === '' ? 'border-gray-300 focus:ring-cyan-200' : 
                  isPasswordValid ? 'border-gray-300 focus:ring-cyan-200' : 'border-red-500 focus:ring-red-300'
                }`}
                required
              />
              {password !== '' && !isPasswordValid && (
                <p className={`text-sm mt-1 text-red-500 ${shouldBlinkPassword ? 'animate-pulse' : ''}`}>
                  Password must be at least 8 characters and include an uppercase letter, lowercase letter, and a number.
                </p>
              )}
            </div>
            
            <button 
              onClick={handleSubmit}
              disabled={isLoading || !username || !email || !password}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-3 rounded-lg transition-all shadow "
            >
              {isLoading ? 'Creating Account...' : 'CREATE ACCOUNT'}
            </button>
          </div>
          
          <div className="mt-6 text-center text-gray-600 text-sm">
            Already have an account?{' '}
            <button
              className="text-cyan-600 hover:underline font-semibold bg-transparent border-none outline-none p-0 focus:outline-none focus:ring-0"
              type="button"
              onClick={onSwitchToSignIn}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes draw {
          0% {
            stroke-dasharray: 0 100;
          }
          100% {
            stroke-dasharray: 100 0;
          }
        }
      `}</style>
    </>
  );
}

export default SignUpModal;