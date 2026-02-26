 import { Search } from 'lucide-react';
 import { Input } from '@/components/ui/input';
 import { FieldEngineer } from '@/types/fsm';
 import { cn } from '@/lib/utils';
 
 interface FieldEngineersListProps {
   engineers: FieldEngineer[];
 }
 
 export function FieldEngineersList({ engineers }: FieldEngineersListProps) {
   return (
     <div className="w-48 flex-shrink-0 border-r border-border bg-card">
       <div className="p-2 border-b border-border">
         <h3 className="text-sm font-semibold text-foreground mb-2">Field Engineers</h3>
         <div className="relative">
           <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
           <Input 
             placeholder="Search.." 
             className="pl-8 h-8 text-sm bg-background"
           />
         </div>
       </div>
       
       <div className="overflow-y-auto max-h-[calc(100vh-320px)] scrollbar-thin">
         {engineers.map((engineer) => (
           <div 
             key={engineer.id}
             className="flex items-center gap-2 px-3 py-2 hover:bg-muted/50 cursor-pointer border-b border-border/50"
           >
             <div 
               className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-card shrink-0"
               style={{ backgroundColor: engineer.color }}
             >
               {engineer.name.charAt(0)}
             </div>
             <span className="text-sm font-medium text-foreground truncate">{engineer.name}</span>
           </div>
         ))}
       </div>
     </div>
   );
 }