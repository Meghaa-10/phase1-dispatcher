import { formatDistanceToNow, differenceInMinutes, format } from 'date-fns';
import { Notification, NotificationPriority } from '@/types/fsm';
import { cn } from '@/lib/utils';
import { Clock, FileText, User, AlertTriangle } from 'lucide-react';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
}

const priorityConfig: Record<NotificationPriority, { color: string; bgColor: string }> = {
  'CSO/MSO': { color: 'text-priority-cso', bgColor: 'bg-priority-cso' },
  'P1': { color: 'text-priority-p1', bgColor: 'bg-priority-p1' },
  'P2': { color: 'text-priority-p2', bgColor: 'bg-priority-p2' },
  'P3': { color: 'text-priority-p3', bgColor: 'bg-priority-p3' },
  'P4': { color: 'text-priority-p4', bgColor: 'bg-priority-p4' },
  'P5': { color: 'text-priority-p5', bgColor: 'bg-priority-p5' },
};

function getSlaUrgency(slaDeadline: Date): { label: string; urgency: 'critical' | 'warning' | 'normal' } {
  const minutesRemaining = differenceInMinutes(slaDeadline, new Date());
  
  if (minutesRemaining <= 0) {
    return { label: 'BREACHED', urgency: 'critical' };
  } else if (minutesRemaining <= 30) {
    return { label: `${minutesRemaining}m left`, urgency: 'critical' };
  } else if (minutesRemaining <= 60) {
    return { label: `${minutesRemaining}m left`, urgency: 'warning' };
  } else if (minutesRemaining <= 120) {
    return { label: `${Math.round(minutesRemaining / 60)}h ${minutesRemaining % 60}m left`, urgency: 'warning' };
  } else if (minutesRemaining < 1440) {
    const hours = Math.floor(minutesRemaining / 60);
    return { label: `${hours}h left`, urgency: 'normal' };
  } else {
    const days = Math.floor(minutesRemaining / 1440);
    const hours = Math.floor((minutesRemaining % 1440) / 60);
    return { label: `${days}d ${hours}h left`, urgency: 'normal' };
  }
}

export function NotificationItem({ notification, onMarkAsRead }: NotificationItemProps) {
  const config = priorityConfig[notification.priority];
  const timeAgo = formatDistanceToNow(notification.timestamp, { addSuffix: true });
  const slaInfo = getSlaUrgency(notification.slaDeadline);
  
  return (
    <div
      onClick={() => onMarkAsRead(notification.id)}
      className={cn(
        "px-4 py-3 cursor-pointer transition-colors hover:bg-muted/50",
        !notification.isRead && "bg-primary/5 border-l-2 border-l-primary"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          "w-2 h-2 rounded-full mt-2 flex-shrink-0",
          config.bgColor
        )} />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-semibold text-foreground truncate">
              {notification.notificationType}
            </span>
            <span className={cn(
              "px-1.5 py-0.5 rounded text-[10px] font-bold",
              config.bgColor,
              "text-card"
            )}>
              {notification.priority}
            </span>
            <span className={cn(
              "px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-1",
              slaInfo.urgency === 'critical' && "bg-destructive text-destructive-foreground animate-pulse",
              slaInfo.urgency === 'warning' && "bg-priority-p2 text-card",
              slaInfo.urgency === 'normal' && "bg-muted text-muted-foreground"
            )}>
              <AlertTriangle className="h-2.5 w-2.5" />
              SLA: {slaInfo.label}
            </span>
            {notification.isNew && (
              <span className="px-1.5 py-0.5 rounded bg-accent text-accent-foreground text-[10px] font-medium">
                NEW
              </span>
            )}
          </div>
          
          <p className={cn(
            "text-sm leading-snug mb-1.5",
            notification.isRead ? "text-muted-foreground" : "text-foreground"
          )}>
            {notification.message}
          </p>
          
          <div className="text-xs text-muted-foreground mb-1.5">
            <span className="font-medium">SLA Deadline:</span> {format(notification.slaDeadline, 'MMM d, HH:mm')}
          </div>
          
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {notification.ticketId && (
              <span className="flex items-center gap-1">
                <FileText className="h-3 w-3" />
                {notification.ticketId}
              </span>
            )}
            {notification.taskId && (
              <span className="flex items-center gap-1 text-primary/70">
                {notification.taskId}
              </span>
            )}
            {notification.engineerName && (
              <span className="flex items-center gap-1">
                <User className="h-3 w-3" />
                {notification.engineerName}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {timeAgo}
            </span>
          </div>
        </div>
        
        {!notification.isRead && (
          <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
        )}
      </div>
    </div>
  );
}
