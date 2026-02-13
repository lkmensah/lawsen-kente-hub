
"use client";

import { ShoppingCart } from 'lucide-react';

export function AmazonAffiliatePlaceholder({ className = "" }: { className?: string }) {
  return (
    <div className={`bg-[#FF9900]/5 border border-[#FF9900]/20 rounded-2xl p-6 flex flex-col items-center text-center ${className}`}>
      <span className="text-[10px] font-bold text-[#FF9900] uppercase tracking-widest mb-4">Curated for you</span>
      
      <div className="flex items-center gap-4 mb-6 w-full bg-white p-3 rounded-xl shadow-sm border border-[#FF9900]/10">
        <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center overflow-hidden shrink-0">
           <img 
            src="https://picsum.photos/seed/amazon-kente/100/100" 
            alt="Amazon Product" 
            className="object-cover w-full h-full" 
           />
        </div>
        <div className="text-left overflow-hidden">
           <p className="text-sm font-bold text-secondary truncate">Premium African Textile</p>
           <p className="text-xs text-muted-foreground font-medium">Top Rated on Amazon</p>
           <p className="text-sm font-bold text-[#B12704] mt-1">$34.99</p>
        </div>
      </div>
      
      <button 
        onClick={() => window.open('https://amazon.com', '_blank')}
        className="w-full bg-[#FF9900] hover:bg-[#FFD814] text-black font-bold py-3 px-4 rounded-full text-sm transition-all shadow-md flex items-center justify-center gap-2 group"
      >
        <ShoppingCart className="w-4 h-4 transition-transform group-hover:scale-110" />
        View on Amazon
      </button>
      
      <p className="text-[9px] text-muted-foreground mt-3 italic leading-tight">
        As an Amazon Associate, Lawsen Kente Hub earns from qualifying purchases.
      </p>
    </div>
  );
}
