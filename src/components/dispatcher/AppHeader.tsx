 import { Bell, MessageSquare, Grid3X3, User } from 'lucide-react';
 import { Button } from '@/components/ui/button';
 
 interface AppHeaderProps {
   notificationCount: number;
   onNotificationClick: () => void;
 }
 
 export function AppHeader({ notificationCount, onNotificationClick }: AppHeaderProps) {
   return (
     <header className="h-14 bg-header flex items-center justify-between px-4 border-b border-border">
       <div className="flex items-center gap-2">
         <div className="flex items-center gap-1">
           <div className="grid grid-cols-2 gap-0.5">
             <div className="w-2 h-2 bg-header-foreground rounded-full opacity-70" />
             <div className="w-2 h-2 bg-header-foreground rounded-full opacity-70" />
             <div className="w-2 h-2 bg-header-foreground rounded-full opacity-70" />
             <div className="w-2 h-2 bg-header-foreground rounded-full opacity-70" />
           </div>
           <span className="text-header-foreground font-semibold text-lg ml-2">zinier</span>
         </div>
       </div>
       
       <div className="text-header-foreground text-sm font-medium">
         Task Scheduling / <span className="font-semibold">Calendar View</span>
       </div>
       
       <div className="flex items-center gap-1">
         <Button
           variant="ghost"
           size="icon"
           className="text-header-foreground hover:bg-header-foreground/10 relative"
           onClick={onNotificationClick}
         >
           <Bell className="h-5 w-5" />
           {notificationCount > 0 && (
             <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium animate-pulse-badge">
               {notificationCount > 99 ? '99+' : notificationCount}
             </span>
           )}
         </Button>
         <Button variant="ghost" size="icon" className="text-header-foreground hover:bg-header-foreground/10 relative">
           <MessageSquare className="h-5 w-5" />
           <span className="absolute -top-1 -right-1 bg-category-spares text-destructive-foreground text-xs rounded-full h-4 w-4 flex items-center justify-center font-medium">
             2
           </span>
         </Button>
         <Button variant="ghost" size="icon" className="text-header-foreground hover:bg-header-foreground/10">
           <Grid3X3 className="h-5 w-5" />
         </Button>
         <Button variant="ghost" size="icon" className="text-header-foreground hover:bg-header-foreground/10">
           <User className="h-5 w-5" />
         </Button>
       </div>
     </header>
   );
 }