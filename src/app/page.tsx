
"use client";

import { useState, useRef, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { ArrowRight, ShieldCheck, Truck, Globe, AlertCircle, Loader2, Sparkles, Scissors } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import { collection, query, where, doc, setDoc, limit } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from 'embla-carousel-autoplay';

const CATEGORIES = ['All', 'Mens', 'Womens', 'Accessories', 'Bespoke'];

function ProductSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="aspect-[3/4] w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

function HeroSkeleton() {
  return (
    <section className="relative h-[80vh] flex items-center overflow-hidden bg-secondary/90">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-2xl space-y-8">
          <div className="space-y-4">
            <Skeleton className="h-16 w-full bg-white/10" />
            <Skeleton className="h-16 w-2/3 bg-white/10" />
          </div>
          <div className="space-y-3">
             <Skeleton className="h-6 w-full bg-white/10" />
             <Skeleton className="h-6 w-5/6 bg-white/10" />
          </div>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
             <Skeleton className="h-14 w-48 bg-white/10" />
             <Skeleton className="h-14 w-48 bg-white/10" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const db = useFirestore();

  const plugin = useRef(
    Autoplay({ delay: 4000, stopOnInteraction: true })
  );

  const heroRef = useMemoFirebase(() => doc(db, 'settings', 'hero'), [db]);
  const { data: heroSettings, isLoading: isHeroLoading } = useDoc(heroRef);

  // Fetch Featured Cloths for Carousel
  const featuredQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(
      collection(db, 'products'), 
      where('productType', '==', 'Cloth'),
      limit(12)
    );
  }, [db]);
  const { data: rawFeatured, isLoading: isFeaturedLoading } = useCollection(featuredQuery);

  const featuredProducts = useMemo(() => {
    if (!rawFeatured) return [];
    return [...rawFeatured].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 6);
  }, [rawFeatured]);

  // Main Cloth Collections Query
  const productsQuery = useMemoFirebase(() => {
    if (!db) return null;
    
    const baseRef = collection(db, 'products');
    if (selectedCategory === 'All') {
      return query(baseRef, where('productType', '==', 'Cloth'));
    }
    return query(baseRef, where('productType', '==', 'Cloth'), where('category', '==', selectedCategory));
  }, [db, selectedCategory]);

  const { data: rawProducts, isLoading, error } = useCollection(productsQuery);

  const products = useMemo(() => {
    if (!rawProducts) return [];
    return [...rawProducts].sort((a, b) => a.name.localeCompare(b.name));
  }, [rawProducts]);

  const heroDefaults = {
    title: "Wear the Heritage of Ghana",
    subtitle: "Experience the world's most exquisite hand-woven Kente cloths, directly from the master looms of Bonwire.",
    imageUrl: "https://picsum.photos/seed/kentehero/1920/1080",
    primaryButtonText: "Shop Collection",
    secondaryButtonText: "Our Story"
  };

  const hero = isHeroLoading ? null : (heroSettings || heroDefaults);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !db) return;

    setIsSubscribing(true);
    const subRef = doc(db, 'newsletter', newsletterEmail.toLowerCase());

    setDoc(subRef, {
      email: newsletterEmail.toLowerCase(),
      subscribedAt: new Date().toISOString()
    })
    .then(() => {
      toast({
        title: "Welcome to the Hub!",
        description: "You've successfully subscribed to our cultural updates.",
      });
      setNewsletterEmail('');
    })
    .catch((err) => {
      const permissionError = new FirestorePermissionError({
        path: subRef.path,
        operation: 'create',
        requestResourceData: { email: newsletterEmail }
      });
      errorEmitter.emit('permission-error', permissionError);
    })
    .finally(() => {
      setIsSubscribing(false);
    });
  };

  return (
    <div className="flex flex-col min-h-screen">
      {!hero ? (
        <HeroSkeleton />
      ) : (
        <section className="relative h-[80vh] flex items-center overflow-hidden animate-in fade-in duration-700">
          <div className="absolute inset-0 z-0">
            <Image 
              src={hero.imageUrl} 
              alt="Hero Kente" 
              fill 
              className="object-cover brightness-[0.4]"
              priority
            />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
            <div className="max-w-2xl">
              <h1 className="text-5xl md:text-7xl font-headline font-bold mb-6 leading-tight">
                {hero.title.includes('Ghana') ? (
                  <>
                    {hero.title.split('Ghana')[0]}
                    <span className="text-primary italic">Ghana</span>
                    {hero.title.split('Ghana')[1]}
                  </>
                ) : hero.title}
              </h1>
              <p className="text-xl md:text-2xl mb-8 font-light text-white/90 leading-relaxed">
                {hero.subtitle}
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Button size="lg" asChild className="bg-primary text-secondary hover:bg-white text-lg px-8 font-bold">
                  <Link href="#products">
                    {hero.primaryButtonText}
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="bg-black/50 border-white text-white hover:bg-white hover:text-secondary text-lg px-8 backdrop-blur-sm">
                  {hero.secondaryButtonText}
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Carousel Section */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="py-20 bg-muted/30 border-y">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <h2 className="text-3xl font-headline font-bold text-secondary">Featured Masterpieces</h2>
                <p className="text-sm text-muted-foreground uppercase tracking-widest font-bold">Authentic hand-loomed raw cloth</p>
              </div>
            </div>

            <Carousel
              opts={{
                align: "start",
                loop: true,
              }}
              plugins={[plugin.current]}
              className="w-full relative group"
            >
              <CarouselContent className="-ml-4 md:-ml-6">
                {featuredProducts.map((product) => (
                  <CarouselItem key={product.id} className="pl-4 md:pl-6 basis-full sm:basis-1/2 lg:basis-1/3">
                    <ProductCard product={product as any} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="hidden md:flex items-center justify-end gap-2 mt-8">
                <CarouselPrevious className="static translate-y-0 h-10 w-10 border-secondary/20 hover:bg-primary" />
                <CarouselNext className="static translate-y-0 h-10 w-10 border-secondary/20 hover:bg-primary" />
              </div>
            </Carousel>
          </div>
        </section>
      )}

      {/* Design Connection Teaser */}
      <section className="py-16 bg-primary/10 border-b">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full shadow-sm mb-6">
            <Scissors className="w-4 h-4 text-secondary" />
            <span className="text-xs font-bold uppercase tracking-widest text-secondary">Fashion Inspiration</span>
          </div>
          <h2 className="text-3xl font-headline font-bold text-secondary mb-4">Transform Your Weave</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            Looking for a design to match your cloth? Explore our fashion catalog and get connected with Ghana's finest couturiers.
          </p>
          <Button asChild variant="outline" className="border-secondary text-secondary hover:bg-secondary hover:text-white">
            <Link href="/designs">Explore Wearable Designs</Link>
          </Button>
        </div>
      </section>

      {/* Main Grid Section */}
      <section id="products" className="py-20 bg-background kente-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-4xl font-headline font-bold text-secondary">The Master Cloth Collection</h2>
              <div className="w-24 h-1 bg-primary mt-4"></div>
            </div>
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {CATEGORIES.map((cat) => (
                <Button
                  key={cat}
                  variant="ghost"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "font-bold transition-all",
                    selectedCategory === cat 
                      ? "border-b-2 border-primary rounded-none text-secondary" 
                      : "text-muted-foreground hover:text-secondary"
                  )}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          {error && (
            <Alert variant="destructive" className="mb-8">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Gallery Error</AlertTitle>
              <AlertDescription>
                We encountered an issue loading the cloth collection.
              </AlertDescription>
            </Alert>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product as any} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white/50 rounded-xl border-2 border-dashed">
              <p className="text-muted-foreground text-lg mb-6">
                Our showroom is currently being refreshed with new weaves.
              </p>
              {selectedCategory !== 'All' && (
                <Button onClick={() => setSelectedCategory('All')} variant="outline">
                  View All Weaves
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-secondary text-secondary-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-headline font-bold">Authentic Weaving</h3>
              <p className="text-secondary-foreground/70">Every piece is verified as genuine hand-loomed cloth from registered master weavers in Ghana.</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                <Truck className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-headline font-bold">Global Shipping</h3>
              <p className="text-secondary-foreground/70">Safe and trackable worldwide shipping via DHL Express for all our international patrons.</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                <Globe className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-headline font-bold">Ethical Sourcing</h3>
              <p className="text-secondary-foreground/70">We ensure fair trade prices for our artisans, preserving the craft and supporting local communities.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="relative py-24 overflow-hidden border-t">
        <div className="absolute inset-0 z-0">
          <Image 
            src="https://picsum.photos/seed/kente-design-bg/1200/600" 
            alt="Kente Design Pattern" 
            fill 
            className="object-cover opacity-10"
            data-ai-hint="kente pattern"
          />
          <div className="absolute inset-0 bg-primary/5" />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-headline font-bold text-secondary mb-4">Join the Hub</h2>
          <p className="text-muted-foreground mb-8">Receive updates on new collections, cultural stories, and exclusive offers.</p>
          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2">
            <input 
              type="email" 
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Your email address" 
              className="flex-1 px-4 py-3 rounded-md border border-secondary/20 focus:outline-none focus:ring-2 focus:ring-primary bg-white/80 backdrop-blur-sm"
            />
            <Button 
              type="submit"
              disabled={isSubscribing}
              className="bg-secondary text-secondary-foreground hover:bg-secondary/90 px-8 h-12"
            >
              {isSubscribing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Subscribe'}
            </Button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-secondary text-secondary-foreground py-12 border-t border-secondary-foreground/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="space-y-4">
              <h4 className="text-2xl font-headline font-bold">Lawsen Kente Hub</h4>
              <p className="text-sm text-secondary-foreground/60 leading-relaxed">
                Celebrating the golden threads of Africa. We bring authentic Ghanian luxury to your doorstep.
              </p>
            </div>
            <div>
              <h5 className="font-bold mb-4 uppercase tracking-widest text-xs">Shop</h5>
              <ul className="space-y-2 text-sm text-secondary-foreground/60">
                <li><Link href="#">Mens Collection</Link></li>
                <li><Link href="#">Womens Wraps</Link></li>
                <li><Link href="#">Graduation Stoles</Link></li>
                <li><Link href="#">Accessories</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold mb-4 uppercase tracking-widest text-xs">Company</h5>
              <ul className="space-y-2 text-sm text-secondary-foreground/60">
                <li><Link href="#">Our Story</Link></li>
                <li><Link href="#">Artisans</Link></li>
                <li><Link href="#">Shipping Policy</Link></li>
                <li><Link href="#">Contact Us</Link></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold mb-4 uppercase tracking-widest text-xs">Support</h5>
              <ul className="space-y-2 text-sm text-secondary-foreground/60">
                <li><Link href="/blog">Blog</Link></li>
                <li><Link href="#">Care Guide</Link></li>
                <li><Link href="#">Privacy Policy</Link></li>
                <li><Link href="#">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-secondary-foreground/10 flex flex-col md:flex-row justify-between items-center text-xs text-secondary-foreground/40 gap-4">
            <p>© 2024 Lawsen Kente Hub. All rights reserved.</p>
            <div className="flex space-x-6">
              <span>Handcrafted with pride in Ghana</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
