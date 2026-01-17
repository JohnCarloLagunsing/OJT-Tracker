import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';

// Simple Firebase configuration using environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "ojt--tracker.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "ojt--tracker",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "ojt--tracker.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "YOUR_MESSAGING_SENDER_ID",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "YOUR_APP_ID"
};

// Log configuration for debugging
console.log('Firebase config loaded:', {
  apiKey: firebaseConfig.apiKey ? 'Present' : 'Missing',
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  hasStorageBucket: !!firebaseConfig.storageBucket,
  hasMessagingSenderId: !!firebaseConfig.messagingSenderId,
  hasAppId: !!firebaseConfig.appId
});

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

// Add connection error handling
console.log('Firestore initialized for project:', firebaseConfig.projectId);

// Initialize Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Google Sign-in function - POPUP ONLY (Option A)
export const signInWithGoogle = async () => {
  try {
    console.log('Attempting Google sign-in with popup...');
    const result = await signInWithPopup(auth, googleProvider);
    console.log('Popup sign-in successful:', result.user);
    return result;
  } catch (error) {
    console.error('Popup sign-in failed:', error);
    
    // Provide helpful error messages for popup issues
    if (error.code === 'auth/popup-blocked') {
      throw new Error('Popup blocked by browser. Please allow popups for this site and try again.');
    } else if (error.code === 'auth/popup-closed-by-user') {
      throw new Error('Sign-in cancelled. Please try again.');
    } else if (error.code === 'auth/unauthorized-domain') {
      throw new Error('Unauthorized domain. Please contact support.');
    }
    
    throw error;
  }
};

// Handle redirect result when user comes back
// Handle redirect result when user comes back
export const handleRedirectResult = async () => {
  try {
    const result = await getRedirectResult(auth);
    if (result) {
      console.log('Redirect sign-in successful:', result.user);
      return result;
    }
    return null;
  } catch (error) {
    console.error('Redirect result error:', error);
    throw error;
  }
};

// Create user with email and password
export const signUpWithEmailPassword = async (email, password, displayName) => {
  try {
    console.log('Creating user with email:', email);
    const result = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update display name if provided
    if (displayName && result.user) {
      await updateProfile(result.user, { displayName });
    }
    
    // Create user profile in Firestore
    if (result.user) {
      const userRef = doc(db, 'users', result.user.uid);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        await setDoc(userRef, {
          uid: result.user.uid,
          email: result.user.email,
          displayName: displayName || result.user.displayName || '',
          emailVerified: result.user.emailVerified || false,
          createdAt: new Date().toISOString(),
          lastSignIn: new Date().toISOString(),
          signInMethod: 'email'
        });
      }
    }
    
    console.log('User created successfully:', result.user.email);
    return result;
  } catch (error) {
    console.error('Sign-up error:', error);
    throw error;
  }
};

// Sign in with email and password
export const signInWithEmailPassword = async (email, password) => {
  try {
    console.log('Signing in with email:', email);
    const result = await signInWithEmailAndPassword(auth, email, password);
    
    // Update last sign in time
    if (result.user) {
      const userRef = doc(db, 'users', result.user.uid);
      await setDoc(userRef, {
        lastSignIn: new Date().toISOString()
      }, { merge: true });
    }
    
    console.log('Sign-in successful:', result.user.email);
    return result;
  } catch (error) {
    console.error('Sign-in error:', error);
    throw error;
  }
};

export default app;
