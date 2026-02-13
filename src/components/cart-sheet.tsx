
"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2, ShoppingBag, MessageCircle } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/cart-context';
import { ScrollArea } from '@/components/ui/scroll-area';

export function CartSheet({ children }: { children: React.ReactNode }) {
  const { items, removeFromCart, updateQuantity, totalPrice } = useCart();

  const handleCheckoutViaWhatsApp = () => {
    const whatsappNumber = "+233541360617";
    const itemsList = items.map(i => `- ${i.quantity}x ${i.name} ($${i.price * i.quantity})`).join('\n');
    const message = encodeURIComponent(`Hello Lawsen Kente Hub, I would like to order the following:\n\n${itemsList}\n\nTotal: $${totalPrice.toFixed(2)}\n\nPlease coordinate payment and delivery.`);
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md flex flex-col bg-background">
        <SheetHeader className="border-b pb-4">
          <SheetTitle className="font-headline text-2xl flex items-center space-x-2">
            <ShoppingBag className="w-6 h-6 text-primary" />
            <span>Your Bag</span>
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-hidden py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                <ShoppingBag className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold">Your bag is empty</h3>
              <p className="text-sm text-muted-foreground">Looks like you haven't added any authentic Kente to your collection yet.</p>
              <Button asChild className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                <Link href="/#products">Start Shopping</Link>
              </Button>
            </div>
          ) : (
            <ScrollArea className="h-full pr-4">
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex space-x-4 border-b pb-4">
                    <div className="relative w-20 h-24 rounded-md overflow-hidden bg-muted">
                      <Image 
                        src={item.image} 
                        alt={item.name} 
                        fill 
                        className="object-cover" 
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-sm line-clamp-1">{item.name}</h4>
                        <p className="text-primary font-bold text-sm">${item.price}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border rounded-md">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.id, -1)}
                          >
                            <Minus className="w-3 h-3" />
                          </Button>
                          <span className="text-sm w-8 text-center">{item.quantity}</span>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8"
                            onClick={() => updateQuantity(item.id, 1)}
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-destructive"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        {items.length > 0 && (
          <SheetFooter className="border-t pt-6">
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-secondary">${totalPrice.toFixed(2)}</span>
              </div>
              <Button onClick={handleCheckoutViaWhatsApp} className="w-full bg-green-600 hover:bg-green-700 h-12 text-lg text-white font-bold">
                <MessageCircle className="w-5 h-5 mr-2" />
                Click to Order
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
