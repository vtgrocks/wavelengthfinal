'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'

// Track if emulators have been connected to avoid multiple connection attempts
let emulatorsConnected = false;

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  if (!getApps().length) {
    // Important! initializeApp() is called without any arguments because Firebase App Hosting
    // integrates with the initializeApp() function to provide the environment variables needed to
    // populate the FirebaseOptions in production. It is critical that we attempt to call initializeApp()
    // without arguments.
    let firebaseApp;
    try {
      // Attempt to initialize via Firebase App Hosting environment variables
      firebaseApp = initializeApp();
    } catch (e) {
      // Only warn in production because it's normal to use the firebaseConfig to initialize
      // during development
      if (process.env.NODE_ENV === "production") {
        console.warn('Automatic initialization failed. Falling back to firebase config object.', e);
      }
      firebaseApp = initializeApp(firebaseConfig);
    }

    return getSdks(firebaseApp);
  }

  // If already initialized, return the SDKs with the already initialized App
  return getSdks(getApp());
}

export function getSdks(firebaseApp: FirebaseApp) {
  const auth = getAuth(firebaseApp);
  const firestore = getFirestore(firebaseApp);

  // Connect to emulators in development mode (only once)
  if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined' && !emulatorsConnected) {
    // Check if we're using emulators
    const useEmulators = process.env.NEXT_PUBLIC_USE_EMULATORS !== 'false';

    if (useEmulators) {
      // Connect Auth emulator
      try {
        const authEmulatorHost = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST || 'localhost:9099';
        connectAuthEmulator(auth, `http://${authEmulatorHost}`, { disableWarnings: true });
        console.log('✅ Connected to Auth emulator at', authEmulatorHost);
      } catch (e: any) {
        // Emulator already connected or error connecting
        if (e.code !== 'auth/emulator-config-failed') {
          console.warn('⚠️ Auth emulator connection:', e.message || e);
        }
      }

      // Connect Firestore emulator
      try {
        const firestoreEmulatorHost = process.env.NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST || 'localhost:8080';
        const [host, port] = firestoreEmulatorHost.split(':');
        if (host && port) {
          connectFirestoreEmulator(firestore, host, parseInt(port));
          console.log('✅ Connected to Firestore emulator at', firestoreEmulatorHost);
        }
      } catch (e: any) {
        // Emulator already connected or error connecting
        if (!e.message?.includes('already been called')) {
          console.warn('⚠️ Firestore emulator connection:', e.message || e);
        }
      }

      emulatorsConnected = true;
    }
  }

  return {
    firebaseApp,
    auth,
    firestore
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
