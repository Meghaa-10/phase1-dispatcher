 import { useMemo } from 'react';
 
 interface TimelineGridProps {
   engineerCount: number;
 }
 
 export function TimelineGrid({ engineerCount }: TimelineGridProps) {
   const currentHour = 9;
   const currentMinutes = 39;
   
   const hours = useMemo(() => {
     return Array.from({ length: 8 }, (_, i) => 9 + i);
   }, []);
   
   const currentTimePosition = useMemo(() => {
     const hourIndex = currentHour - 9;
     const minuteFraction = currentMinutes / 60;
     return ((hourIndex + minuteFraction) / hours.length) * 100;
   }, [currentHour, currentMinutes, hours.length]);
   
   const formattedDate = 'Thursday, 05 February 2026';
 
   return (
     <div className="flex-1 overflow-x-auto bg-card">
       <div className="min-w-[600px]">
         {/* Date header */}
         <div className="border-b border-border px-2 py-1">
           <span className="text-sm font-semibold text-foreground">{formattedDate}</span>
         </div>
         
         {/* Time slots header */}
         <div className="flex border-b border-border relative">
           {hours.map((hour, idx) => (
             <div 
               key={hour}
               className="flex-1 text-center py-2 text-sm font-medium border-r border-border last:border-r-0"
             >
               {hour === currentHour ? (
                 <span className="inline-block px-2 py-0.5 rounded bg-timeline-current text-card text-xs font-bold">
                   {`${String(hour).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}`}
                 </span>
               ) : (
                 <span className="text-muted-foreground">{`${String(hour).padStart(2, '0')}:00`}</span>
               )}
             </div>
           ))}
         </div>
         
         {/* Grid rows for engineers */}
         <div className="relative">
           {/* Current time indicator line */}
           <div 
             className="absolute top-0 bottom-0 w-0.5 bg-timeline-current z-10 pointer-events-none"
             style={{ left: `${currentTimePosition}%` }}
           >
             <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-timeline-current rounded-full" />
           </div>
           
           {/* Dashed line */}
           <div 
             className="absolute top-0 bottom-0 border-l-2 border-dashed border-timeline-current/50 z-10 pointer-events-none"
             style={{ left: `${currentTimePosition}%` }}
           />
           
           {Array.from({ length: engineerCount }, (_, i) => (
             <div 
               key={i}
               className="flex border-b border-border/50 h-10 hover:bg-muted/30"
             >
               {hours.map((hour) => (
                 <div 
                   key={hour}
                   className="flex-1 border-r border-border/50 last:border-r-0"
                 />
               ))}
             </div>
           ))}
         </div>
       </div>
     </div>
   );
 }