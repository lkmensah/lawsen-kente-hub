
"use client";

import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, User, ArrowRight, Pencil, Trash2, Tag, BookOpen } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from "@/components/ui/skeleton";

function BlogSkeleton() {
  return (
    <Card className="border-none shadow-xl overflow-hidden flex flex-col">
      <Skeleton className="aspect-video w-full" />
      <CardHeader className="space-y-3 pb-4">
        <div className="flex gap-4">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-6 w-full" />
      </CardHeader>
      <CardContent className="flex-1">
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-5/6" />
      </CardContent>
      <CardFooter className="pt-0 mt-4">
        <Skeleton className="h-8 w-24" />
      </CardFooter>
    </Card>
  );
}

function HeroSkeleton() {
  return (
    <section className="relative h-[40vh] flex items-center overflow-hidden bg-secondary/90">
      <div className="relative z-10 max-w-7xl mx-auto px-4 w-full">
        <div className="max-w-2xl space-y-4 text-center mx-auto">
          <Skeleton className="h-10 w-1/2 mx-auto bg-white/10" />
          <Skeleton className="h-4 w-full bg-white/10" />
        </div>
      </div>
    </section>
  );
}

export default function BlogListPage() {
  const db = useFirestore();
  const { user } = useUser();

  const heroRef = useMemoFirebase(() => doc(db, 'settings', 'hero-blog'), [db]);
  const { data: heroSettings, isLoading: isHeroLoading } = useDoc(heroRef);

  const blogQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'blog'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: posts, isLoading } = useCollection(blogQuery);

  const handleDelete = (postId: string, title: string) => {
    if (confirm(`Are you sure you want to delete the story: "${title}"?`)) {
      deleteDocumentNonBlocking(doc(db, 'blog', postId));
      toast({ title: "Story Deleted", description: "The cultural entry has been removed." });
    }
  };

  const heroDefaults = {
    title: "The Kente Blog",
    subtitle: "Exploring the hidden symbols, ancient techniques, and vibrant history behind every thread of Ghanian royalty.",
    imageUrl: "https://picsum.photos/seed/kenteblog/1920/400",
  };

  const hero = isHeroLoading ? null : (heroSettings || heroDefaults);

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Blog Hero Section */}
      {!hero ? (
        <HeroSkeleton />
      ) : (
        <section className="relative h-[40vh] flex items-center overflow-hidden animate-in fade-in duration-700">
          <div className="absolute inset-0 z-0">
            <Image 
              src={hero.imageUrl} 
              alt="Blog Hero" 
              fill 
              className="object-cover brightness-[0.4]"
              priority
            />
          </div>
          <div className="relative z-10 max-w-7xl mx-auto px-4 text-center text-white">
            <Badge variant="secondary" className="mb-4">Cultural Heritage</Badge>
            <h1 className="text-4xl md:text-5xl font-headline font-bold mb-4">{hero.title}</h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto font-light">
              {hero.subtitle}
            </p>
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 mt-16">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[...Array(6)].map((_, i) => (
              <BlogSkeleton key={i} />
            ))}
          </div>
        ) : posts && posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {posts.map((post: any) => (
              <Card key={post.id} className="group border-none shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden flex flex-col relative">
                <div className="relative aspect-video overflow-hidden">
                  <Image 
                    src={post.imageUrl} 
                    alt={post.title} 
                    fill 
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <Badge className="absolute top-4 left-4 bg-primary text-secondary font-bold">
                    {post.category || 'Cultural Wisdom'}
                  </Badge>

                  {/* Manager Actions Overlay */}
                  {user && (
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button asChild size="icon" variant="secondary" className="h-8 w-8 rounded-full">
                        <Link href={`/upload?id=${post.id}&type=blog`}>
                          <Pencil className="w-4 h-4" />
                        </Link>
                      </Button>
                      <Button 
                        size="icon" 
                        variant="destructive" 
                        className="h-8 w-8 rounded-full"
                        onClick={() => handleDelete(post.id, post.title)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
                <CardHeader className="space-y-3 pb-4">
                  <div className="flex items-center text-xs text-muted-foreground gap-4">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {post.createdAt ? format(new Date(post.createdAt), 'MMM dd, yyyy') : 'N/A'}
                    </span>
                    <span className="flex items-center gap-1 uppercase tracking-widest font-bold text-[10px]">
                      <User className="w-3 h-3" />
                      {post.author}
                    </span>
                  </div>
                  <h2 className="text-2xl font-headline font-bold text-secondary leading-tight group-hover:text-primary transition-colors">
                    {post.title}
                  </h2>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-muted-foreground line-clamp-3 leading-relaxed mb-4">
                    {post.summary}
                  </p>
                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {post.tags.slice(0, 3).map((tag: string) => (
                        <span key={tag} className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Tag className="w-2.5 h-2.5" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
                <CardFooter className="pt-0 border-t mt-4">
                  <Button variant="link" asChild className="p-0 text-secondary font-bold hover:text-primary hover:no-underline flex items-center gap-2">
                    <Link href={`/blog/${post.id}`}>
                      Read Story
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white/50 rounded-2xl border-2 border-dashed">
            <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-2xl font-headline font-bold text-muted-foreground">The blog is currently quiet.</h3>
            <p className="text-muted-foreground mt-2">New stories of heritage are being prepared for publishing.</p>
          </div>
        )}
      </div>
    </div>
  );
}
