"use client";

import { useState } from 'react';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Truck, ShieldCheck, ArrowLeft, User, MessageCircle, Info, Phone, Send, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from "@/components/ui/skeleton";
import { logWhatsAppClick } from '@/lib/analytics';
import { ReviewsSection } from '@/components/reviews-section';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from '@/hooks/use-toast';
import { sendSmsInquiry } from '@/app/actions/arkesel';

function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Skeleton className="h-6 w-32 mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        <Skeleton className="aspect-[3/4] rounded-2xl" />
        <div className="flex flex-col space-y-8">
          <div>
            <Skeleton className="h-3 w-24 mb-2" />
            <Skeleton className="h-10 w-full mb-4" />
            <Skeleton className="h-8 w-24" />
          </div>
          <Separator />
          <div className="space-y-6">
            <Skeleton className="h-20 w-full rounded-xl" />
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-14 w-full rounded-md" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-14 w-full rounded-xl" />
              <Skeleton className="h-14 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const db = useFirestore();
  const [isSmsDialogOpen, setIsSmsDialogOpen] = useState(false);
  const [isSendingSms, setIsSendingSms] = useState(false);

  const productRef = useMemoFirebase(() => {
    if (!id || typeof id !== 'string') return null;
    return doc(db, 'products', id);
  }, [db, id]);

  const { data: product, isLoading } = useDoc(productRef);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto py-24 px-4 text-center">
        <h1 className="text-3xl font-headline font-bold mb-4">Masterpiece Not Found</h1>
        <p className="text-muted-foreground mb-8">The curated weaving you're looking for might have already found a home.</p>
        <Button asChild>
          <Link href="/#products">Back to Collections</Link>
        </Button>
      </div>
    );
  }

  const handleOrderDirectly = () => {
    logWhatsAppClick(db, { id: product.id, name: product.name, type: 'product' });
    const whatsappNumber = "+233541360617"; 
    const message = encodeURIComponent(`Hello Lawsen Kente Hub, I would like to inquire about the pricing and order details for this kente cloth: ${product.name}.`);
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  const handleSmsSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;

    setIsSendingSms(true);
    try {
      const result = await sendSmsInquiry(name, phone, product.name);
      if (result.success) {
        toast({
          title: "Inquiry Sent",
          description: "A manager has been notified and will contact you shortly via SMS.",
        });
        setIsSmsDialogOpen(false);
      } else {
        toast({
          variant: "destructive",
          title: "Inquiry Failed",
          description: result.error || "Could not send SMS at this time.",
        });
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred while sending your inquiry.",
      });
    } finally {
      setIsSendingSms(false);
    }
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": product.imageUrl,
    "description": product.description,
    "brand": {
      "@type": "Brand",
      "name": "Lawsen Kente Hub"
    },
    "offers": {
      "@type": "Offer",
      "priceCurrency": "USD",
      "price": product.price,
      "availability": "https://schema.org/InStock"
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link href="/#products" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Collections
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        {/* Image Section */}
        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-muted shadow-2xl">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute top-6 left-6 flex flex-col gap-2">
            <Badge className="bg-primary text-secondary px-4 py-1 text-xs font-bold shadow-lg w-fit">
              {product.collectionName || 'Original Collection'}
            </Badge>
            <Badge className="bg-secondary text-secondary-foreground px-4 py-1 text-xs font-bold shadow-lg w-fit">
              {product.category}
            </Badge>
          </div>
        </div>

        {/* Info Section */}
        <div className="flex flex-col">
          <div className="mb-8">
            <p className="text-primary font-bold tracking-widest uppercase text-xs mb-2">Hub Curated Heritage</p>
            <h1 className="text-4xl md:text-5xl font-headline font-bold text-secondary mb-4">{product.name}</h1>
            <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
               <Info className="w-4 h-4 text-secondary" />
               <span className="text-sm font-bold text-secondary uppercase tracking-widest">Price Upon Inquiry</span>
            </div>
          </div>

          <Separator className="mb-8" />

          <div className="space-y-6 mb-10">
            <div className="flex items-center space-x-4 p-4 border rounded-xl bg-white/50">
               <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="w-6 h-6 text-secondary" />
               </div>
               <div>
                 <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
                   {product.productType === "Fashion Design" ? "Designer" : "Master Weaver"}
                 </p>
                 <p className="font-headline font-bold text-secondary">
                   {product.productType === "Fashion Design" ? (product.designerName || 'Artisan Designer') : (product.weaverName || 'Bonwire Artisan')}
                 </p>
                 <p className="text-xs text-muted-foreground">{product.origin || 'Bonwire, Ashanti Region'}</p>
               </div>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-3">The Cultural Narrative</h3>
              <p className="text-lg text-foreground/80 leading-relaxed whitespace-pre-wrap">
                {product.description}
              </p>
            </div>
          </div>

          <div className="grid gap-4 mb-10">
            <Button onClick={handleOrderDirectly} className="w-full h-14 text-lg font-bold bg-green-600 hover:bg-green-700 text-white shadow-lg">
              <MessageCircle className="w-6 h-6 mr-3" />
              Inquire via WhatsApp
            </Button>
            
            <Dialog open={isSmsDialogOpen} onOpenChange={setIsSmsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full h-14 text-lg font-bold border-secondary text-secondary hover:bg-secondary/5">
                  <Phone className="w-5 h-5 mr-3" />
                  Inquire via SMS
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSmsSubmit}>
                  <DialogHeader>
                    <DialogTitle className="font-headline text-2xl">SMS Inquiry</DialogTitle>
                    <DialogDescription>
                      Leave your details and we will send you an SMS with pricing and availability for "{product.name}".
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-6 py-6">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Your Full Name</Label>
                      <Input id="name" name="name" placeholder="e.g. Kofi Mensah" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="phone">Your Phone Number</Label>
                      <Input id="phone" name="phone" placeholder="+233..." required />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" className="w-full h-12 bg-secondary" disabled={isSendingSms}>
                      {isSendingSms ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                      Request Pricing via SMS
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-4 border rounded-xl bg-white/50">
                <Truck className="w-5 h-5 text-primary" />
                <span className="text-xs font-medium">Global Shipping via DHL</span>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-xl bg-white/50">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <span className="text-xs font-medium">Hub Verification</span>
              </div>
            </div>
          </div>

          <div className="mt-auto pt-8 border-t border-dashed">
            <h5 className="font-bold text-sm mb-4">Provenance & Care</h5>
            <div className="grid grid-cols-2 gap-8 text-xs text-muted-foreground">
              <ul className="space-y-2">
                <li>• Hand-loomed silk and cotton blend.</li>
                <li>• Certified by Bonwire Cooperative.</li>
                <li>• Curated by Lawsen Hub Team.</li>
              </ul>
              <ul className="space-y-2">
                <li>• Professional dry clean only.</li>
                <li>• Protect from moisture.</li>
                <li>• Store in cool, dry environment.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <Separator className="my-16" />

      {/* Reviews Section */}
      <ReviewsSection productId={product.id} />
    </div>
  );
}
