 import { cn } from '@/lib/utils';
 
 interface ContentTabsProps {
   activeTab: 'calendar' | 'maps';
   onTabChange: (tab: 'calendar' | 'maps') => void;
 }
 
 export function ContentTabs({ activeTab, onTabChange }: ContentTabsProps) {
   return (
     <div className="bg-card border-b border-border px-4">
       <div className="flex gap-6">
         <button
           onClick={() => onTabChange('calendar')}
           className={cn(
             "py-3 text-sm font-medium border-b-2 transition-colors",
             activeTab === 'calendar'
               ? "border-primary text-primary"
               : "border-transparent text-muted-foreground hover:text-foreground"
           )}
         >
           Calendar View
         </button>
         <button
           onClick={() => onTabChange('maps')}
           className={cn(
             "py-3 text-sm font-medium border-b-2 transition-colors",
             activeTab === 'maps'
               ? "border-primary text-primary"
               : "border-transparent text-muted-foreground hover:text-foreground"
           )}
         >
           Maps & Routes
         </button>
       </div>
     </div>
   );
 }