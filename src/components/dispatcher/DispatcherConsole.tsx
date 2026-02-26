import { useState, useEffect, useCallback, useMemo } from 'react';
import { differenceInMinutes } from 'date-fns';
import { AppHeader } from './AppHeader';
import { Sidebar } from './Sidebar';
import { ContentTabs } from './ContentTabs';
import { FilterBar } from './FilterBar';
import { CalendarControls } from './CalendarControls';
import { FieldEngineersList } from './FieldEngineersList';
import { TimelineGrid } from './TimelineGrid';
import { TaskList } from './TaskList';
import { NotificationPanel } from './NotificationPanel';
import { DispatchCentre } from './DispatchCentre';
import { fieldEngineers, tasks, generateNotifications } from '@/data/mockData';
import { Notification } from '@/types/fsm';

type MainView = 'calendar' | 'dispatch-centre';

export function DispatcherConsole() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'calendar' | 'maps'>('calendar');
  const [mainView, setMainView] = useState<MainView>('calendar');
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(() => generateNotifications(25));
  
  // Simulate new notifications arriving
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const newNotifications = generateNotifications(1);
        setNotifications(prev => [...newNotifications, ...prev]);
      }
    }, 15000);
    
    return () => clearInterval(interval);
  }, []);
  
  const unreadCount = notifications.filter(n => !n.isRead).length;
  
  const criticalCount = useMemo(() => {
    return notifications.filter(n => {
      const minutesRemaining = differenceInMinutes(n.slaDeadline, new Date());
      return minutesRemaining <= 60 && !n.isRead;
    }).length;
  }, [notifications]);
  
  const handleMarkAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isRead: true, isNew: false } : n)
    );
  }, []);
  
  const handleMarkAllAsRead = useCallback(() => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, isRead: true, isNew: false }))
    );
  }, []);

  const handleOpenDispatchCentre = useCallback(() => {
    setMainView('dispatch-centre');
    setNotificationPanelOpen(false);
  }, []);

  const handleOpenDispatchConsole = useCallback(() => {
    setMainView('calendar');
    setNotificationPanelOpen(false);
  }, []);

  const handleOpenNotifications = useCallback(() => {
    setNotificationPanelOpen(true);
  }, []);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      <AppHeader 
        notificationCount={unreadCount}
        onNotificationClick={handleOpenNotifications}
      />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar 
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          onDispatchCentreClick={handleOpenDispatchCentre}
          onDispatchConsoleClick={handleOpenDispatchConsole}
          dispatchCentreBadge={unreadCount}
          dispatchCentreUrgent={criticalCount > 0}
          isDispatchCentreActive={mainView === 'dispatch-centre'}
        />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          {mainView === 'calendar' ? (
            <>
              <ContentTabs activeTab={activeTab} onTabChange={setActiveTab} />
              <FilterBar />
              <CalendarControls />
              
              <div className="flex-1 flex overflow-hidden">
                <FieldEngineersList engineers={fieldEngineers} />
                <TimelineGrid engineerCount={fieldEngineers.length} />
                <TaskList tasks={tasks} />
              </div>
            </>
          ) : (
            <DispatchCentre
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onMarkAllAsRead={handleMarkAllAsRead}
            />
          )}
        </main>
      </div>
      
      <NotificationPanel
        isOpen={notificationPanelOpen}
        onClose={() => setNotificationPanelOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
      />
      
      {notificationPanelOpen && (
        <div 
          className="fixed inset-0 bg-foreground/20 z-40 animate-fade-in"
          onClick={() => setNotificationPanelOpen(false)}
        />
      )}
    </div>
  );
}