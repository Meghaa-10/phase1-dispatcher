import { useMemo, useState } from 'react';
import { formatDistanceToNowStrict } from 'date-fns';
import { Notification, NotificationCategory } from '@/types/fsm';
import { groupByCategory, sortByPriority } from '@/data/mockData';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface DataPreviewPanelProps {
  notifications: Notification[];
}

const categories: NotificationCategory[] = ['ERS', 'Assist', 'Spares'];
type DataView = 'incoming' | 'sorted' | 'grouped';

const priorityOrder: Record<Notification['priority'], number> = {
  'CSO/MSO': 0,
  P1: 1,
  P2: 2,
  P3: 3,
  P4: 4,
  P5: 5,
};

const shuffleNotifications = (input: Notification[]) => {
  const copied = [...input];
  for (let i = copied.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copied[i], copied[j]] = [copied[j], copied[i]];
  }
  return copied;
};

export function DataPreviewPanel({ notifications }: DataPreviewPanelProps) {
  const [activeView, setActiveView] = useState<DataView>('incoming');

  const incomingNotifications = useMemo(
    () => shuffleNotifications(notifications),
    [notifications]
  );

  const sortedNotifications = useMemo(
    () => sortByPriority(notifications),
    [notifications]
  );

  const groupedNotifications = useMemo(
    () => groupByCategory(notifications),
    [notifications]
  );

  const shownNotifications = activeView === 'incoming' ? incomingNotifications : sortedNotifications;

  return (
    <ScrollArea className="flex-1">
      <div className="p-4 space-y-4">
        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="text-sm font-semibold text-foreground mb-2">Data Preview</h3>
          <p className="text-sm text-muted-foreground">
            Start with jumbled incoming notifications, then switch to sorted/grouped views to show exactly
            how dispatch rules change ordering.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveView('incoming')}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              activeView === 'incoming'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            )}
          >
            Incoming (Jumbled)
          </button>
          <button
            onClick={() => setActiveView('sorted')}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              activeView === 'sorted'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            )}
          >
            Sorted by Rules
          </button>
          <button
            onClick={() => setActiveView('grouped')}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              activeView === 'grouped'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            )}
          >
            Grouped by Category
          </button>
        </div>

        {(activeView === 'incoming' || activeView === 'sorted') && (
          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="text-sm font-semibold text-foreground mb-1">
              {activeView === 'incoming' ? 'Incoming Notifications (Jumbled)' : 'Sorted Notifications'}
            </h3>
            <p className="text-xs text-muted-foreground mb-3">
              {activeView === 'incoming'
                ? 'Raw stream without dispatch ordering rules.'
                : 'Ordered by Priority (CSO/MSO, P1, P2, P3, P4, P5), then nearest SLA deadline, then newest.'}
            </p>

            <div className="space-y-2">
              {shownNotifications.map((notification) => (
                <div key={`${activeView}-${notification.id}`} className="rounded-md border border-border p-3 bg-muted/20">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {activeView === 'sorted' && (
                      <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">
                        {notification.category}
                      </span>
                    )}
                    {activeView === 'sorted' && (
                      <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-muted text-foreground">
                        {notification.priority}
                      </span>
                    )}
                    <span className="text-xs font-semibold text-foreground">{notification.notificationType}</span>
                  </div>

                  <p className="text-sm text-foreground">{notification.message}</p>

                  <div className="mt-2 text-xs text-muted-foreground flex flex-wrap gap-3">
                    <span>Ticket: {notification.ticketId}</span>
                    <span>Task: {notification.taskId}</span>
                    <span>Region: {notification.region}</span>
                    {activeView === 'sorted' && (
                      <span>
                        SLA: {formatDistanceToNowStrict(new Date(notification.slaDeadline), { addSuffix: true })}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeView === 'grouped' && (
          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="text-sm font-semibold text-foreground mb-2">Grouped Notification Data</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {categories.map((category) => (
                <div key={category} className="rounded-md border border-border bg-muted/20 p-3">
                  <div className="text-sm font-semibold text-foreground mb-2">
                    {category} ({groupedNotifications[category].length})
                  </div>
                  <div className="space-y-1.5">
                    {groupedNotifications[category].map((notification) => (
                      <div key={notification.id} className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">{notification.priority}</span>
                        {' · '}
                        {notification.notificationType}
                        {' · '}
                        {notification.ticketId}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </ScrollArea>
  );
}
