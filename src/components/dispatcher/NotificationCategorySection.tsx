 import { useState } from 'react';
 import { ChevronDown, ChevronRight } from 'lucide-react';
 import { Notification, NotificationCategory } from '@/types/fsm';
 import { NotificationItem } from './NotificationItem';
 import { cn } from '@/lib/utils';
 
 interface NotificationCategorySectionProps {
   category: NotificationCategory;
   notifications: Notification[];
   onMarkAsRead: (id: string) => void;
   showHeader?: boolean;
 }
 
 const categoryConfig: Record<NotificationCategory, { label: string; color: string; bgColor: string }> = {
   ERS: { 
     label: 'ERS', 
     color: 'text-category-ers',
     bgColor: 'bg-category-ers/10',
   },
   Assist: { 
     label: 'Assist', 
     color: 'text-category-assist',
     bgColor: 'bg-category-assist/10',
   },
   Spares: { 
     label: 'Spares', 
     color: 'text-category-spares',
     bgColor: 'bg-category-spares/10',
   },
 };
 
 export function NotificationCategorySection({
   category,
   notifications,
   onMarkAsRead,
   showHeader = true,
 }: NotificationCategorySectionProps) {
   const [isExpanded, setIsExpanded] = useState(true);
   const config = categoryConfig[category];
   const unreadCount = notifications.filter(n => !n.isRead).length;
   
   // Group by priority for display
    const immediatePriority = notifications.filter(n => n.priority === 'CSO/MSO');
    const highPriority = notifications.filter(n => n.priority === 'P1');
    const mediumPriority = notifications.filter(n => n.priority === 'P2' || n.priority === 'P3');
    const lowPriority = notifications.filter(n => n.priority === 'P4' || n.priority === 'P5');
 
   return (
     <div className="border-b border-border">
       {showHeader && (
         <button
           onClick={() => setIsExpanded(!isExpanded)}
           className={cn(
             "w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors",
             config.bgColor
           )}
         >
           <div className="flex items-center gap-2">
             {isExpanded ? (
               <ChevronDown className={cn("h-4 w-4", config.color)} />
             ) : (
               <ChevronRight className={cn("h-4 w-4", config.color)} />
             )}
             <span className={cn("font-semibold", config.color)}>{config.label}</span>
             <span className="text-xs text-muted-foreground">
               ({notifications.length})
             </span>
             {unreadCount > 0 && (
               <span className={cn(
                 "ml-1 px-2 py-0.5 rounded-full text-xs font-medium",
                 category === 'ERS' ? 'bg-category-ers text-card' :
                 category === 'Assist' ? 'bg-category-assist text-card' :
                 'bg-category-spares text-card'
               )}>
                 {unreadCount} new
               </span>
             )}
           </div>
         </button>
       )}
       
       {(isExpanded || !showHeader) && (
         <div className="divide-y divide-border/50">
           {/* CSO/MSO - Immediate */}
           {immediatePriority.length > 0 && (
             <div>
               <div className="px-4 py-1.5 bg-priority-cso/10">
                 <span className="text-xs font-bold text-priority-cso">CSO/MSO — Immediate</span>
               </div>
               {immediatePriority.map((notification) => (
                 <NotificationItem
                   key={notification.id}
                   notification={notification}
                   onMarkAsRead={onMarkAsRead}
                 />
               ))}
             </div>
           )}

           {/* High Priority */}
           {highPriority.length > 0 && (
             <div>
               <div className="px-4 py-1.5 bg-destructive/5">
                 <span className="text-xs font-medium text-destructive">High Priority</span>
               </div>
               {highPriority.map((notification) => (
                 <NotificationItem
                   key={notification.id}
                   notification={notification}
                   onMarkAsRead={onMarkAsRead}
                 />
               ))}
             </div>
           )}
           
           {/* Medium Priority */}
           {mediumPriority.length > 0 && (
             <div>
               <div className="px-4 py-1.5 bg-category-spares/5">
                 <span className="text-xs font-medium text-category-spares">Medium Priority</span>
               </div>
               {mediumPriority.map((notification) => (
                 <NotificationItem
                   key={notification.id}
                   notification={notification}
                   onMarkAsRead={onMarkAsRead}
                 />
               ))}
             </div>
           )}
           
           {/* Low Priority */}
           {lowPriority.length > 0 && (
             <div>
               <div className="px-4 py-1.5 bg-muted/50">
                 <span className="text-xs font-medium text-muted-foreground">Low Priority</span>
               </div>
               {lowPriority.map((notification) => (
                 <NotificationItem
                   key={notification.id}
                   notification={notification}
                   onMarkAsRead={onMarkAsRead}
                 />
               ))}
             </div>
           )}
         </div>
       )}
     </div>
   );
 }