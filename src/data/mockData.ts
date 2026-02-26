import { Notification, FieldEngineer, Task, NotificationCategory, NotificationPriority, NotificationType } from '@/types/fsm';

// Generate realistic field engineers
export const fieldEngineers: FieldEngineer[] = Array.from({ length: 15 }, (_, i) => ({
  id: `eng-${i + 1}`,
  name: `NORL${i === 0 ? '1' : i === 1 ? '10' : 100 + i - 2}`,
  color: ['#C9A227', '#DC2626', '#2563EB', '#059669', '#7C3AED', '#DB2777', '#EA580C', '#0891B2'][i % 8],
  status: ['available', 'busy', 'on-break'][Math.floor(Math.random() * 3)] as 'available' | 'busy' | 'on-break',
  currentTask: i % 3 === 0 ? `TSK48332${i}` : undefined,
}));

// Generate realistic tasks
export const tasks: Task[] = Array.from({ length: 41 }, (_, i) => ({
  id: `TSK48332${9 - Math.floor(i / 10)}`,
  taskNumber: `TSK48332${9 - Math.floor(i / 10)}`,
  title: 'Engineer Change',
  status: ['Open', 'In Progress', 'Pending', 'Completed'][Math.floor(Math.random() * 4)] as Task['status'],
  assignee: ['Yc', 'Gi', 'Bi', 'Ec', 'Da'][i % 5],
  priority: (Math.floor(Math.random() * 4) + 1) as 1 | 2 | 3 | 4,
  scheduledTime: new Date(2026, 1, 5, 9 + Math.floor(i / 4), (i % 4) * 15),
  duration: 60 + Math.floor(Math.random() * 120),
}));

// Engineer names for realistic data
const engineerNames = [
  'Arun', 'Ravi', 'Manoj', 'Kavya', 'Rahul',
  'Priya', 'Suresh', 'Deepa', 'Vijay', 'Anita',
  'Raj', 'Meera', 'Kiran', 'Sanjay', 'Lakshmi'
];

// Regions for map view
const regions = [
  'Leeds', 'Bradford', 'Sheffield', 'York', 'Harrogate',
  'Wakefield', 'Huddersfield', 'Doncaster', 'Scarborough', 'Skipton',
  'Edinburgh', 'Glasgow', 'Aberdeen', 'Dundee', 'Inverness',
  'Stirling', 'Perth', 'Falkirk', 'Ayr', 'Dumfries'
];

// Notification templates by category - STRICT category assignment
interface NotificationTemplate {
  notificationType: NotificationType;
  category: NotificationCategory;
  messageTemplate: string;
}

// CSO/MSO templates are separated — they always get CSO/MSO priority
const csoMsoTemplates: NotificationTemplate[] = [
  {
    notificationType: 'Ticket Created with CSO/MSO priority',
    category: 'ERS',
    messageTemplate: 'Ticket {ticketId} created with CSO/MSO priority in {region}. Immediate technician assignment required — no delay.',
  },
  {
    notificationType: 'Ticket Updated to CSO/MSO priority',
    category: 'ERS',
    messageTemplate: 'Ticket {ticketId} escalated to CSO/MSO priority in {region}. Immediate reassignment required — no delay.',
  },
];

const notificationTemplates: NotificationTemplate[] = [
  // ERS notifications
  {
    notificationType: 'ERS has been requested',
    category: 'ERS',
    messageTemplate: 'ERS has been requested for Ticket {ticketId} in {region} by engineer {engineer}. Immediate dispatch required.',
  },
  // Assist notifications
  {
    notificationType: 'Assist Engineer Dispatch Task',
    category: 'Assist',
    messageTemplate: 'Dispatch task assigned to assist engineer {engineer} for Task {taskId} on Ticket {ticketId} in {region}.',
  },
  {
    notificationType: 'Ticket Updated',
    category: 'Assist',
    messageTemplate: 'Ticket {ticketId} updated to {priority} priority in {region}. Awaiting technician assignment.',
  },
  {
    notificationType: 'Task Created',
    category: 'Assist',
    messageTemplate: 'Task {taskId} created for Ticket {ticketId} in {region}. Pending engineer assignment.',
  },
  {
    notificationType: 'Task Rejected',
    category: 'Assist',
    messageTemplate: 'Task {taskId} rejected by engineer {engineer} on Ticket {ticketId} in {region}. Requires reassignment.',
  },
  // Spares notifications
  {
    notificationType: 'Critical Spare Request',
    category: 'Spares',
    messageTemplate: 'Critical spare requested for Task {taskId} on Ticket {ticketId} by engineer {engineer} in {region}. Blocking task completion.',
  },
];

// Generate IDs
const generateTicketId = () => `INC${Math.floor(Math.random() * 90000) + 10000}`;
const generateTaskId = () => `T${Math.floor(Math.random() * 9000) + 1000}`;
const getRandomEngineer = () => engineerNames[Math.floor(Math.random() * engineerNames.length)];
const getRandomRegion = () => regions[Math.floor(Math.random() * regions.length)];

const priorityLabels: Record<NotificationPriority, string> = {
  'CSO/MSO': 'Immediate',
  'P1': '<4h SLA',
  'P2': '<8h',
  'P3': '<24h',
  'P4': '<3 days',
  'P5': '<5 days',
};

// Weighted random priority selection (CSO/MSO excluded — handled separately)
const priorityWeights: { priority: NotificationPriority; weight: number }[] = [
  { priority: 'P1', weight: 0.20 },
  { priority: 'P2', weight: 0.25 },
  { priority: 'P3', weight: 0.30 },
  { priority: 'P4', weight: 0.15 },
  { priority: 'P5', weight: 0.10 },
];

const getWeightedPriority = (): NotificationPriority => {
  const roll = Math.random();
  let cumulative = 0;
  for (const { priority, weight } of priorityWeights) {
    cumulative += weight;
    if (roll < cumulative) return priority;
  }
  return 'P3';
};

// SLA duration in minutes for each priority
const slaDurations: Record<NotificationPriority, number> = {
  'CSO/MSO': 60,       // Immediate (~1 hour max)
  'P1': 240,           // 4 hours
  'P2': 480,           // 8 hours
  'P3': 1440,          // 24 hours
  'P4': 4320,          // 3 days
  'P5': 7200,          // 5 days
};

// Generate SLA deadline based on priority and creation time
function generateSlaDeadline(priority: NotificationPriority): Date {
  const duration = slaDurations[priority];
  const elapsedPercent = 0.1 + Math.random() * 0.8;
  const remainingMinutes = Math.floor(duration * (1 - elapsedPercent));
  return new Date(Date.now() + remainingMinutes * 60000);
}

// Counter for unique notification IDs
let notificationIdCounter = 0;

// Generate synthetic notifications with STRICT category routing
export function generateNotifications(count: number = 25): Notification[] {
  const now = new Date();
  
  const ersTemplates = notificationTemplates.filter(t => t.category === 'ERS');
  const assistTemplates = notificationTemplates.filter(t => t.category === 'Assist');
  const sparesTemplates = notificationTemplates.filter(t => t.category === 'Spares');

  // Pick a template based on category distribution
  const pickTemplate = (index: number, total: number): NotificationTemplate => {
    // ~5% chance of CSO/MSO (rare, only in batch mode)
    if (total > 1 && Math.random() < 0.05) {
      return csoMsoTemplates[Math.floor(Math.random() * csoMsoTemplates.length)];
    }

    // For single notifications, keep ERS rarer than other categories
    if (total === 1) {
      const roll = Math.random();
      // ~2% chance CSO/MSO even in single-notif mode
      if (roll < 0.02) return csoMsoTemplates[Math.floor(Math.random() * csoMsoTemplates.length)];
      if (roll < 0.20) return ersTemplates[Math.floor(Math.random() * ersTemplates.length)];
      if (roll < 0.72) return assistTemplates[Math.floor(Math.random() * assistTemplates.length)];
      return sparesTemplates[Math.floor(Math.random() * sparesTemplates.length)];
    }

    // Batch: ~15% ERS, ~55% Assist, ~25% Spares (remaining after CSO/MSO chance)
    if (index % 20 < 3) return ersTemplates[Math.floor(Math.random() * ersTemplates.length)];
    if (index % 20 < 14) return assistTemplates[Math.floor(Math.random() * assistTemplates.length)];
    return sparesTemplates[Math.floor(Math.random() * sparesTemplates.length)];
  };
  
  return Array.from({ length: count }, (_, i) => {
    notificationIdCounter += 1;

    const template = pickTemplate(i, count);

    // CSO/MSO templates always get CSO/MSO priority; others get weighted random
    const isCsoMso = template.notificationType === 'Ticket Created with CSO/MSO priority'
      || template.notificationType === 'Ticket Updated to CSO/MSO priority';
    const priority: NotificationPriority = isCsoMso ? 'CSO/MSO' : getWeightedPriority();
    
    const ticketId = generateTicketId();
    const taskId = generateTaskId();
    const region = getRandomRegion();
    
    const hasEngineer = template.messageTemplate.includes('{engineer}');
    const engineerName = hasEngineer ? getRandomEngineer() : undefined;
    
    const message = template.messageTemplate
      .replace('{ticketId}', ticketId)
      .replace('{taskId}', taskId)
      .replace('{engineer}', engineerName ?? '')
      .replace('{priority}', priority)
      .replace('{region}', region);

    const minutesAgo = Math.floor(Math.random() * 120);
    const timestamp = new Date(now.getTime() - minutesAgo * 60000);
    const slaDeadline = generateSlaDeadline(priority);
    
    return {
      id: `notif-${notificationIdCounter}`,
      notificationType: template.notificationType,
      message,
      category: template.category,
      priority,
      priorityLabel: priorityLabels[priority],
      timestamp,
      slaDeadline,
      ticketId,
      taskId,
      engineerName,
      region,
      isRead: Math.random() > 0.6,
      isNew: minutesAgo < 5,
    };
  });
}

// Get priority order (lower is higher priority)
export function getPriorityOrder(priority: NotificationPriority): number {
  const order: Record<NotificationPriority, number> = {
    'CSO/MSO': 0,
    'P1': 1,
    'P2': 2,
    'P3': 3,
    'P4': 4,
    'P5': 5,
  };
  return order[priority];
}

// Sort notifications: primary by priority (P1 first), secondary by SLA deadline
export function sortByPriority(notifications: Notification[]): Notification[] {
  return [...notifications].sort((a, b) => {
    // First sort by priority level (P1 first)
    const priorityDiff = getPriorityOrder(a.priority) - getPriorityOrder(b.priority);
    if (priorityDiff !== 0) return priorityDiff;
    
    // Then by SLA deadline - soonest first
    const slaDeadlineDiff = a.slaDeadline.getTime() - b.slaDeadline.getTime();
    if (slaDeadlineDiff !== 0) return slaDeadlineDiff;
    
    // Finally by timestamp (newest first)
    return b.timestamp.getTime() - a.timestamp.getTime();
  });
}

// Group notifications by category
export function groupByCategory(notifications: Notification[]): Record<NotificationCategory, Notification[]> {
  const grouped: Record<NotificationCategory, Notification[]> = {
    ERS: [],
    Assist: [],
    Spares: [],
  };
  
  notifications.forEach(notif => {
    grouped[notif.category].push(notif);
  });
  
  // Sort each category by priority then SLA
  Object.keys(grouped).forEach(key => {
    grouped[key as NotificationCategory] = sortByPriority(grouped[key as NotificationCategory]);
  });
  
  return grouped;
}

// Get region task counts for map view
export function getRegionTaskCounts(notifications: Notification[]): Record<string, number> {
  const counts: Record<string, number> = {};
  notifications.forEach(n => {
    if (n.region) {
      counts[n.region] = (counts[n.region] || 0) + 1;
    }
  });
  return counts;
}
