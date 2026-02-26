export type NotificationCategory = 'ERS' | 'Assist' | 'Spares';

export type NotificationPriority = 'CSO/MSO' | 'P1' | 'P2' | 'P3' | 'P4' | 'P5';

export type NotificationType = 
  // ERS types
  | 'ERS has been requested'
  | 'Ticket Created with CSO/MSO priority'
  | 'Ticket Updated to CSO/MSO priority'
  // Assist types
  | 'Assist Engineer Dispatch Task'
  | 'Ticket Updated'
  | 'Task Created'
  | 'Task Rejected'
  // Spares types
  | 'Critical Spare Request';

export interface Notification {
  id: string;
  notificationType: NotificationType;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  priorityLabel: string;
  timestamp: Date;
  slaDeadline: Date;
  ticketRef?: string;
  ticketId?: string;
  taskId?: string;
  engineerName?: string;
  isRead: boolean;
  isNew: boolean;
  region?: string;
}

export interface FieldEngineer {
  id: string;
  name: string;
  color: string;
  status: 'available' | 'busy' | 'on-break';
  currentTask?: string;
}

export interface Task {
  id: string;
  taskNumber: string;
  title: string;
  status: 'Open' | 'In Progress' | 'Pending' | 'Completed';
  assignee: string;
  priority: 1 | 2 | 3 | 4 | 5;
  scheduledTime: Date;
  duration: number; // minutes
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  children?: NavItem[];
  isActive?: boolean;
}
