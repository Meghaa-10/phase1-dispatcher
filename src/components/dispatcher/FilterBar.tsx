 import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
 
 export function FilterBar() {
   return (
     <div className="bg-card border-b border-border px-4 py-3">
       <div className="grid grid-cols-4 gap-4">
         <div className="space-y-1">
           <label className="text-xs font-medium text-muted-foreground">Area</label>
           <Select defaultValue="all">
             <SelectTrigger className="bg-background">
               <SelectValue placeholder="All" />
             </SelectTrigger>
             <SelectContent>
               <SelectItem value="all">All</SelectItem>
               <SelectItem value="north">North</SelectItem>
               <SelectItem value="south">South</SelectItem>
               <SelectItem value="east">East</SelectItem>
               <SelectItem value="west">West</SelectItem>
             </SelectContent>
           </Select>
         </div>
         
         <div className="space-y-1">
           <label className="text-xs font-medium text-muted-foreground">Task Type</label>
           <Select defaultValue="all">
             <SelectTrigger className="bg-background">
               <SelectValue placeholder="All task types" />
             </SelectTrigger>
             <SelectContent>
               <SelectItem value="all">All task types</SelectItem>
               <SelectItem value="installation">Installation</SelectItem>
               <SelectItem value="maintenance">Maintenance</SelectItem>
               <SelectItem value="repair">Repair</SelectItem>
               <SelectItem value="inspection">Inspection</SelectItem>
             </SelectContent>
           </Select>
         </div>
         
         <div className="space-y-1">
           <label className="text-xs font-medium text-muted-foreground">Shift</label>
           <Select defaultValue="all">
             <SelectTrigger className="bg-background">
               <SelectValue placeholder="All" />
             </SelectTrigger>
             <SelectContent>
               <SelectItem value="all">All</SelectItem>
               <SelectItem value="morning">Morning</SelectItem>
               <SelectItem value="afternoon">Afternoon</SelectItem>
               <SelectItem value="night">Night</SelectItem>
             </SelectContent>
           </Select>
         </div>
         
         <div className="space-y-1">
           <label className="text-xs font-medium text-muted-foreground">Field Engineers</label>
           <Select defaultValue="all">
             <SelectTrigger className="bg-background">
               <SelectValue placeholder="All" />
             </SelectTrigger>
             <SelectContent>
               <SelectItem value="all">All</SelectItem>
               <SelectItem value="available">Available</SelectItem>
               <SelectItem value="busy">Busy</SelectItem>
             </SelectContent>
           </Select>
         </div>
       </div>
     </div>
   );
 }