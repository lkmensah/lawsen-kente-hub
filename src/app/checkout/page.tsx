
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to home since we now use direct WhatsApp ordering
    router.replace('/');
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
      <h1 className="text-xl font-bold">Redirecting to Gallery...</h1>
      <p className="text-muted-foreground">Our ordering process has been simplified to direct WhatsApp communication.</p>
    </div>
  );
}
