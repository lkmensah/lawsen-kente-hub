
export function AdsensePlaceholder({ className = "" }: { className?: string }) {
  return (
    <div className={`bg-muted/50 border-2 border-dashed border-muted-foreground/20 rounded-lg flex flex-col items-center justify-center p-4 min-h-[120px] ${className}`}>
      <span className="text-[10px] font-bold text-muted-foreground/40 uppercase tracking-widest mb-2">Advertisement</span>
      <div className="text-muted-foreground/40 text-sm font-medium">
        Google AdSense Placeholder
      </div>
      <div className="text-[10px] text-muted-foreground/30 mt-1 italic">
        Relevant cultural products and services
      </div>
    </div>
  );
}
