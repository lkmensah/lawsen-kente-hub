
"use client";

import { useState, useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import Image from 'next/image';
import Link from 'next/link';
import { Palette, Scissors, User, Sparkles, MessageCircle, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from '@/lib/utils';
import { logWhatsAppClick } from '@/lib/analytics';
import { AdsensePlaceholder } from '@/components/adsense-placeholder';
import { AmazonAffiliatePlaceholder } from '@/components/amazon-affiliate';

function DesignSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="aspect-[3/4] w-full rounded-2xl" />
      <div className="space-y-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

function HeroSkeleton() {
  return (
    <section className="relative h-[60vh] flex items-center overflow-hidden bg-secondary/90">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-2xl space-y-6 text-center mx-auto">
          <Skeleton className="h-12 w-2/3 mx-auto bg-white/10" />
          <Skeleton className="h-6 w-full bg-white/10" />
          <Skeleton className="h-6 w-5/6 mx-auto bg-white/10" />
        </div>
      </div>
    </section>
  );
}

export default function DesignsPage() {
  const [activeGender, setActiveGender] = useState<'All' | 'Mens' | 'Womens'>('All');
  const db = useFirestore();

  const heroRef = useMemoFirebase(() => doc(db, 'settings', 'hero-designs'), [db]);
  const { data: heroSettings, isLoading: isHeroLoading } = useDoc(heroRef);

  const designsQuery = useMemoFirebase(() => {
    if (!db) return null;
    const baseRef = collection(db, 'products');
    
    // Specifically fetch "Fashion Design" type for this page
    if (activeGender === 'All') {
      return query(baseRef, where('productType', '==', 'Fashion Design'));
    }
    return query(
      baseRef, 
      where('productType', '==', 'Fashion Design'),
      where('category', '==', activeGender)
    );
  }, [db, activeGender]);

  const { data: rawDesigns, isLoading: isDesignsLoading } = useCollection(designsQuery);

  const designs = useMemo(() => {
    if (!rawDesigns) return [];
    return [...rawDesigns].sort((a, b) => a.name.localeCompare(b.name));
  }, [rawDesigns]);

  const handleConnectDesigner = (design: any) => {
    logWhatsAppClick(db, { id: design.id, name: design.name, type: 'product' });
    const whatsappNumber = "+233541360617"; 
    const message = encodeURIComponent(`Hello Lawsen Kente Hub, I am interested in this fashion design: ${design.name}. Can you connect me with the designer?`);
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  const heroDefaults = {
    title: "Wearable Heritage",
    subtitle: "Step into a world where ancient weaving meets modern luxury. Browse our curated fashion catalog of wearable heritage.",
    imageUrl: "https://picsum.photos/seed/kente-fashion-bg/1920/600",
  };

  const hero = isHeroLoading ? null : (heroSettings || heroDefaults);

  return (
    <div className="min-h-screen bg-background">
      {/* Dynamic Hero Section */}
      {!hero ? (
        <HeroSkeleton />
      ) : (
        <section className="relative h-[60vh] flex items-center overflow-hidden animate-in fade-in duration-700">
          <div className="absolute inset-0 z-0">
            <Image 
              src={hero.imageUrl} 
              alt="Fashion Hero" 
              fill 
              className="object-cover brightness-[0.4]"
              priority
            />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-4 text-center text-white">
            <Badge className="bg-primary text-secondary mb-4 px-4 py-1 font-bold uppercase tracking-widest">
              Fashion Catalog
            </Badge>
            <h1 className="text-4xl md:text-6xl font-headline font-bold mb-6">
              {hero.title}
            </h1>
            <p className="text-xl text-white/80 max-w-2xl mx-auto font-light leading-relaxed">
              {hero.subtitle}
            </p>
            
            <div className="mt-12 flex flex-wrap justify-center gap-4">
              {['All', 'Mens', 'Womens'].map((gender) => (
                <Button
                  key={gender}
                  variant="default"
                  onClick={() => setActiveGender(gender as any)}
                  className={cn(
                    "rounded-full px-8 transition-all font-bold text-white bg-primary hover:bg-primary/90 shadow-lg border-none",
                    activeGender !== gender && "opacity-70 hover:opacity-100"
                  )}
                >
                  {gender === 'All' ? 'All Designs' : gender === 'Mens' ? 'Men' : 'Women'}
                </Button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Grid Section with Sidebar for Ads */}
      <section className="py-20 max-w-7xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Main Content */}
          <div className="flex-1">
            {isDesignsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => (
                  <DesignSkeleton key={i} />
                ))}
              </div>
            ) : designs && designs.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                {designs.map((design) => (
                  <Card key={design.id} className="group border-none shadow-md hover:shadow-2xl transition-all duration-500 overflow-hidden bg-white">
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <Image 
                        src={design.imageUrl} 
                        alt={design.name} 
                        fill 
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-6 text-center">
                        <p className="text-white text-sm mb-4 line-clamp-3">{design.description}</p>
                        <Button 
                          onClick={() => handleConnectDesigner(design)}
                          className="bg-primary text-secondary hover:bg-white border-none font-bold gap-2"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Connect to Designer
                        </Button>
                      </div>
                      <Badge className="absolute top-4 left-4 bg-primary/90 text-secondary font-bold">
                        {design.category}
                      </Badge>
                    </div>
                    <CardHeader className="p-4 space-y-1">
                      <p className="text-[10px] text-primary font-bold uppercase tracking-widest flex items-center gap-1">
                        <Scissors className="w-3 h-3" />
                        {design.designerName || 'Couture Design'}
                      </p>
                      <h3 className="text-xl font-headline font-bold text-secondary line-clamp-1">
                        {design.name}
                      </h3>
                    </CardHeader>
                    <CardContent className="px-4 pb-4 pt-0">
                      <Button 
                        variant="link" 
                        className="p-0 h-auto text-primary font-bold text-xs"
                        onClick={() => handleConnectDesigner(design)}
                      >
                        Click to get designer's contact details
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-32 border-2 border-dashed rounded-3xl">
                 <Palette className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
                 <h3 className="text-2xl font-headline font-bold text-muted-foreground">No fashion designs found</h3>
                 <p className="text-muted-foreground mt-2">Our partners are currently tailoring new collections.</p>
              </div>
            )}
          </div>

          {/* Ad Sidebar */}
          <aside className="w-full lg:w-80 space-y-8 shrink-0">
            <div className="sticky top-24 space-y-8">
              <AmazonAffiliatePlaceholder />
              <AdsensePlaceholder className="min-h-[400px]" />
            </div>
          </aside>
        </div>
      </section>

      {/* Connection Info */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-8">
            <Sparkles className="w-8 h-8 text-secondary" />
          </div>
          <h2 className="text-3xl font-headline font-bold text-secondary mb-6">Exquisite Craftsmanship, Verified Mastery</h2>
          <p className="text-muted-foreground max-w-3xl mx-auto mb-12 leading-relaxed text-lg">
            Our partner couturiers are elite, hand-verified artisans whose expertise in African luxury is beyond doubt. Every designer in the Lawsen Hub circle is a master of their craft, dedicated to delivering a bespoke fit that celebrates your individuality with royal grace. If you find a style you love, we'll connect you directly to the verified couturier who will hand-tailor it to fit you gorgeously.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="bg-white p-6 rounded-2xl shadow-sm">
              <h4 className="font-bold text-secondary mb-2">1. Choose Your Cloth</h4>
              <p className="text-muted-foreground text-sm">Select an authentic hand-woven weave from our master collection.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm">
              <h4 className="font-bold text-secondary mb-2">2. Pick a Style</h4>
              <p className="text-muted-foreground text-sm">Browse this catalog for inspiration on how to wear your heritage.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm">
              <h4 className="font-bold text-secondary mb-2">3. Verified Fit</h4>
              <p className="text-muted-foreground text-sm">Connect with designers whose experience ensures a perfect, gorgeous fit.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
