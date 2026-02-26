import { useState, useMemo, useCallback } from 'react';
import { format, differenceInMinutes } from 'date-fns';
import { Search, AlertTriangle, Clock, FileText, User, CheckCircle2, Zap, Package, Wrench, Truck, PlayCircle, PauseCircle, Inbox, Map, Brain } from 'lucide-react';
import { Notification, NotificationCategory, NotificationPriority } from '@/types/fsm';
import { groupByCategory, sortByPriority } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MapView } from './MapView';
import { AiRecommendationModal } from './AiRecommendationModal';
import { DataPreviewPanel } from './DataPreviewPanel';

interface DispatchCentreProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
}

type DispatchTab = 'tasks' | 'map' | 'data';

const categoryConfig: Record<NotificationCategory, { icon: React.ReactNode; color: string; bgColor: string; label: string }> = {
  ERS: { icon: <Zap className="h-4 w-4" />, color: 'text-category-ers', bgColor: 'bg-category-ers/10', label: 'Emergency Restoration' },
  Assist: { icon: <Wrench className="h-4 w-4" />, color: 'text-category-assist', bgColor: 'bg-category-assist/10', label: 'Assist Requests' },
  Spares: { icon: <Package className="h-4 w-4" />, color: 'text-category-spares', bgColor: 'bg-category-spares/10', label: 'Spare Parts' },
};

const priorityConfig: Record<NotificationPriority, { color: string; bgColor: string }> = {
  'CSO/MSO': { color: 'text-priority-cso', bgColor: 'bg-priority-cso' },
  'P1': { color: 'text-priority-p1', bgColor: 'bg-priority-p1' },
  'P2': { color: 'text-priority-p2', bgColor: 'bg-priority-p2' },
  'P3': { color: 'text-priority-p3', bgColor: 'bg-priority-p3' },
  'P4': { color: 'text-priority-p4', bgColor: 'bg-priority-p4' },
  'P5': { color: 'text-priority-p5', bgColor: 'bg-priority-p5' },
};

function getSlaUrgency(slaDeadline: Date): { label: string; urgency: 'critical' | 'warning' | 'normal'; minutesLeft: number } {
  const minutesRemaining = differenceInMinutes(new Date(slaDeadline), new Date());
  
  if (minutesRemaining <= 0) {
    return { label: 'BREACHED', urgency: 'critical', minutesLeft: minutesRemaining };
  } else if (minutesRemaining <= 60) {
    return { label: `${minutesRemaining}m left`, urgency: 'critical', minutesLeft: minutesRemaining };
  } else if (minutesRemaining <= 120) {
    return { label: `${Math.round(minutesRemaining / 60)}h ${minutesRemaining % 60}m left`, urgency: 'warning', minutesLeft: minutesRemaining };
  } else if (minutesRemaining < 1440) {
    const hours = Math.floor(minutesRemaining / 60);
    return { label: `${hours}h left`, urgency: 'normal', minutesLeft: minutesRemaining };
  } else {
    const days = Math.floor(minutesRemaining / 1440);
    const hours = Math.floor((minutesRemaining % 1440) / 60);
    return { label: `${days}d ${hours}h left`, urgency: 'normal', minutesLeft: minutesRemaining };
  }
}

interface StatusSummaryProps {
  notifications: Notification[];
}

function StatusSummary({ notifications }: StatusSummaryProps) {
  const stats = useMemo(() => {
    const total = notifications.length;
    const inProgress = notifications.filter(n => n.isRead && !n.isNew).length;
    const yetToAccept = notifications.filter(n => !n.isRead && n.isNew).length;
    const accepted = notifications.filter(n => n.isRead).length;
    const waitingForSpares = notifications.filter(n => n.category === 'Spares' && !n.isRead).length;
    const critical = notifications.filter(n => {
      const slaInfo = getSlaUrgency(n.slaDeadline);
      return slaInfo.urgency === 'critical';
    }).length;
    
    return { total, inProgress, yetToAccept, accepted, waitingForSpares, critical };
  }, [notifications]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 p-4 border-b border-border bg-card">
      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
        <div className="p-2 rounded-full bg-primary/10">
          <Truck className="h-5 w-5 text-primary" />
        </div>
        <div>
          <div className="text-2xl font-bold text-foreground">{stats.total}</div>
          <div className="text-xs text-muted-foreground">Total Tasks</div>
        </div>
      </div>
      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
        <div className="p-2 rounded-full bg-priority-p2/10">
          <PlayCircle className="h-5 w-5 text-priority-p2" />
        </div>
        <div>
          <div className="text-2xl font-bold text-foreground">{stats.inProgress}</div>
          <div className="text-xs text-muted-foreground">In Progress</div>
        </div>
      </div>
      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
        <div className="p-2 rounded-full bg-priority-p3/10">
          <CheckCircle2 className="h-5 w-5 text-priority-p3" />
        </div>
        <div>
          <div className="text-2xl font-bold text-foreground">{stats.accepted}</div>
          <div className="text-xs text-muted-foreground">Accepted</div>
        </div>
      </div>
      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
        <div className="p-2 rounded-full bg-priority-p4/10">
          <Inbox className="h-5 w-5 text-priority-p4" />
        </div>
        <div>
          <div className="text-2xl font-bold text-foreground">{stats.yetToAccept}</div>
          <div className="text-xs text-muted-foreground">Yet to Accept</div>
        </div>
      </div>
      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
        <div className="p-2 rounded-full bg-category-spares/10">
          <PauseCircle className="h-5 w-5 text-category-spares" />
        </div>
        <div>
          <div className="text-2xl font-bold text-foreground">{stats.waitingForSpares}</div>
          <div className="text-xs text-muted-foreground">Waiting Spares</div>
        </div>
      </div>
      <div className="flex items-center gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
        <div className="p-2 rounded-full bg-destructive/10">
          <AlertTriangle className="h-5 w-5 text-destructive animate-pulse" />
        </div>
        <div>
          <div className="text-2xl font-bold text-destructive">{stats.critical}</div>
          <div className="text-xs text-muted-foreground">Critical SLA</div>
        </div>
      </div>
    </div>
  );
}

interface DispatchTaskCardProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onSolveWithAi: (notification: Notification) => void;
}

function DispatchTaskCard({ notification, onMarkAsRead, onSolveWithAi }: DispatchTaskCardProps) {
  const slaInfo = getSlaUrgency(notification.slaDeadline);
  const config = priorityConfig[notification.priority];
  
  return (
    <div
      onClick={() => onMarkAsRead(notification.id)}
      className={cn(
        "p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md bg-card",
        !notification.isRead && "ring-2 ring-primary/30",
        slaInfo.urgency === 'critical' && "border-destructive",
        slaInfo.urgency === 'warning' && "border-priority-p2",
        slaInfo.urgency === 'normal' && "border-border"
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={cn(
            "px-2 py-1 rounded text-xs font-bold",
            config.bgColor,
            "text-card"
          )}>
            {notification.priority}
          </span>
          <span className="text-sm font-semibold text-foreground">
            {notification.notificationType}
          </span>
        </div>
        {!notification.isRead && (
          <span className="px-2 py-0.5 rounded bg-primary text-primary-foreground text-[10px] font-medium">
            NEW
          </span>
        )}
      </div>
      
      <div className={cn(
        "flex items-center gap-2 p-2 rounded-md mb-3",
        slaInfo.urgency === 'critical' && "bg-destructive/10",
        slaInfo.urgency === 'warning' && "bg-priority-p2/10",
        slaInfo.urgency === 'normal' && "bg-muted"
      )}>
        <AlertTriangle className={cn(
          "h-4 w-4",
          slaInfo.urgency === 'critical' && "text-destructive animate-pulse",
          slaInfo.urgency === 'warning' && "text-priority-p2",
          slaInfo.urgency === 'normal' && "text-muted-foreground"
        )} />
        <div className="flex-1">
          <div className={cn(
            "text-sm font-bold",
            slaInfo.urgency === 'critical' && "text-destructive",
            slaInfo.urgency === 'warning' && "text-priority-p2",
            slaInfo.urgency === 'normal' && "text-foreground"
          )}>
            {slaInfo.label}
          </div>
          <div className="text-xs text-muted-foreground">
            Deadline: {format(new Date(notification.slaDeadline), 'MMM d, HH:mm')}
          </div>
        </div>
      </div>
      
      <p className="text-sm text-foreground mb-3 leading-relaxed">
        {notification.message}
      </p>
      
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground border-t border-border pt-3">
        {notification.ticketId && (
          <span className="flex items-center gap-1 bg-muted px-2 py-1 rounded">
            <FileText className="h-3 w-3" />
            {notification.ticketId}
          </span>
        )}
        {notification.taskId && (
          <span className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded">
            {notification.taskId}
          </span>
        )}
        {notification.engineerName && (
          <span className="flex items-center gap-1 bg-muted px-2 py-1 rounded">
            <User className="h-3 w-3" />
            {notification.engineerName}
          </span>
        )}
        {notification.region && (
          <span className="flex items-center gap-1 bg-muted px-2 py-1 rounded">
            <Map className="h-3 w-3" />
            {notification.region}
          </span>
        )}
        <span className="flex items-center gap-1 ml-auto">
          <Clock className="h-3 w-3" />
          {format(new Date(notification.timestamp), 'HH:mm')}
        </span>
      </div>
      
      <div className="mt-3 pt-3 border-t border-border">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSolveWithAi(notification);
          }}
          className="w-full py-2 px-3 bg-violet-600 text-white rounded-md text-sm font-medium hover:bg-violet-700 transition-colors flex items-center justify-center gap-2"
        >
          <Brain className="h-4 w-4" />
          Solve with AI
        </button>
      </div>
    </div>
  );
}

export function DispatchCentre({ notifications, onMarkAsRead, onMarkAllAsRead }: DispatchCentreProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<NotificationCategory>('ERS');
  const [activeTab, setActiveTab] = useState<DispatchTab>('tasks');
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);

  const handleSolveWithAi = useCallback((notification: Notification) => {
    setSelectedNotification(notification);
    setAiModalOpen(true);
  }, []);

  const handleAiAssign = useCallback((technicianName: string, notificationId: string) => {
    // Mark the notification as read when a technician is assigned
    onMarkAsRead(notificationId);
  }, [onMarkAsRead]);
  
  const filteredNotifications = useMemo(() => {
    let filtered = notifications.filter(n => n.category === activeCategory);
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(n =>
        n.message.toLowerCase().includes(query) ||
        n.notificationType.toLowerCase().includes(query) ||
        n.ticketId?.toLowerCase().includes(query) ||
        n.taskId?.toLowerCase().includes(query) ||
        n.engineerName?.toLowerCase().includes(query)
      );
    }
    
    // Sort by priority first (P1 > P2 > P3 > P4), then SLA deadline
    return sortByPriority(filtered);
  }, [notifications, searchQuery, activeCategory]);
  
  const groupedNotifications = useMemo(() => 
    groupByCategory(notifications),
    [notifications]
  );
  
  const unreadCount = notifications.filter(n => !n.isRead).length;
  const criticalCount = notifications.filter(n => {
    const slaInfo = getSlaUrgency(n.slaDeadline);
    return slaInfo.urgency === 'critical';
  }).length;
  
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Header */}
      <div className="p-4 border-b border-border bg-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-foreground">Dispatch Centre</h1>
            {criticalCount > 0 && (
              <span className="px-2 py-1 bg-destructive text-destructive-foreground rounded-full text-xs font-bold animate-pulse flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                {criticalCount} CRITICAL
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={onMarkAllAsRead}
              className="text-xs text-primary hover:underline"
            >
              Mark all {unreadCount} as read
            </button>
          )}
        </div>
        
        {/* Top-level tabs: Tasks | Map View | Data */}
        <div className="flex items-center gap-1 p-1 bg-muted rounded-lg w-fit mb-4">
          <button
            onClick={() => setActiveTab('tasks')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
              activeTab === 'tasks'
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Truck className="h-4 w-4" />
            Tasks
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
              activeTab === 'map'
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Map className="h-4 w-4" />
            Map View
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
              activeTab === 'data'
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <FileText className="h-4 w-4" />
            Data
          </button>
        </div>

        {activeTab === 'tasks' && (
          <>
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search tasks, tickets, engineers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full max-w-md pl-9 pr-4 py-2 bg-muted border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            
            {/* Category Tabs */}
            <div className="flex items-center gap-1 p-1 bg-muted rounded-lg w-fit">
              {(['ERS', 'Assist', 'Spares'] as NotificationCategory[]).map(category => {
                const config = categoryConfig[category];
                const count = groupedNotifications[category]?.length || 0;
                const categoryUnread = groupedNotifications[category]?.filter(n => !n.isRead).length || 0;
                const isActive = activeCategory === category;
                
                return (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                      isActive
                        ? "bg-background shadow-sm text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span className={isActive ? config.color : ''}>{config.icon}</span>
                    {category}
                    <span className={cn(
                      "px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                      isActive ? "bg-muted" : "bg-background/50"
                    )}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
      
      {activeTab === 'tasks' ? (
        <>
          {/* Status Summary */}
          <StatusSummary notifications={notifications} />
          
          {/* Category Description */}
          <div className={cn(
            "px-4 py-3 border-b border-border flex items-center gap-2",
            categoryConfig[activeCategory].bgColor
          )}>
            <span className={categoryConfig[activeCategory].color}>
              {categoryConfig[activeCategory].icon}
            </span>
            <span className={cn("font-semibold text-sm", categoryConfig[activeCategory].color)}>
              {categoryConfig[activeCategory].label}
            </span>
            <span className="text-xs text-muted-foreground">
              — {filteredNotifications.length} tasks (sorted by priority P1→P4, then SLA urgency)
            </span>
          </div>
          
          {/* Tasks Grid */}
          <ScrollArea className="flex-1">
            <div className="p-4">
              {filteredNotifications.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredNotifications.map(notification => (
                    <DispatchTaskCard
                      key={notification.id}
                      notification={notification}
                      onMarkAsRead={onMarkAsRead}
                      onSolveWithAi={handleSolveWithAi}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-sm">No tasks found in {activeCategory}</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </>
      ) : activeTab === 'map' ? (
        <MapView notifications={notifications} />
      ) : (
        <DataPreviewPanel notifications={notifications} />
      )}

      <AiRecommendationModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        notification={selectedNotification}
        onAssign={handleAiAssign}
      />
    </div>
  );
}
