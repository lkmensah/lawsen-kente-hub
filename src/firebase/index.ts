
'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage';

/**
 * Initializes Firebase and returns initialized SDK instances.
 * This is designed to be called once on the client side.
 */
export function initializeFirebase() {
  const existingApps = getApps();
  
  let firebaseApp: FirebaseApp;
  
  if (!existingApps.length) {
    try {
      // Attempt to initialize via automatic environment variables (Firebase App Hosting)
      firebaseApp = initializeApp();
    } catch (e) {
      // Fallback to static configuration (Local development or missing env vars)
      firebaseApp = initializeApp(firebaseConfig);
    }
  } else {
    firebaseApp = getApp();
  }

  return getSdks(firebaseApp);
}

/**
 * Returns the relevant SDK instances for a given Firebase App.
 */
export function getSdks(firebaseApp: FirebaseApp) {
  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: getFirestore(firebaseApp),
    storage: getStorage(firebaseApp)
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
