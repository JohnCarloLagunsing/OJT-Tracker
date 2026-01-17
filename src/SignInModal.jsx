import React, { useState } from 'react';
import { SiGmail } from 'react-icons/si';
import { signInWithGoogle, signInWithEmailPassword } from './firebase/basic-firebase';
import { useNavigate } from 'react-router-dom';

function SignInModal({ isOpen, onClose, onSwitchToSignUp }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      setErrorMessage('');
      
      // Use Firebase Google authentication
      const result = await signInWithGoogle();
      
      if (result.user) {
        // User successfully signed in with Google
        console.log('Google sign-in successful:', result.user);
        
        // Close modal and redirect to dashboard
        onClose();
        navigate('/dashboard');
      }
      
    } catch (error) {
      console.error('Google sign-in error:', error);
      
      // Show user-friendly error messages
      const code = error?.code || 'unknown';
      let friendly = 'Failed to sign in with Google. Please try again.';
      
      if (code === 'auth/popup-closed-by-user') {
        friendly = 'Sign-in cancelled. Please try again.';
      } else if (code === 'auth/popup-blocked') {
        friendly = 'Popup blocked by browser. Please allow popups and try again.';
      } else if (code === 'auth/network-request-failed') {
        friendly = 'Network error. Please check your connection and try again.';
      } else if (code === 'auth/unauthorized-domain') {
        friendly = 'Unauthorized domain. Please contact support.';
      }
      
      setErrorMessage(friendly);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignIn = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      setErrorMessage('Please enter both email and password');
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage('');
      
      // Use Firebase email/password authentication
      const result = await signInWithEmailPassword(email, password);
      
      if (result.user) {
        // User successfully signed in
        console.log('Email sign-in successful:', result.user);
        
        // Close modal and redirect to dashboard
        onClose();
        navigate('/dashboard');
      }
      
    } catch (error) {
      console.error('Email sign-in error:', error);
      
      // Show user-friendly error messages
      const code = error?.code || 'unknown';
      let friendly = 'Failed to sign in. Please try again.';
      
      if (code === 'auth/user-not-found') {
        friendly = 'No account found with this email. Please sign up first.';
      } else if (code === 'auth/wrong-password') {
        friendly = 'Incorrect password. Please try again.';
      } else if (code === 'auth/invalid-email') {
        friendly = 'Invalid email address. Please check your email.';
      } else if (code === 'auth/user-disabled') {
        friendly = 'This account has been disabled. Please contact support.';
      } else if (code === 'auth/too-many-requests') {
        friendly = 'Too many failed attempts. Please try again later.';
      } else if (code === 'auth/network-request-failed') {
        friendly = 'Network error. Please check your connection and try again.';
      }
      
      setErrorMessage(friendly);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-all z-40" onClick={onClose} />
      {/* Modal Content */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 animate-fade-in z-50">
        {/* Social Login */}
        <div className="flex justify-center gap-4 mb-4">
          <button
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="bg-transparent border border-gray-300 hover:bg-gray-100 rounded-full w-15 h-15 flex items-center justify-center text-xl shadow flex-shrink-0 p-0 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            type="button"
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#EA4335]"></div>
            ) : (
              <SiGmail className="text-[#EA4335] w-8 h-8" />
            )}
          </button>
        </div>
        
        {/* Error Message */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600 text-center">{errorMessage}</p>
          </div>
        )}
        <div className="flex items-center mb-4">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="mx-2 text-gray-400 text-sm">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>
        {/* Form */}
        <form onSubmit={handleEmailSignIn} className="space-y-4">
          <input 
            type="email" 
            placeholder="Email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-cyan-200 bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed" 
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-cyan-200 bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed" 
            required
          />
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-2 rounded transition-all shadow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Signing in...' : 'SIGN IN'}
          </button>
        </form>
        <div className="mt-4 text-center text-gray-600 text-sm">
          Don't have an Account?{' '}
          <button
            className="text-cyan-600 hover:underline font-semibold bg-transparent px-2 py-1 focus:outline-none focus:ring-0 focus:border-none border-none outline-none"
            type="button"
            onClick={onSwitchToSignUp}
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}

export default SignInModal; 