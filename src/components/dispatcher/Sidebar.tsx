import { useState } from 'react';
import { ChevronDown, ChevronRight, ChevronLeft, LayoutGrid, Users, ClipboardList, Calendar, Building2, Settings, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarChild {
  id: string;
  label: string;
  isActive?: boolean;
  onClick?: () => void;
}

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  children?: SidebarChild[];
  isExpanded?: boolean;
  badge?: number;
  badgeUrgent?: boolean;
  onClick?: () => void;
}

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  onDispatchCentreClick?: () => void;
  onDispatchConsoleClick?: () => void;
  dispatchCentreBadge?: number;
  dispatchCentreUrgent?: boolean;
  isDispatchCentreActive?: boolean;
}

export function Sidebar({ isCollapsed, onToggle, onDispatchCentreClick, onDispatchConsoleClick, dispatchCentreBadge, dispatchCentreUrgent, isDispatchCentreActive }: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(['task-scheduling']));

  const sidebarItems: SidebarItem[] = [
    {
      id: 'dispatch-centre',
      label: 'Dispatch Centre',
      icon: <AlertCircle className="h-5 w-5" />,
      badge: dispatchCentreBadge,
      badgeUrgent: dispatchCentreUrgent,
      onClick: onDispatchCentreClick,
    },
    {
      id: 'capacity',
      label: 'Capacity Management',
      icon: <LayoutGrid className="h-5 w-5" />,
    },
    {
      id: 'workforce',
      label: 'Workforce',
      icon: <Users className="h-5 w-5" />,
    },
    {
      id: 'work-orders',
      label: 'Work Orders',
      icon: <ClipboardList className="h-5 w-5" />,
    },
    {
      id: 'task-scheduling',
      label: 'Task Scheduling',
      icon: <Calendar className="h-5 w-5" />,
      isExpanded: true,
      children: [
        { id: 'dispatch-console', label: 'Dispatch Console', isActive: !isDispatchCentreActive, onClick: onDispatchConsoleClick },
        { id: 'list-view', label: 'List View' },
        { id: 'map-view', label: 'Map View' },
        { id: 'logs', label: 'Logs' },
      ],
    },
    {
      id: 'customers',
      label: 'My Customers',
      icon: <Building2 className="h-5 w-5" />,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="h-5 w-5" />,
    },
  ];

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleItemClick = (item: SidebarItem) => {
    if (item.onClick) {
      item.onClick();
    } else if (item.children) {
      toggleExpand(item.id);
    }
  };

  return (
    <aside className={cn(
      "bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300",
      isCollapsed ? "w-14" : "w-56"
    )}>
      <div className="flex items-center justify-end p-2 border-b border-sidebar-border">
        <button 
          onClick={onToggle}
          className="p-1 rounded hover:bg-sidebar-accent text-sidebar-foreground"
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", isCollapsed && "rotate-180")} />
        </button>
      </div>
      
      <nav className="flex-1 py-2 overflow-y-auto scrollbar-thin">
        {sidebarItems.map((item) => (
          <div key={item.id}>
            <button
              onClick={() => handleItemClick(item)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 text-sidebar-foreground hover:bg-sidebar-accent transition-colors",
              item.id === 'dispatch-centre' && isDispatchCentreActive && "bg-sidebar-primary/20 text-sidebar-primary",
              item.id === 'dispatch-centre' && !isDispatchCentreActive && "bg-sidebar-accent/50",
              expandedItems.has(item.id) && item.children && "text-sidebar-primary"
            )}
            >
              <span className={cn(
                "flex-shrink-0 relative",
                item.id === 'dispatch-centre' && item.badgeUrgent && "text-destructive"
              )}>
                {item.icon}
                {/* Badge for collapsed state */}
                {isCollapsed && item.badge !== undefined && item.badge > 0 && (
                  <span className={cn(
                    "absolute -top-1 -right-1 min-w-[14px] h-[14px] flex items-center justify-center rounded-full text-[9px] font-bold",
                    item.badgeUrgent 
                      ? "bg-destructive text-destructive-foreground animate-pulse" 
                      : "bg-primary text-primary-foreground"
                  )}>
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </span>
              {!isCollapsed && (
                <>
                  <span className="flex-1 text-left text-sm font-medium truncate">{item.label}</span>
                  {/* Badge for expanded state */}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={cn(
                      "px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                      item.badgeUrgent 
                        ? "bg-destructive text-destructive-foreground animate-pulse" 
                        : "bg-primary text-primary-foreground"
                    )}>
                      {item.badge}
                    </span>
                  )}
                  {item.children && (
                    <span className="flex-shrink-0">
                      {expandedItems.has(item.id) ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </span>
                  )}
                </>
              )}
            </button>
            
            {item.children && expandedItems.has(item.id) && !isCollapsed && (
              <div className="ml-8 border-l border-sidebar-border">
                {item.children.map((child) => (
                  <button
                    key={child.id}
                    onClick={() => child.onClick?.()}
                    className={cn(
                      "w-full text-left px-4 py-2 text-sm transition-colors",
                      child.isActive
                        ? "text-sidebar-primary font-medium bg-sidebar-accent"
                        : "text-sidebar-foreground hover:bg-sidebar-accent"
                    )}
                  >
                    {child.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
}
