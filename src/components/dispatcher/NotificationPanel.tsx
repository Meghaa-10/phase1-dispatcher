 import { useState, useMemo, useEffect } from 'react';
 import { X, Search, Filter, Check, Bell } from 'lucide-react';
 import { Input } from '@/components/ui/input';
 import { Button } from '@/components/ui/button';
 import { Notification, NotificationCategory } from '@/types/fsm';
 import { groupByCategory } from '@/data/mockData';
 import { NotificationCategorySection } from './NotificationCategorySection';
 import { cn } from '@/lib/utils';
 
 interface NotificationPanelProps {
   isOpen: boolean;
   onClose: () => void;
   notifications: Notification[];
   onMarkAsRead: (id: string) => void;
   onMarkAllAsRead: () => void;
 }
 
 type CategoryFilter = NotificationCategory | 'All';
 
 export function NotificationPanel({
   isOpen,
   onClose,
   notifications,
   onMarkAsRead,
   onMarkAllAsRead,
 }: NotificationPanelProps) {
   const [searchQuery, setSearchQuery] = useState('');
   const [activeFilter, setActiveFilter] = useState<CategoryFilter>('All');
   
   const filteredNotifications = useMemo(() => {
     let filtered = notifications;
     
     // Apply search filter
     if (searchQuery) {
       const query = searchQuery.toLowerCase();
       filtered = filtered.filter(
         n => n.message.toLowerCase().includes(query) || 
             n.notificationType.toLowerCase().includes(query) ||
             n.ticketId?.toLowerCase().includes(query) ||
             n.taskId?.toLowerCase().includes(query) ||
             n.engineerName?.toLowerCase().includes(query)
       );
     }
     
     // Apply category filter
     if (activeFilter !== 'All') {
       filtered = filtered.filter(n => n.category === activeFilter);
     }
     
     return filtered;
   }, [notifications, searchQuery, activeFilter]);
   
   const groupedNotifications = useMemo(() => {
     return groupByCategory(filteredNotifications);
   }, [filteredNotifications]);
   
   const unreadCount = notifications.filter(n => !n.isRead).length;
   
   const categoryFilters: { label: CategoryFilter; count: number; color: string }[] = [
     { label: 'All', count: notifications.length, color: 'bg-muted-foreground' },
     { label: 'ERS', count: notifications.filter(n => n.category === 'ERS').length, color: 'bg-category-ers' },
     { label: 'Assist', count: notifications.filter(n => n.category === 'Assist').length, color: 'bg-category-assist' },
     { label: 'Spares', count: notifications.filter(n => n.category === 'Spares').length, color: 'bg-category-spares' },
   ];
 
   if (!isOpen) return null;
 
   return (
     <div className="fixed inset-y-0 right-0 w-96 bg-card shadow-2xl border-l border-border z-50 flex flex-col animate-slide-in-right">
       {/* Header */}
       <div className="flex items-center justify-between p-4 border-b border-border">
         <h2 className="text-lg font-semibold text-foreground">Notifications</h2>
         <Button variant="ghost" size="icon" onClick={onClose}>
           <X className="h-5 w-5" />
         </Button>
       </div>
       
       {/* Search */}
       <div className="p-4 border-b border-border space-y-3">
         <div className="relative">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
           <Input 
             placeholder="Search notifications..."
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             className="pl-10 bg-background"
           />
         </div>
         
         {/* Category filters */}
         <div className="flex flex-wrap gap-2">
           {categoryFilters.map((filter) => (
             <button
               key={filter.label}
               onClick={() => setActiveFilter(filter.label)}
               className={cn(
                 "px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5",
                 activeFilter === filter.label
                   ? "bg-primary text-primary-foreground"
                   : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
               )}
             >
               <span className={cn("w-2 h-2 rounded-full", filter.color)} />
               {filter.label}
               <span className="text-xs opacity-75">({filter.count})</span>
             </button>
           ))}
         </div>
       </div>
       
       {/* Mark all as read */}
       {unreadCount > 0 && (
         <div className="px-4 py-2 border-b border-border">
           <Button 
             variant="ghost" 
             size="sm" 
             className="text-primary text-xs"
             onClick={onMarkAllAsRead}
           >
             <Check className="h-3.5 w-3.5 mr-1" />
             Mark all as read ({unreadCount})
           </Button>
         </div>
       )}
       
       {/* Notification list */}
       <div className="flex-1 overflow-y-auto scrollbar-thin">
         {filteredNotifications.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
             <Bell className="h-12 w-12 mb-3 opacity-30" />
             <p className="text-sm">No notifications</p>
           </div>
         ) : activeFilter === 'All' ? (
           // Show all categories grouped
           <>
             {(['ERS', 'Assist', 'Spares'] as NotificationCategory[]).map((category) => (
               groupedNotifications[category].length > 0 && (
                 <NotificationCategorySection
                   key={category}
                   category={category}
                   notifications={groupedNotifications[category]}
                   onMarkAsRead={onMarkAsRead}
                 />
               )
             ))}
           </>
         ) : (
           // Show single category
           <NotificationCategorySection
             category={activeFilter}
             notifications={groupedNotifications[activeFilter]}
             onMarkAsRead={onMarkAsRead}
             showHeader={false}
           />
         )}
       </div>
     </div>
   );
 }