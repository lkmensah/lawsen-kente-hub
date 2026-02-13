
'use client';

import { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { Star, User, MessageSquare, Send, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function ReviewsSection({ productId }: { productId: string }) {
  const [userName, setUserName] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const db = useFirestore();

  const reviewsQuery = useMemoFirebase(() => {
    if (!db || !productId) return null;
    return query(
      collection(db, 'products', productId, 'reviews'),
      orderBy('createdAt', 'desc')
    );
  }, [db, productId]);

  const { data: reviews, isLoading } = useCollection(reviewsQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !userName || !comment) return;

    setIsSubmitting(true);
    const reviewData = {
      productId,
      userName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
      serverCreatedAt: serverTimestamp(),
    };

    addDocumentNonBlocking(collection(db, 'products', productId, 'reviews'), reviewData)
      .then(() => {
        toast({
          title: "Review Submitted",
          description: "Thank you for sharing your experience with the Hub.",
        });
        setUserName('');
        setComment('');
        setRating(5);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const averageRating = reviews && reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="mt-20 space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-headline font-bold text-secondary flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-primary" />
            Customer Experiences
          </h2>
          <p className="text-muted-foreground mt-2">Authentic testimonials from our global heritage community.</p>
        </div>
        {averageRating && (
          <div className="flex items-center gap-4 bg-primary/10 px-6 py-3 rounded-2xl border border-primary/20">
            <div className="text-4xl font-headline font-bold text-secondary">{averageRating}</div>
            <div className="flex flex-col">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={cn("w-4 h-4 fill-primary text-primary", i >= Math.round(Number(averageRating)) && "text-muted opacity-30 fill-transparent")} />
                ))}
              </div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{reviews?.length} Reviews</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Review Form */}
        <div className="lg:col-span-1">
          <Card className="border-none shadow-xl bg-white sticky top-24">
            <CardHeader>
              <CardTitle className="font-headline text-xl text-secondary">Share Your Story</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="transition-transform hover:scale-125 focus:outline-none"
                      >
                        <Star className={cn("w-8 h-8 transition-colors", star <= rating ? "fill-primary text-primary" : "text-muted opacity-30")} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Your Name</label>
                  <Input 
                    placeholder="e.g. Ama Serwaa" 
                    value={userName} 
                    onChange={(e) => setUserName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Your Experience</label>
                  <Textarea 
                    placeholder="Describe the quality, weave, and heritage..." 
                    value={comment} 
                    onChange={(e) => setComment(e.target.value)}
                    required
                    className="min-h-[100px]"
                  />
                </div>
                <Button type="submit" className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 font-bold h-12 gap-2" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Post Experience
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Review List */}
        <div className="lg:col-span-2 space-y-6">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-muted/20 animate-pulse rounded-2xl" />
            ))
          ) : reviews && reviews.length > 0 ? (
            reviews.map((review) => (
              <div key={review.id} className="bg-white p-8 rounded-2xl shadow-sm border border-secondary/5 transition-all hover:shadow-md animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <User className="w-5 h-5 text-secondary" />
                    </div>
                    <div>
                      <p className="font-headline font-bold text-secondary">{review.userName}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                        {review.createdAt ? format(new Date(review.createdAt), 'MMM dd, yyyy') : 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={cn("w-3 h-3 fill-primary text-primary", i >= review.rating && "text-muted opacity-30 fill-transparent")} />
                    ))}
                  </div>
                </div>
                <p className="text-foreground/80 leading-relaxed italic">&ldquo;{review.comment}&rdquo;</p>
              </div>
            ))
          ) : (
            <div className="text-center py-20 bg-muted/10 rounded-3xl border-2 border-dashed border-secondary/10">
              <MessageSquare className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
              <h3 className="text-xl font-headline font-bold text-muted-foreground">No experiences shared yet.</h3>
              <p className="text-muted-foreground">Be the first to share your heritage story for this piece.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
