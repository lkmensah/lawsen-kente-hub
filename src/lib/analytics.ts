
'use client';

import { collection, addDoc, Firestore, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export type AnalyticsItemType = 'product' | 'blog' | 'cart';

/**
 * Logs a WhatsApp order interest click to Firestore.
 * This is used to track which items are most popular.
 */
export function logWhatsAppClick(
  db: Firestore | null,
  item: { id: string; name: string; type: AnalyticsItemType }
) {
  if (!db) return;

  const analyticsRef = collection(db, 'analytics');
  const eventData = {
    type: 'whatsapp_click',
    itemId: item.id,
    itemName: item.name,
    itemType: item.type,
    timestamp: new Date().toISOString(),
    createdAt: serverTimestamp(),
  };

  addDoc(analyticsRef, eventData).catch((err) => {
    // Silence analytics errors in the UI for users, but prepare for debug
    const permissionError = new FirestorePermissionError({
      path: analyticsRef.path,
      operation: 'create',
      requestResourceData: eventData,
    });
    // We don't necessarily want to interrupt the user's order flow with a toast,
    // so we just emit for internal debugging if needed.
    errorEmitter.emit('permission-error', permissionError);
  });
}
