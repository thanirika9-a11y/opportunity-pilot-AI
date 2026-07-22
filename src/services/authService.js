import { auth, db } from '../firebase/config';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

export const authService = {
  // Signup (Supports both Student and Admin)
  signup: async (data) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      // Update auth profile
      await updateProfile(user, {
        displayName: data.fullName
      });

      // Send verification email
      await sendEmailVerification(user);

      // Base user data
      const userData = {
        uid: user.uid,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        role: data.role || 'student', // Dynamic role
        emailVerified: false,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        accountStatus: 'active'
      };

      // Add student-specific data if applicable
      if (data.role === 'student') {
        userData.college = data.college;
        userData.department = data.department;
        userData.degree = data.degree;
        userData.currentYear = data.currentYear;
        userData.graduationYear = data.graduationYear;
        userData.profileCompletion = 20;
      }

      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), userData);

      return { user, error: null };
    } catch (error) {
      return { user: null, error: handleAuthError(error) };
    }
  },

  // Login
  login: async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Update last login
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        lastLoginAt: serverTimestamp()
      }, { merge: true });

      return { user: userCredential.user, error: null };
    } catch (error) {
      return { user: null, error: handleAuthError(error) };
    }
  },

  // Logout
  logout: async () => {
    try {
      await signOut(auth);
      return { error: null };
    } catch (error) {
      return { error: error.message };
    }
  },

  // Reset Password
  resetPassword: async (email) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { error: null };
    } catch (error) {
      return { error: handleAuthError(error) };
    }
  },
  
  // Resend Verification
  resendVerification: async () => {
    if (auth.currentUser) {
      try {
        await sendEmailVerification(auth.currentUser);
        return { error: null };
      } catch (error) {
        return { error: handleAuthError(error) };
      }
    }
    return { error: "No user logged in" };
  }
};

// Helper for error messages
const handleAuthError = (error) => {
  console.error("Auth Error:", error.code, error.message);
  switch (error.code) {
    case 'auth/email-already-in-use':
      return "This email is already registered.";
    case 'auth/invalid-email':
      return "Invalid email format.";
    case 'auth/weak-password':
      return "Password is too weak. Must be at least 6 characters.";
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return "Invalid email or password.";
    case 'auth/too-many-requests':
      return "Too many failed attempts. Please try again later.";
    default:
      return `Authentication failed: ${error.message} (${error.code})`;
  }
};
