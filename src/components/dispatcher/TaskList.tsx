 import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
 import { Input } from '@/components/ui/input';
 import { Button } from '@/components/ui/button';
 import { Task } from '@/types/fsm';
 import { cn } from '@/lib/utils';
 
 interface TaskListProps {
   tasks: Task[];
 }
 
 export function TaskList({ tasks }: TaskListProps) {
   const statusColors: Record<Task['status'], string> = {
     'Open': 'bg-status-open',
     'In Progress': 'bg-status-in-progress',
     'Pending': 'bg-status-pending',
     'Completed': 'bg-status-completed',
   };
 
   return (
     <div className="w-72 flex-shrink-0 border-l border-border bg-card flex flex-col">
       {/* Header */}
       <div className="p-2 border-b border-border">
         <div className="flex items-center justify-between mb-2">
           <h3 className="text-sm font-semibold text-foreground">All Tasks</h3>
           <div className="flex gap-4 text-xs">
             <span className="font-medium text-foreground">Status</span>
             <span className="font-medium text-foreground">A</span>
           </div>
         </div>
         <div className="relative">
           <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
           <Input 
             placeholder="Search.." 
             className="pl-8 h-8 text-sm bg-background"
           />
         </div>
       </div>
       
       {/* Task items */}
       <div className="flex-1 overflow-y-auto scrollbar-thin">
         {tasks.slice(0, 10).map((task) => (
           <div 
             key={task.id}
             className="flex items-center px-3 py-2 border-b border-border/50 hover:bg-muted/50 cursor-pointer"
           >
             <div className="flex-1">
               <div className="text-sm font-medium text-foreground">{task.taskNumber}</div>
               <div className="text-xs text-primary">{task.title}</div>
             </div>
             <div className="flex items-center gap-3">
               <div className="flex items-center gap-1.5">
                 <div className={cn('w-2 h-2 rounded-full', statusColors[task.status])} />
                 <span className="text-xs text-muted-foreground">{task.status}</span>
               </div>
               <span className="text-xs font-medium text-primary">{task.assignee}</span>
             </div>
           </div>
         ))}
       </div>
       
       {/* Pagination */}
       <div className="p-2 border-t border-border flex items-center justify-center gap-1">
         <Button variant="ghost" size="icon" className="h-7 w-7">
           <ChevronLeft className="h-4 w-4" />
         </Button>
         <Button variant="ghost" size="sm" className="h-7 w-7 bg-primary text-primary-foreground hover:bg-primary/90">
           1
         </Button>
         <Button variant="ghost" size="sm" className="h-7 w-7">
           2
         </Button>
         <span className="px-2 text-muted-foreground">...</span>
         <Button variant="ghost" size="sm" className="h-7 w-7">
           41
         </Button>
         <Button variant="ghost" size="icon" className="h-7 w-7">
           <ChevronRight className="h-4 w-4" />
         </Button>
       </div>
     </div>
   );
 }