
"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Eye, User, Pencil, Trash2, MessageCircle, Scissors } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { useUser, useFirestore, deleteDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { logWhatsAppClick } from '@/lib/analytics';

export type Product = {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  category: string;
  productType: "Cloth" | "Fashion Design";
  description: string;
  collectionName?: string;
  weaverName?: string;
  designerName?: string;
};

export function ProductCard({ product }: { product: Product }) {
  const { user } = useUser();
  const db = useFirestore();
  const [isDeleting, setIsDeleting] = useState(false);

  const isDesign = product.productType === "Fashion Design";

  const handleActionClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    logWhatsAppClick(db, { id: product.id, name: product.name, type: 'product' });

    const whatsappNumber = "+233541360617"; 
    const message = isDesign 
      ? encodeURIComponent(`Hello Lawsen Kente Hub, I would like to inquire about the design and tailoring details for: ${product.name}.`)
      : encodeURIComponent(`Hello Lawsen Kente Hub, I would like to inquire about the pricing and order details for this kente cloth: ${product.name}.`);
    
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Are you sure you want to remove "${product.name}" from the Hub?`)) {
      setIsDeleting(true);
      const productRef = doc(db, 'products', product.id);
      deleteDocumentNonBlocking(productRef);
      toast({
        title: "Item Removed",
        description: "The item has been removed from the catalog."
      });
    }
  };

  if (isDeleting) return null;

  return (
    <Card className="group overflow-hidden border-none shadow-lg bg-white transition-all duration-300 hover:shadow-2xl">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Actions */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center space-y-4">
           <div className="flex space-x-3">
             <Button asChild size="icon" className="bg-white text-secondary hover:bg-primary rounded-full transition-transform duration-300 translate-y-4 group-hover:translate-y-0">
               <Link href={`/products/${product.id}`}>
                <Eye className="w-5 h-5" />
               </Link>
             </Button>
             <Button size="icon" onClick={handleActionClick} className="bg-primary text-secondary hover:bg-white rounded-full transition-transform duration-300 translate-y-4 group-hover:translate-y-0 delay-75">
               <MessageCircle className="w-5 h-5" />
             </Button>
           </div>
           
           {/* Manager Controls */}
           {user && (
             <div className="flex space-x-3 transition-transform duration-300 translate-y-4 group-hover:translate-y-0 delay-100">
               <Button asChild size="icon" variant="outline" className="bg-white/90 border-none rounded-full hover:bg-blue-50 text-blue-600">
                 <Link href={`/upload?id=${product.id}`}>
                  <Pencil className="w-4 h-4" />
                 </Link>
               </Button>
               <Button size="icon" variant="outline" className="bg-white/90 border-none rounded-full hover:bg-destructive hover:text-white text-destructive" onClick={handleDelete}>
                 <Trash2 className="w-4 h-4" />
               </Button>
             </div>
           )}
        </div>

        <div className="absolute top-4 left-4 pointer-events-none flex flex-col gap-1.5">
           <span className="bg-primary text-secondary px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider shadow-sm w-fit">
             {product.collectionName || 'Royal Hub'}
           </span>
           <span className="bg-secondary text-secondary-foreground px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider shadow-sm w-fit">
             {product.productType === "Cloth" ? "Master Cloth" : "Fashion Design"}
           </span>
        </div>
      </div>

      <CardContent className="p-4 bg-white">
        <Link href={`/products/${product.id}`}>
          <h3 className="font-headline text-lg font-bold text-secondary line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center space-x-1 mt-1 text-xs text-muted-foreground">
          {isDesign ? <Scissors className="w-3 h-3" /> : <User className="w-3 h-3" />}
          <span className="italic">
            {isDesign ? `By ${product.designerName || 'Couturier'}` : `By ${product.weaverName || 'Master Weaver'}`}
          </span>
        </div>
      </CardContent>
      <CardFooter className="px-4 pb-4 pt-0 bg-white flex items-center justify-between">
        <span className="text-xs font-bold text-primary uppercase tracking-widest">Inquire for Pricing</span>
        <Button 
          variant="link" 
          className="p-0 h-auto text-primary font-bold hover:no-underline hover:text-secondary text-xs"
          onClick={handleActionClick}
        >
          {isDesign ? "Connect to Designer" : "Inquire for Details"}
        </Button>
      </CardFooter>
    </Card>
  );
}
