import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult } from 'firebase/auth';
import { getAnalytics } from "firebase/analytics";

// Your Firebase configuration object
// Replace these values with your actual Firebase project configuration
// You can also use environment variables: import.meta.env.VITE_FIREBASE_API_KEY

  const firebaseConfig = {
    apiKey: "AIzaSyApgC57x51mHq2eM_A4cwBBfQ_zkShUg_o",
    authDomain: "ojt--tracker.firebaseapp.com",
    projectId: "ojt--tracker",
    storageBucket: "ojt--tracker.firebasestorage.app",
    messagingSenderId: "950858825559",
    appId: "1:950858825559:web:4333228b2599b88bfdc812",
    measurementId: "G-41583KJGR0"
  };
  
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Google Sign-in functions
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result;
  } catch (error) {
    console.error('Google sign-in error (popup):', {
      code: error?.code,
      message: error?.message,
      email: error?.customData?.email,
    });
    // Fallback to redirect for environments where popups or third-party cookies are blocked
    const fallbackErrorCodes = new Set([
      'auth/internal-error',
      'auth/popup-blocked',
      'auth/popup-closed-by-user',
      'auth/cancelled-popup-request',
      'auth/operation-not-supported-in-this-environment',
      'auth/unauthorized-domain'
    ]);
    if (error && fallbackErrorCodes.has(error.code)) {
      try {
        await signInWithRedirect(auth, googleProvider);
        return; // Redirect will navigate away
      } catch (redirectError) {
        console.error('Google sign-in error (redirect fallback):', {
          code: redirectError?.code,
          message: redirectError?.message,
          email: redirectError?.customData?.email,
        });
        throw redirectError;
      }
    }
    throw error;
  }
};

// Force redirect-only flow (use this if popup keeps failing)
export const signInWithGoogleRedirectOnly = async () => {
  try {
    await signInWithRedirect(auth, googleProvider);
    return; // navigation follows
  } catch (error) {
    console.error('Google sign-in error (redirect-only):', {
      code: error?.code,
      message: error?.message,
      email: error?.customData?.email,
    });
    throw error;
  }
};

export const signInWithGoogleRedirect = async () => {
  try {
    await signInWithRedirect(auth, googleProvider);
  } catch (error) {
    console.error('Google redirect sign-in error:', error);
    throw error;
  }
};

export const getGoogleRedirectResult = async () => {
  try {
    const result = await getRedirectResult(auth);
    if (!result) return null;

    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken || null;
    const user = result.user || null;

    return { result, credential, token, user };
  } catch (error) {
    const credentialFromError = GoogleAuthProvider.credentialFromError(error);
    console.error('Google redirect result error:', {
      code: error?.code,
      message: error?.message,
      email: error?.customData?.email,
      credentialFromError,
    });
    throw error;
  }
};

export default app;
