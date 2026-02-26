 import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, RefreshCw, SlidersHorizontal, Filter } from 'lucide-react';
 import { Button } from '@/components/ui/button';
 import { ZoomIn, ZoomOut } from 'lucide-react';
 
 export function CalendarControls() {
   const currentDate = new Date();
   const formattedDate = currentDate.toLocaleDateString('en-US', {
     weekday: 'long',
     day: '2-digit',
     month: 'long',
     year: 'numeric',
   });
 
   return (
     <div className="bg-card border-b border-border px-4 py-2 flex items-center justify-between">
       <div className="flex items-center gap-2">
         <div className="flex items-center border border-border rounded overflow-hidden">
           <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none">
             <ZoomOut className="h-4 w-4" />
           </Button>
           <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none border-l border-border">
             <ZoomIn className="h-4 w-4" />
           </Button>
         </div>
         
         <Button variant="outline" size="sm" className="h-8">
           Today
         </Button>
         
         <div className="flex items-center border border-border rounded overflow-hidden">
           <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none">
             <ChevronLeft className="h-4 w-4" />
           </Button>
           <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none border-l border-border">
             <ChevronRight className="h-4 w-4" />
           </Button>
         </div>
         
         <Button variant="ghost" size="icon" className="h-8 w-8">
           <CalendarIcon className="h-4 w-4" />
         </Button>
         
         <span className="text-sm text-muted-foreground flex items-center gap-2">
           Last Updated: Less than a min ago
           <RefreshCw className="h-3.5 w-3.5 text-primary cursor-pointer hover:rotate-180 transition-transform duration-500" />
         </span>
       </div>
       
       <div className="flex items-center gap-2">
         <Button variant="ghost" size="icon" className="h-8 w-8">
           <Filter className="h-4 w-4" />
         </Button>
         <Button variant="ghost" size="icon" className="h-8 w-8">
           <SlidersHorizontal className="h-4 w-4" />
         </Button>
       </div>
     </div>
   );
 }