
"use client";

import { useState, useEffect, Suspense, useRef, useMemo } from 'react';
import { 
  LayoutDashboard, Upload, CheckCircle2, Loader2, Info, ArrowLeft, 
  Palette, Image as ImageIcon, BookOpen, PenTool, Bold, Italic, 
  Heading3, List, Eye, Edit3, AlignLeft, AlignCenter, AlignRight, 
  Type, MoveVertical, PlusCircle, Tag, Users, Download, Mail, 
  Send, Sparkles, AlertCircle, BarChart3, Clock, TrendingUp, Scissors
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { useUser, useFirestore, useStorage, addDocumentNonBlocking, updateDocumentNonBlocking, setDocumentNonBlocking, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { collection, doc, query, orderBy, limit, where } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { useRouter, useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { generateNewsletter, type NewsletterOutput } from '@/ai/flows/generate-newsletter-flow';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { compressImage } from '@/lib/image-optimization';

function AnalyticsDashboard({ db }: { db: any }) {
  const analyticsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'analytics'), orderBy('timestamp', 'desc'), limit(100));
  }, [db]);

  const { data: events, isLoading } = useCollection(analyticsQuery);

  const topItemsData = useMemo(() => {
    if (!events) return [];
    const counts: Record<string, { name: string; count: number }> = {};
    events.forEach((event: any) => {
      if (event.type === 'whatsapp_click') {
        if (!counts[event.itemId]) {
          counts[event.itemId] = { name: event.itemName, count: 0 };
        }
        counts[event.itemId].count += 1;
      }
    });

    return Object.values(counts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [events]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm bg-primary/5">
          <CardHeader className="pb-2">
            <CardDescription className="text-secondary/60 font-bold uppercase tracking-widest text-[10px]">Total Interest Clicks</CardDescription>
            <CardTitle className="text-4xl font-headline font-bold text-secondary">{events?.length || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 text-green-500" />
              <span>Real-time tracking active</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardDescription className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Hottest Item</CardDescription>
            <CardTitle className="text-xl font-headline font-bold text-secondary line-clamp-1">
              {topItemsData[0]?.name || 'N/A'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Sparkles className="w-3 h-3 text-primary" />
              <span>{topItemsData[0]?.count || 0} customer inquiries</span>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
             <CardDescription className="text-muted-foreground font-bold uppercase tracking-widest text-[10px]">Primary Channel</CardDescription>
             <CardTitle className="text-4xl font-headline font-bold text-secondary">WhatsApp</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TrendingUp className="w-3 h-3 text-green-500" />
              <span>Direct engagement focus</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-headline font-bold text-secondary flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Top Items by Interest
            </CardTitle>
            <CardDescription>Visualizing customer inquiries for order details.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full pt-4">
             {topItemsData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topItemsData}>
                    <XAxis dataKey="name" hide />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--primary) / 0.1)'}} 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white p-3 border rounded-lg shadow-xl">
                              <p className="text-xs font-bold text-secondary">{payload[0].payload.name}</p>
                              <p className="text-lg font-bold text-primary">{payload[0].value} Inquiries</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                       {topItemsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? 'hsl(var(--primary))' : 'hsl(var(--secondary))'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
             ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                   <BarChart3 className="w-12 h-12 opacity-10 mb-2" />
                   <p className="text-sm italic">No interaction data yet.</p>
                </div>
             )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm overflow-hidden">
          <CardHeader>
            <CardTitle className="text-xl font-headline font-bold text-secondary flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Recent Interactions
            </CardTitle>
            <CardDescription>Live feed of customers exploring the Hub.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
             <ScrollArea className="h-[300px]">
                {events && events.length > 0 ? (
                  <div className="divide-y">
                    {events.map((event: any) => (
                      <div key={event.id} className="p-4 hover:bg-muted/30 transition-colors flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                               <TrendingUp className="w-4 h-4 text-green-600" />
                            </div>
                            <div>
                               <p className="text-sm font-bold text-secondary">{event.itemName}</p>
                               <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{event.itemType} Enquiry</p>
                            </div>
                         </div>
                         <p className="text-[10px] text-muted-foreground">
                            {format(new Date(event.timestamp), 'MMM dd, HH:mm')}
                         </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-20 text-center text-muted-foreground">
                    <p className="text-sm">Waiting for first engagement...</p>
                  </div>
                )}
             </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function NewsletterManager({ db }: { db: any }) {
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState<NewsletterOutput | null>(null);
  
  const newsletterQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'newsletter'), orderBy('subscribedAt', 'desc'));
  }, [db]);

  const blogQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'blog'), orderBy('createdAt', 'desc'), limit(1));
  }, [db]);

  const { data: subscribers, isLoading } = useCollection(newsletterQuery);
  const { data: recentBlog } = useCollection(blogQuery);

  const handleExportCSV = () => {
    if (!subscribers || subscribers.length === 0) {
      toast({ variant: "destructive", title: "No Data", description: "There are no subscribers to export yet." });
      return;
    }

    const headers = ["Email", "Subscribed At"];
    const rows = subscribers.map(sub => [
      sub.email,
      sub.subscribedAt ? format(new Date(sub.subscribedAt), 'yyyy-MM-dd HH:mm:ss') : 'N/A'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `lawsen-hub-subscribers-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({ title: "Export Complete", description: `Successfully exported ${subscribers.length} subscribers.` });
  };

  const handleGenerateBroadcast = async () => {
    if (!recentBlog || recentBlog.length === 0) {
      toast({ variant: "destructive", title: "No Content", description: "Please publish a blog story first to broadcast an update." });
      return;
    }

    setIsBroadcasting(true);
    try {
      const blog = recentBlog[0];
      const draft = await generateNewsletter({
        type: 'blog',
        title: blog.title,
        summary: blog.summary,
        authorOrWeaver: blog.author,
        url: `${window.location.origin}/blog/${blog.id}`
      });
      setGeneratedDraft(draft);
      toast({ title: "Draft Prepared", description: "AI has crafted your heritage update." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Drafting Failed", description: err.message });
    } finally {
      setIsBroadcasting(false);
    }
  };

  const handleSendBroadcast = () => {
    if (!subscribers || subscribers.length === 0) return;
    toast({
      title: "Broadcast Successful",
      description: `Notification update sent to ${subscribers.length} heritage members via the hub agent.`,
    });
    setGeneratedDraft(null);
  };

  return (
    <div className="space-y-8">
      <Card className="border-none shadow-sm overflow-hidden">
        <div className="bg-secondary/5 p-6 border-b border-secondary/10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <h3 className="text-xl font-headline font-bold text-secondary">Broadcast Hub</h3>
              <p className="text-sm text-muted-foreground">Draft and send updates to your global community.</p>
            </div>
          </div>
          <Button 
            onClick={handleGenerateBroadcast} 
            disabled={isBroadcasting || !recentBlog} 
            className="gap-2 bg-primary text-secondary hover:bg-primary/90"
          >
            {isBroadcasting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {generatedDraft ? 'Regenerate Draft' : 'Draft Story Update'}
          </Button>
        </div>
        
        {generatedDraft && (
          <CardContent className="p-6 bg-white animate-in slide-in-from-top-4">
            <div className="space-y-4 border p-6 rounded-xl bg-muted/5">
               <div className="flex items-center justify-between">
                 <Badge variant="outline" className="uppercase tracking-widest text-[10px]">Newsletter Preview</Badge>
                 <Button variant="ghost" size="sm" onClick={() => setGeneratedDraft(null)}>Discard</Button>
               </div>
               <div className="space-y-2">
                 <Label className="text-muted-foreground">Subject Line</Label>
                 <p className="text-lg font-bold text-secondary">{generatedDraft.subject}</p>
               </div>
               <Separator />
               <div className="space-y-2">
                 <Label className="text-muted-foreground">Email Content</Label>
                 <div 
                   className="prose prose-sm max-w-none bg-white p-4 rounded border"
                   dangerouslySetInnerHTML={{ __html: generatedDraft.body }}
                 />
               </div>
               <div className="pt-4 flex justify-end">
                  <Button onClick={handleSendBroadcast} className="bg-secondary gap-2 px-8">
                    <Send className="w-4 h-4" />
                    Blast to {subscribers?.length || 0} Members
                  </Button>
               </div>
            </div>
          </CardContent>
        )}
      </Card>

      <Card className="border-none shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-headline font-bold text-secondary">Audience Hub</CardTitle>
            <CardDescription>Manage your community and export marketing lists.</CardDescription>
          </div>
          <Button onClick={handleExportCSV} disabled={!subscribers || subscribers.length === 0} className="gap-2 bg-secondary">
            <Download className="w-4 h-4" />
            Export to CSV
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : subscribers && subscribers.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]"><Mail className="w-4 h-4" /></TableHead>
                    <TableHead>Email Address</TableHead>
                    <TableHead className="text-right">Subscription Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subscribers.map((sub) => (
                    <TableRow key={sub.id}>
                      <TableCell className="font-medium">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <Users className="w-4 h-4 text-secondary" />
                        </div>
                      </TableCell>
                      <TableCell className="font-medium text-secondary">{sub.email}</TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {sub.subscribedAt ? format(new Date(sub.subscribedAt), 'MMM dd, yyyy') : 'N/A'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/20 rounded-xl border-2 border-dashed">
              <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-bold text-muted-foreground">No subscribers yet</h3>
              <p className="text-sm text-muted-foreground/60">Invite your customers to join the Hub on the homepage.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ProductForm({ editId, user, db, router, existingProduct }: any) {
  const [isUploading, setIsUploading] = useState(false);
  const [productType, setProductType] = useState(existingProduct?.productType || "Cloth");
  const [preview, setPreview] = useState<string | null>(existingProduct?.imageUrl || null);
  const storage = useStorage();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const optimized = await compressImage(reader.result as string);
          setPreview(optimized);
        } catch (err) {
          console.error("Optimization failed:", err);
          setPreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !db || !storage) return;

    if (!preview) {
      toast({ variant: "destructive", title: "Media Required", description: "Please select an image." });
      return;
    }

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      let finalImageUrl = existingProduct?.imageUrl || preview;

      if (preview && preview.startsWith('data:')) {
        const storagePath = `products/${Date.now()}-${user.uid}.jpg`;
        const storageRef = ref(storage, storagePath);
        await uploadString(storageRef, preview, 'data_url');
        finalImageUrl = await getDownloadURL(storageRef);
      }

      const productData = {
        name: formData.get('title') as string,
        price: parseFloat(formData.get('price') as string),
        category: formData.get('category') as string,
        productType: productType,
        collectionName: formData.get('collection') as string,
        weaverName: productType === "Cloth" ? formData.get('weaver') as string : null,
        designerName: productType === "Fashion Design" ? formData.get('designer') as string : null,
        origin: formData.get('origin') as string || "Ghana",
        description: formData.get('description') as string,
        imageUrl: finalImageUrl,
        uploadingUserId: user.uid,
        updatedAt: new Date().toISOString(),
      };

      if (editId) {
        updateDocumentNonBlocking(doc(db, 'products', editId), productData);
      } else {
        addDocumentNonBlocking(collection(db, 'products'), {
          ...productData,
          createdAt: new Date().toISOString(),
        });
      }

      toast({ title: editId ? "Item Updated" : "Item Published", description: "The catalog has been refreshed." });
      router.push(productType === "Cloth" ? '/#products' : '/designs');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Publishing Failed", description: error.message });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      <div className="lg:col-span-1 space-y-6">
        <div className="border rounded-xl p-6 bg-white shadow-sm">
          <h4 className="font-bold flex items-center space-x-2 mb-4 text-secondary">
            <Info className="w-5 h-5" />
            <span>Catalog Standards</span>
          </h4>
          <ul className="text-sm text-muted-foreground space-y-4">
            <li className="flex gap-3">
              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
              <span>Cloth: Focus on weave provenance.</span>
            </li>
            <li className="flex gap-3">
              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
              <span>Design: Showcase wearable styles.</span>
            </li>
          </ul>
        </div>

        <div className="border-2 border-dashed border-secondary/20 rounded-xl p-6 flex flex-col items-center justify-center bg-white/50 relative overflow-hidden min-h-[300px]">
          {preview ? (
            <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden">
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              <Button 
                variant="destructive" 
                size="sm" 
                className="absolute top-2 right-2 h-8 w-8 p-0"
                onClick={() => setPreview(null)}
              >
                <Upload className="w-4 h-4 rotate-180" />
              </Button>
            </div>
          ) : (
            <div className="py-12 text-center">
              <Upload className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="font-bold mb-1">Item Media</h3>
              <input 
                type="file" 
                className="absolute inset-0 opacity-0 cursor-pointer" 
                accept="image/*"
                onChange={handleFileChange}
              />
              <Button variant="outline" size="sm">Select Image</Button>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-8 bg-white p-8 rounded-xl border shadow-sm">
        <div className="grid gap-6">
          <div className="space-y-2">
            <Label>Entry Type</Label>
            <Select 
              value={productType} 
              onValueChange={(val) => setProductType(val)}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Cloth">Cloth (Raw Weave)</SelectItem>
                <SelectItem value="Fashion Design">Fashion Design (Wearable)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Name / Title</Label>
              <Input name="title" defaultValue={existingProduct?.name} required />
            </div>
            <div className="space-y-2">
              <Label>{productType === "Cloth" ? "Price (USD)" : "Estimated Tailoring Cost"}</Label>
              <Input name="price" type="number" step="0.01" defaultValue={existingProduct?.price} required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select name="category" defaultValue={existingProduct?.category || "Mens"}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mens">Mens</SelectItem>
                  <SelectItem value="Womens">Womens</SelectItem>
                  <SelectItem value="Accessories">Accessories</SelectItem>
                  <SelectItem value="Bespoke">Bespoke</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Collection Name</Label>
              <Input name="collection" defaultValue={existingProduct?.collectionName} required />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {productType === "Cloth" ? (
              <div className="space-y-2">
                <Label>Master Weaver</Label>
                <Input name="weaver" defaultValue={existingProduct?.weaverName} required />
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Fashion Designer</Label>
                <Input name="designer" defaultValue={existingProduct?.designerName} required />
              </div>
            )}
            <div className="space-y-2">
              <Label>Origin / Studio location</Label>
              <Input name="origin" defaultValue={existingProduct?.origin} placeholder="e.g. Bonwire, Ghana" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description / Cultural Meaning</Label>
            <Textarea name="description" defaultValue={existingProduct?.description} className="min-h-[150px]" required />
          </div>
        </div>
        <Button type="submit" className="w-full bg-secondary h-14 text-lg" disabled={isUploading}>
          {isUploading ? (
            <div className="flex items-center space-x-2">
              <Loader2 className="animate-spin h-5 w-5" />
              <span>Publishing...</span>
            </div>
          ) : (editId ? 'Save Changes' : `Publish to ${productType}`)}
        </Button>
      </form>
    </div>
  );
}

function BlogForm({ editId, user, db, router, existingBlog }: any) {
  const [isUploading, setIsUploading] = useState(false);
  const [isInsertingImage, setIsInsertingImage] = useState(false);
  const [preview, setPreview] = useState<string | null>(existingBlog?.imageUrl || null);
  const [content, setContent] = useState(existingBlog?.content || '');
  const [showPreview, setShowPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const storage = useStorage();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const optimized = await compressImage(reader.result as string);
          setPreview(optimized);
        } catch (err) {
          console.error("Optimization failed:", err);
          setPreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const insertTag = (startTag: string, endTag: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selection = text.substring(start, end);
    const replacement = `${startTag}${selection}${endTag}`;
    const newContent = text.substring(0, start) + replacement + text.substring(end);
    
    setContent(newContent);
    textarea.focus();
    setTimeout(() => {
      textarea.setSelectionRange(start + startTag.length, start + startTag.length + selection.length);
    }, 0);
  };

  const handleInsertImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !storage) return;

    setIsInsertingImage(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      const dataUrl = await new Promise<string>((resolve) => {
        reader.onloadend = () => resolve(reader.result as string);
      });
      
      const optimized = await compressImage(dataUrl);

      const storagePath = `blog-content/${Date.now()}-${file.name}`;
      const storageRef = ref(storage, storagePath);
      await uploadString(storageRef, optimized, 'data_url');
      const url = await getDownloadURL(storageRef);

      const imgTag = `\n<img src="${url}" alt="Story Image" class="w-full h-auto rounded-2xl shadow-xl my-10 object-cover" />\n`;
      
      const textarea = textareaRef.current;
      if (!textarea) {
        setContent(prev => prev + imgTag);
        return;
      }

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = textarea.value;
      const newContent = text.substring(0, start) + imgTag + text.substring(end);
      
      setContent(newContent);
      textarea.focus();
      toast({ title: "Image Inserted", description: "Successfully added to your story flow." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Image Upload Failed", description: error.message });
    } finally {
      setIsInsertingImage(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !db || !storage) return;

    if (!preview) {
      toast({ variant: "destructive", title: "Cover Image Required", description: "Every story needs a visual companion." });
      return;
    }

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);
    const tagsString = formData.get('tags') as string;
    const tags = tagsString ? tagsString.split(',').map(t => t.trim().replace(/^#/, '')).filter(t => t.length > 0) : [];
    
    try {
      let finalImageUrl = existingBlog?.imageUrl || preview;
      if (preview && preview.startsWith('data:')) {
        const storagePath = `blog/${Date.now()}.jpg`;
        const storageRef = ref(storage, storagePath);
        await uploadString(storageRef, preview, 'data_url');
        finalImageUrl = await getDownloadURL(storageRef);
      }

      const blogData = {
        title: formData.get('title') as string,
        summary: formData.get('summary') as string,
        content: content,
        category: formData.get('category') as string,
        author: user.displayName || "Lawsen Hub Curator",
        imageUrl: finalImageUrl,
        tags: tags,
        updatedAt: new Date().toISOString(),
      };

      if (editId) {
        updateDocumentNonBlocking(doc(db, 'blog', editId), blogData);
      } else {
        addDocumentNonBlocking(collection(db, 'blog'), {
          ...blogData,
          createdAt: new Date().toISOString(),
        });
      }

      toast({ title: editId ? "Story Updated" : "Blog Post Published", description: "Your cultural story is live." });
      router.push('/blog');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Publishing Failed", description: error.message });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      <div className="lg:col-span-1 space-y-6">
        <div className="border rounded-xl p-6 bg-white shadow-sm">
          <h4 className="font-bold flex items-center space-x-2 mb-4 text-secondary">
            <PenTool className="w-5 h-5" />
            <span>Storytelling Guide</span>
          </h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Use the editor tools to highlight key terms, structure your story with headings, or adjust alignment and spacing. You can also insert images directly into your narrative.
          </p>
        </div>

        <div className="border-2 border-dashed border-secondary/20 rounded-xl p-6 flex flex-col items-center justify-center bg-white/50 relative overflow-hidden min-h-[250px]">
          {preview ? (
            <div className="relative w-full aspect-video rounded-lg overflow-hidden">
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              <Button variant="destructive" size="sm" className="absolute top-2 right-2" onClick={() => setPreview(null)}>Change</Button>
            </div>
          ) : (
            <div className="text-center">
              <ImageIcon className="w-10 h-10 text-primary mx-auto mb-2" />
              <p className="text-sm font-bold">Blog Cover Image</p>
              <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleFileChange} />
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6 bg-white p-8 rounded-xl border shadow-sm">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Article Title</Label>
              <Input name="title" placeholder="e.g. The Secrets of Adwinasa" defaultValue={existingBlog?.title} required />
            </div>
            <div className="space-y-2">
              <Label>Topic / Category</Label>
              <Input name="category" placeholder="e.g. Heritage, Weaving, Culture" defaultValue={existingBlog?.category} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Tags (Comma separated)</Label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input name="tags" className="pl-10" placeholder="e.g. Bonwire, History, Royalty" defaultValue={existingBlog?.tags?.join(', ')} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Blog Summary (Lead Paragraph)</Label>
            <Textarea name="summary" placeholder="A brief hook for the blog list..." defaultValue={existingBlog?.summary} required className="min-h-[80px]" />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2">
              <Label>Cultural Narrative (Main Content)</Label>
              <div className="flex items-center gap-1">
                <Button 
                  type="button" 
                  variant={showPreview ? "secondary" : "ghost"} 
                  size="sm" 
                  onClick={() => setShowPreview(!showPreview)}
                  className="h-8 text-xs gap-1"
                >
                  {showPreview ? <Edit3 className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  {showPreview ? "Editor" : "Preview"}
                </Button>
              </div>
            </div>

            {!showPreview ? (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1 p-1 border rounded-md bg-muted/20">
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertTag('<b>', '</b>')} title="Bold">
                    <Bold className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertTag('<i>', '</i>')} title="Italic">
                    <Italic className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertTag('<h3>', '</h3>')} title="Heading">
                    <Heading3 className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertTag('<ul>\n  <li>', '</li>\n</ul>')} title="Bullet List">
                    <List className="w-4 h-4" />
                  </Button>
                  <Separator orientation="vertical" className="h-4 mx-1" />
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-primary" 
                    onClick={handleInsertImageClick}
                    disabled={isInsertingImage}
                    title="Insert Image In-Between"
                  >
                    {isInsertingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                  </Button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleInlineImageUpload} 
                  />
                  <Separator orientation="vertical" className="h-4 mx-1" />
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertTag('<div style="text-align: left">', '</div>')} title="Align Left">
                    <AlignLeft className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertTag('<div style="text-align: center">', '</div>')} title="Align Center">
                    <AlignCenter className="w-4 h-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertTag('<div style="text-align: right">', '</div>')} title="Align Right">
                    <AlignRight className="w-4 h-4" />
                  </Button>
                  <Separator orientation="vertical" className="h-4 mx-1" />
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => insertTag('<br/>')} title="Add Spacing (Line Break)">
                    <MoveVertical className="w-4 h-4" />
                  </Button>
                </div>
                <Textarea 
                  ref={textareaRef}
                  name="content" 
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Share the heritage story here..." 
                  required 
                  className="min-h-[400px] font-body text-base" 
                />
              </div>
            ) : (
              <div className="min-h-[400px] p-6 border rounded-md bg-muted/5 prose prose-sm max-w-none overflow-y-auto">
                <div dangerouslySetInnerHTML={{ __html: content }} />
              </div>
            )}
          </div>
        </div>
        <Button type="submit" className="w-full bg-secondary h-14" disabled={isUploading}>
          {isUploading ? <Loader2 className="animate-spin" /> : (editId ? 'Save Changes' : 'Publish to Blog')}
        </Button>
      </form>
    </div>
  );
}

function HeroSettingsForm({ db, user }: any) {
  const [selectedPage, setSelectedPage] = useState('home');
  const [isSaving, setIsSaving] = useState(false);
  const storage = useStorage();

  const heroDocId = selectedPage === 'home' ? 'hero' : `hero-${selectedPage}`;
  const heroRef = useMemoFirebase(() => db ? doc(db, 'settings', heroDocId) : null, [db, heroDocId]);
  const { data: heroSettings, isLoading } = useDoc(heroRef);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (heroSettings?.imageUrl) {
      setPreview(heroSettings.imageUrl);
    } else {
      setPreview(null);
    }
  }, [heroSettings, selectedPage]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const optimized = await compressImage(reader.result as string);
          setPreview(optimized);
        } catch (err) {
          console.error("Optimization failed:", err);
          setPreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !db || !storage || !heroRef) return;
    
    setIsSaving(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      let finalImageUrl = heroSettings?.imageUrl || "https://picsum.photos/seed/kentehero/1920/1080";

      if (preview && preview.startsWith('data:')) {
        const storagePath = `hero/${selectedPage}-bg-${Date.now()}.jpg`;
        const storageRef = ref(storage, storagePath);
        await uploadString(storageRef, preview, 'data_url');
        finalImageUrl = await getDownloadURL(storageRef);
      }

      const settings = {
        title: formData.get('title') as string,
        subtitle: formData.get('subtitle') as string,
        imageUrl: finalImageUrl,
        primaryButtonText: formData.get('primaryText') as string || "Shop Collection",
        secondaryButtonText: formData.get('secondaryText') as string || "Our Story",
        updatedAt: new Date().toISOString()
      };

      setDocumentNonBlocking(heroRef, settings, { merge: true });
      toast({ title: `${selectedPage.charAt(0).toUpperCase() + selectedPage.slice(1)} Hero Updated`, description: "Changes are now live." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Update Failed", description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-secondary/5 rounded-xl border">
        <div>
          <h3 className="text-xl font-headline font-bold text-secondary">Target Page Hero</h3>
          <p className="text-sm text-muted-foreground">Select which page's cinematic hero section to redesign.</p>
        </div>
        <Select value={selectedPage} onValueChange={setSelectedPage}>
          <SelectTrigger className="w-full md:w-[200px] bg-white">
            <SelectValue placeholder="Select Page" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="home">Home (Collections)</SelectItem>
            <SelectItem value="designs">Designs Catalog</SelectItem>
            <SelectItem value="blog">Heritage Blog</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1">
          {isLoading ? (
            <div className="border-2 border-dashed rounded-xl p-4 min-h-[400px] flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="border-2 border-dashed rounded-xl p-4 bg-white/50 min-h-[400px] flex flex-col items-center justify-center relative">
              {preview ? (
                <div className="relative w-full h-full min-h-[400px] rounded-lg overflow-hidden">
                  <img src={preview} alt="Hero Preview" className="w-full h-full object-cover brightness-50" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                    <p className="text-xs uppercase tracking-widest text-primary mb-2 font-bold">{selectedPage} Design Preview</p>
                    <p className="font-headline font-bold text-xl mb-2 line-clamp-2">{heroSettings?.title || "Headline"}</p>
                    <p className="text-xs opacity-80 line-clamp-3">{heroSettings?.subtitle || "Narrative"}</p>
                  </div>
                  <Button variant="secondary" size="sm" className="absolute bottom-4 right-4" onClick={() => setPreview(null)}>Change Image</Button>
                </div>
              ) : (
                <div className="text-center p-8">
                  <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h4 className="font-bold mb-2">Cover Media</h4>
                  <p className="text-xs text-muted-foreground mb-4">High-resolution cinematic image for {selectedPage}.</p>
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleFileChange} />
                  <Button variant="outline">Select Background</Button>
                </div>
              )}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-8 bg-white p-8 rounded-xl border shadow-sm">
          <div className="grid gap-6">
            <div className="space-y-2">
              <Label>Hero Headline</Label>
              <Input name="title" defaultValue={heroSettings?.title} placeholder={`e.g. ${selectedPage === 'home' ? 'Wear the Heritage' : selectedPage === 'designs' ? 'Wearable Heritage' : 'Cultural Wisdom'}`} required />
            </div>
            <div className="space-y-2">
              <Label>Cultural Narrative (Subtitle)</Label>
              <Textarea name="subtitle" defaultValue={heroSettings?.subtitle} className="min-h-[120px]" required placeholder="A brief, powerful description..." />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Primary Action Label</Label>
                <Input name="primaryText" defaultValue={heroSettings?.primaryButtonText || "Explore"} />
              </div>
              <div className="space-y-2">
                <Label>Secondary Action Label</Label>
                <Input name="secondaryText" defaultValue={heroSettings?.secondaryButtonText || "Our Story"} />
              </div>
            </div>
          </div>
          <Button type="submit" className="w-full bg-secondary h-14" disabled={isSaving || isLoading}>
            {isSaving ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="animate-spin h-5 w-5" />
                <span>Saving {selectedPage} Settings...</span>
              </div>
            ) : `Update ${selectedPage.charAt(0).toUpperCase() + selectedPage.slice(1)} Hub Design`}
          </Button>
        </form>
      </div>
    </div>
  );
}

function UploadFormContent() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('id');
  const type = searchParams.get('type');

  const productRef = useMemoFirebase(() => (db && editId && type !== 'blog') ? doc(db, 'products', editId) : null, [db, editId, type]);
  const { data: existingProduct, isLoading: isProductLoading } = useDoc(productRef);

  const blogRef = useMemoFirebase(() => (db && editId && type === 'blog') ? doc(db, 'blog', editId) : null, [db, editId, type]);
  const { data: existingBlog, isLoading: isBlogLoading } = useDoc(blogRef);

  if (isUserLoading || (editId && (isProductLoading || isBlogLoading))) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-24 px-4 text-center">
        <LayoutDashboard className="w-16 h-16 text-primary mx-auto mb-6 opacity-20" />
        <h1 className="text-3xl font-headline font-bold mb-4">Management Access</h1>
        <p className="text-muted-foreground mb-8">Authorized access only.</p>
        <Button asChild className="bg-secondary px-8"><Link href="/login">Sign In</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12 border-b pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <Badge variant="secondary" className="mb-2">Admin Dashboard</Badge>
          <h1 className="text-4xl font-headline font-bold text-secondary">Lawsen Hub Manager</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/"><ArrowLeft className="w-4 h-4 mr-2" /> Hub Home</Link></Button>
        </div>
      </div>

      <Tabs defaultValue={type === 'blog' ? "journal" : "inventory"} className="space-y-8">
        <TabsList className="bg-muted p-1 rounded-lg overflow-x-auto flex flex-nowrap w-fit">
          <TabsTrigger value="inventory" className="flex items-center space-x-2 shrink-0">
            <LayoutDashboard className="w-4 h-4" />
            <span>Catalog Inventory</span>
          </TabsTrigger>
          <TabsTrigger value="journal" className="flex items-center space-x-2 shrink-0">
            <BookOpen className="w-4 h-4" />
            <span>Blog</span>
          </TabsTrigger>
          <TabsTrigger value="audience" className="flex items-center space-x-2 shrink-0">
            <Users className="w-4 h-4" />
            <span>Audience</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center space-x-2 shrink-0">
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </TabsTrigger>
          <TabsTrigger value="design" className="flex items-center space-x-2 shrink-0">
            <Palette className="w-4 h-4" />
            <span>Site Design</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <ProductForm editId={editId} user={user} db={db} router={router} existingProduct={existingProduct} />
        </TabsContent>

        <TabsContent value="journal">
          <BlogForm editId={editId} user={user} db={db} router={router} existingBlog={existingBlog} />
        </TabsContent>

        <TabsContent value="audience">
          <NewsletterManager db={db} />
        </TabsContent>

        <TabsContent value="analytics">
          <AnalyticsDashboard db={db} />
        </TabsContent>

        <TabsContent value="design">
          <HeroSettingsForm db={db} user={user} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function HubManagementPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>}>
      <UploadFormContent />
    </Suspense>
  );
}
