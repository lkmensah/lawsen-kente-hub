
"use client";

import { useState } from 'react';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, limit, orderBy } from 'firebase/firestore';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Calendar, User, ArrowLeft, Share2, Link as LinkIcon, MessageCircle, Facebook, Twitter, Instagram, Youtube, Tag, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { AdsensePlaceholder } from '@/components/adsense-placeholder';
import { AmazonAffiliatePlaceholder } from '@/components/amazon-affiliate';
import { toast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardContent } from '@/components/ui/card';

// Custom TikTok Icon SVG
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.86-.6-4.12-1.31a6.38 6.38 0 0 1-1.87-1.5v7.41c.02 1.48-.44 3-.15 4.54 1.05 4.57-4.43 7.74-8.23 5.43-3.12-1.92-3.8-6.12-1.46-8.83 1.11-1.27 2.74-2 4.43-2.02.04 1.34.02 2.68.02 4.01-1.12.02-2.3.49-2.85 1.47-.69 1.2-.44 2.87.58 3.79 1.05.95 2.81.93 3.76-.11.58-.63.78-1.51.77-2.3V0h.02z"/>
  </svg>
);

function BlogDetailSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <Skeleton className="h-[60vh] min-h-[400px] w-full" />
      <div className="max-w-6xl mx-auto px-4 mt-12">
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="flex-1">
            <Skeleton className="h-6 w-32 mb-12" />
            <Skeleton className="h-20 w-full mb-12" />
            <div className="space-y-4 mb-16">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
            <Separator className="my-16" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
          <aside className="w-full lg:w-80 space-y-8">
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-96 w-full rounded-lg" />
          </aside>
        </div>
      </div>
    </div>
  );
}

function RelatedStories({ category, currentId }: { category: string, currentId: string }) {
  const db = useFirestore();
  const relatedQuery = useMemoFirebase(() => {
    if (!db || !category) return null;
    return query(
      collection(db, 'blog'),
      where('category', '==', category),
      orderBy('createdAt', 'desc'),
      limit(4)
    );
  }, [db, category]);

  const { data: relatedPosts, isLoading } = useCollection(relatedQuery);

  const filteredPosts = relatedPosts?.filter(p => p.id !== currentId).slice(0, 3);

  if (isLoading || !filteredPosts || filteredPosts.length === 0) return null;

  return (
    <div className="mt-20">
      <h3 className="text-2xl font-headline font-bold text-secondary mb-8">Related Heritage Stories</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {filteredPosts.map((post) => (
          <Card key={post.id} className="group border-none shadow-md hover:shadow-lg transition-all overflow-hidden">
            <Link href={`/blog/${post.id}`}>
              <div className="relative aspect-video">
                <Image src={post.imageUrl} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <CardHeader className="p-4 space-y-2">
                <Badge variant="secondary" className="w-fit text-[10px] uppercase font-bold">{post.category}</Badge>
                <h4 className="font-headline font-bold text-secondary line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                  {post.title}
                </h4>
              </CardHeader>
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function BlogPostDetail() {
  const { id } = useParams();
  const db = useFirestore();
  const [isShareOpen, setIsShareOpen] = useState(false);

  const postRef = useMemoFirebase(() => {
    if (!id || typeof id !== 'string') return null;
    return doc(db, 'blog', id);
  }, [db, id]);

  const { data: post, isLoading } = useDoc(postRef);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareTitle = post?.title || 'Lawsen Kente Hub Story';
  const shareText = post?.summary || 'Discover the heritage of Ghanaian Kente.';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: "Link Copied",
        description: "Story link has been copied to your clipboard.",
      });
      setIsShareOpen(false);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Copy Failed",
        description: "Could not copy the link.",
      });
    }
  };

  const shareViaWebAPI = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        setIsShareOpen(false);
      } catch (err) {
        // Handle cancel or error
      }
    } else {
      handleCopyLink();
    }
  };

  const shareToWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareTitle + ': ' + shareUrl)}`, '_blank');
    setIsShareOpen(false);
  };

  const shareToFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
    setIsShareOpen(false);
  };

  const shareToTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`, '_blank');
    setIsShareOpen(false);
  };

  const handleGenericShare = (platform: string) => {
    handleCopyLink();
    toast({
      title: `Link Copied for ${platform}`,
      description: `Open ${platform} and paste the link to share this story.`,
    });
  };

  if (isLoading) {
    return <BlogDetailSkeleton />;
  }

  if (!post) {
    return (
      <div className="max-w-xl mx-auto py-24 px-4 text-center">
        <h1 className="text-3xl font-headline font-bold mb-4">Story Not Found</h1>
        <p className="text-muted-foreground mb-8">This piece of heritage may have been archived.</p>
        <Button asChild>
          <Link href="/blog">Back to Blog</Link>
        </Button>
      </div>
    );
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "image": post.imageUrl,
    "author": {
      "@type": "Person",
      "name": post.author
    },
    "publisher": {
      "@type": "Organization",
      "name": "Lawsen Kente Hub",
      "logo": {
        "@type": "ImageObject",
        "url": "https://picsum.photos/seed/kente-logo/200/200"
      }
    },
    "datePublished": post.createdAt,
    "description": post.summary
  };

  return (
    <article className="min-h-screen bg-background pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="relative h-[60vh] min-h-[400px]">
        <Image 
          src={post.imageUrl} 
          alt={post.title} 
          fill 
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
          <div className="max-w-4xl mx-auto">
            <Badge className="bg-primary text-secondary px-4 py-1 mb-6 font-bold uppercase tracking-widest text-xs">
              {post.category || 'Cultural Wisdom'}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-headline font-bold text-white mb-6 leading-tight">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-6 text-white/80 text-sm font-medium">
              <span className="flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                By {post.author}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                {post.createdAt ? format(new Date(post.createdAt), 'MMMM dd, yyyy') : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-12">
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="flex-1">
            <Link href="/blog" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-12 transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Blog
            </Link>

            <div className="text-2xl font-headline text-secondary leading-relaxed mb-12 italic border-l-4 border-primary pl-8 py-2">
              {post.summary}
            </div>

            <div 
              className="prose prose-lg prose-headings:font-headline prose-headings:text-secondary prose-p:text-foreground/80 max-w-none leading-loose font-body mb-16"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-16 items-center">
                <Tag className="w-4 h-4 text-muted-foreground mr-2" />
                {post.tags.map((tag: string) => (
                  <Badge key={tag} variant="outline" className="text-muted-foreground border-muted-foreground/20">
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}

            <AdsensePlaceholder className="mb-16" />

            <Separator className="my-16" />

            <div className="bg-secondary/5 rounded-2xl p-8 border border-secondary/10 flex flex-col md:flex-row items-center justify-between gap-6 mb-16">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                   <User className="w-8 h-8 text-secondary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">About the Author</p>
                  <p className="text-xl font-headline font-bold text-secondary">{post.author}</p>
                  <p className="text-sm text-muted-foreground">Master Curator & Cultural Guardian at Lawsen Kente Hub.</p>
                </div>
              </div>

              <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Share2 className="w-4 h-4" />
                    Share Story
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="text-center font-headline text-2xl">Share this Wisdom</DialogTitle>
                  </DialogHeader>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6">
                    <Button variant="outline" className="flex flex-col h-24 gap-2 hover:bg-primary/5 border-primary/20" onClick={shareToWhatsApp}>
                      <MessageCircle className="w-8 h-8 text-green-500" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">WhatsApp</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col h-24 gap-2 hover:bg-primary/5 border-primary/20" onClick={shareToFacebook}>
                      <Facebook className="w-8 h-8 text-blue-600" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Facebook</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col h-24 gap-2 hover:bg-primary/5 border-primary/20" onClick={shareToTwitter}>
                      <Twitter className="w-8 h-8 text-sky-500" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">X (Twitter)</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col h-24 gap-2 hover:bg-primary/5 border-primary/20" onClick={() => handleGenericShare('Instagram')}>
                      <Instagram className="w-8 h-8 text-pink-600" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Instagram</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col h-24 gap-2 hover:bg-primary/5 border-primary/20" onClick={() => handleGenericShare('TikTok')}>
                      <TikTokIcon className="w-8 h-8 text-black" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">TikTok</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col h-24 gap-2 hover:bg-primary/5 border-primary/20" onClick={() => handleGenericShare('YouTube')}>
                      <Youtube className="w-8 h-8 text-red-600" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">YouTube</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col h-24 gap-2 hover:bg-primary/5 border-primary/20" onClick={handleCopyLink}>
                      <LinkIcon className="w-8 h-8 text-secondary" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Copy Link</span>
                    </Button>
                    <Button variant="outline" className="flex flex-col h-24 gap-2 hover:bg-primary/5 border-primary/20" onClick={shareViaWebAPI}>
                      <Share2 className="w-8 h-8 text-primary" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">More</span>
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <Separator className="my-16" />

            <RelatedStories category={post.category} currentId={post.id} />
          </div>

          <aside className="w-full lg:w-80 space-y-8">
            <AmazonAffiliatePlaceholder />
            <div className="sticky top-24">
               <AdsensePlaceholder className="h-[400px]" />
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
