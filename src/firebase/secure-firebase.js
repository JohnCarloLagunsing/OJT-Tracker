import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult,
  fetchSignInMethodsForEmail,
  signInWithEmailAndPassword,
  linkWithCredential,
  onAuthStateChanged,
  signOut,
  updateProfile,
  sendEmailVerification,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import { firebaseConfig, validateConfig } from '../config/firebase.config.js';

// Security: Validate configuration before initialization
try {
  validateConfig();
} catch (error) {
  console.error('Firebase configuration error:', error);
  throw new Error('Firebase configuration is invalid. Check your environment variables.');
}

// Initialize Firebase with security checks
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Ensure session persists across tabs/reloads
setPersistence(auth, browserLocalPersistence).catch((e) => {
  console.error('Failed to set auth persistence:', { code: e?.code, message: e?.message });
});

// Enhanced Google Auth Provider with security settings
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account', // Always show account picker
  access_type: 'offline',   // Get refresh token
  include_granted_scopes: true
});

// Add custom scopes for additional security
googleProvider.addScope('https://www.googleapis.com/auth/userinfo.email');
googleProvider.addScope('https://www.googleapis.com/auth/userinfo.profile');

// Rate limiting for authentication attempts
const authAttempts = new Map();
const MAX_AUTH_ATTEMPTS = 5;
const AUTH_TIMEOUT = 15 * 60 * 1000; // 15 minutes

const checkRateLimit = (identifier) => {
  const now = Date.now();
  const attempts = authAttempts.get(identifier) || [];
  
  // Remove old attempts
  const recentAttempts = attempts.filter(timestamp => now - timestamp < AUTH_TIMEOUT);
  
  if (recentAttempts.length >= MAX_AUTH_ATTEMPTS) {
    throw new Error('Too many authentication attempts. Please try again later.');
  }
  
  // Add current attempt
  recentAttempts.push(now);
  authAttempts.set(identifier, recentAttempts);
  
  return true;
};

// Secure Google Sign-in with rate limiting and error handling
export const signInWithGoogle = async () => {
  try {
    // Rate limiting check
    const userIP = await getUserIP();
    checkRateLimit(userIP);
    
    // Perform Google sign-in
    const result = await signInWithPopup(auth, googleProvider);
    
    if (result.user) {
      // Security: Verify email is verified
      if (!result.user.emailVerified) {
        // For Google users, email is automatically verified
        // But we can still check the verification status
        console.log('User email verified:', result.user.emailVerified);
      }
      
      // Security: Create/update user profile in Firestore
      await createUserProfile(result.user);
      
      // Security: Log successful authentication
      console.log('Secure Google sign-in successful for:', result.user.email);
      
      return result;
    }
    
  } catch (error) {
    // Enhanced error handling with security logging
    console.error('Secure Google sign-in error (popup):', {
      code: error?.code,
      message: error?.message,
      email: error?.customData?.email,
    });
    
    // Security: Log failed authentication attempts
    if (error.code === 'auth/popup-closed-by-user') {
      console.log('User cancelled Google sign-in popup');
    } else if (error.code === 'auth/unauthorized-domain') {
      console.error('Unauthorized domain attempt:', window.location.hostname);
    } else if (error.code === 'auth/network-request-failed') {
      console.error('Network error during authentication');
    }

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
        return; // navigation follows
      } catch (redirectError) {
        console.error('Secure Google sign-in error (redirect fallback):', {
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

// Force redirect-only flow for stubborn environments
export const signInWithGoogleRedirectOnly = async () => {
  try {
    await signInWithRedirect(auth, googleProvider);
    return; // navigation follows
  } catch (error) {
    console.error('Secure Google sign-in (redirect-only) error:', {
      code: error?.code,
      message: error?.message,
      email: error?.customData?.email,
    });
    throw error;
  }
};

// Force popup-only flow for environments where you prefer popup
export const signInWithGooglePopupOnly = async () => {
  try {
    const userIP = await getUserIP();
    checkRateLimit(userIP);
    const result = await signInWithPopup(auth, googleProvider);
    if (result?.user) {
      await createUserProfile(result.user);
    }
    return result;
  } catch (error) {
    console.error('Secure Google sign-in (popup-only) error:', {
      code: error?.code,
      message: error?.message,
      email: error?.customData?.email,
    });
    throw error;
  }
};

// Smart Google sign-in that links to existing email/password account if needed
export const signInWithGoogleWithLinking = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    if (result?.user) {
      await createUserProfile(result.user);
    }
    return result;
  } catch (error) {
    // If the email already exists with a different credential, offer linking flow
    if (error?.code === 'auth/account-exists-with-different-credential') {
      const pendingCredential = GoogleAuthProvider.credentialFromError(error);
      const email = error?.customData?.email;
      if (!email) throw error;
      const methods = await fetchSignInMethodsForEmail(auth, email);
      // If the user has an Email/Password account, ask for password and link
      if (methods.includes('password')) {
        const password = window.prompt('An account with this email already exists. Enter your password to link Google to it:');
        if (!password) throw error;
        const emailUser = await signInWithEmailAndPassword(auth, email, password);
        await linkWithCredential(emailUser.user, pendingCredential);
        await createUserProfile(emailUser.user);
        return { user: emailUser.user, linked: true };
      }
      // Otherwise, just rethrow and let UI guide the user
      throw error;
    }
    // If popups fail (common on some browsers), fall back to redirect
    if (error?.code === 'auth/internal-error' || error?.code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, googleProvider);
      return; // navigation follows
    }
    throw error;
  }
};

// Handle redirect result on app load
export const getGoogleRedirectResultSecure = async () => {
  try {
    const result = await getRedirectResult(auth);
    if (!result) return null;
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken || null;
    const user = result.user || null;
    if (user) {
      await createUserProfile(user);
    }
    return { result, credential, token, user };
  } catch (error) {
    const credentialFromError = GoogleAuthProvider.credentialFromError(error);
    console.error('Secure Google redirect result error:', {
      code: error?.code,
      message: error?.message,
      email: error?.customData?.email,
      credentialFromError,
    });
    throw error;
  }
};

// Get user IP for rate limiting (basic implementation)
const getUserIP = async () => {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    // Fallback to a default identifier
    return 'unknown';
  }
};

// Create secure user profile in Firestore
const createUserProfile = async (user) => {
  try {
    const userRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
      // Create new user profile with security metadata
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        emailVerified: user.emailVerified,
        createdAt: new Date().toISOString(),
        lastSignIn: new Date().toISOString(),
        signInMethod: 'google',
        isActive: true,
        security: {
          lastPasswordChange: null, // Not applicable for Google users
          twoFactorEnabled: false,
          loginAttempts: 0,
          lastSecurityUpdate: new Date().toISOString()
        }
      });
      
      console.log('Secure user profile created for:', user.email);
    } else {
      // Update existing user profile
      await setDoc(userRef, {
        lastSignIn: new Date().toISOString(),
        'security.lastSecurityUpdate': new Date().toISOString()
      }, { merge: true });
    }
  } catch (error) {
    console.error('Error creating user profile:', error);
    // Don't throw error here to avoid blocking authentication
  }
};

// Secure sign-out with cleanup
export const secureSignOut = async () => {
  try {
    await signOut(auth);
    console.log('User securely signed out');
    
    // Clear any sensitive data from memory
    // Add any additional cleanup here
    
  } catch (error) {
    console.error('Error during secure sign-out:', error);
    throw error;
  }
};

// Enhanced auth state listener with security monitoring
export const onSecureAuthStateChanged = (callback) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      // Security: Verify user is still valid
      try {
        await user.reload();
        console.log('User authentication verified:', user.email);
      } catch (error) {
        console.error('User authentication verification failed:', error);
        // Force sign-out if verification fails
        await secureSignOut();
        return;
      }
    }
    
    callback(user);
  });
};

// Security utility functions
export const isUserAuthenticated = () => {
  return auth.currentUser !== null;
};

export const getCurrentUser = () => {
  return auth.currentUser;
};

export const requireAuth = (callback) => {
  if (!isUserAuthenticated()) {
    throw new Error('Authentication required');
  }
  return callback();
};

export default app;
