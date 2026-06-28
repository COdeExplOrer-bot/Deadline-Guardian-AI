export type PriorityLevel = 'Low' | 'Medium' | 'High';
export type CategoryType = 'Study' | 'Work' | 'Personal';
export type ReminderType = 'low' | 'medium' | 'high' | 'emergency';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  deadline: string; // ISO String or YYYY-MM-DDTHH:mm
  estimatedDuration: number; // in hours
  priority: PriorityLevel;
  category: CategoryType;
  urgency: number; // 1-10
  importance: number; // 1-10
  difficulty: number; // 1-10
  priorityScore: number; // Calculated: (Urgency * 0.4) + (Importance * 0.35) + (Difficulty * 0.25)
  completed: boolean;
  completedAt?: string;
  postponedCount: number; // For procrastination detection
  subtasks: SubTask[];
  googleCalendarEventId?: string;
}

export interface ScheduleItem {
  id: string;
  timeSlot: string; // e.g., "08:00 AM - 10:00 AM"
  activity: string;
  type: 'task' | 'break' | 'focus_hour' | 'buffer';
  taskId?: string; // Reference to a task if it's related
}

export interface Reminder {
  id: string;
  taskId?: string;
  taskTitle?: string;
  message: string;
  type: ReminderType;
  createdAt: string;
  isRead: boolean;
}

export interface GoalStats {
  dailyFocusHours: number;
  completionRate: number; // Percentage
  weeklyConsistency: number; // Percentage of days with > 1 task completed
  productivityStreak: number; // Days streak
  completionHistory: { date: string; completed: number; focusHours: number }[]; // Last 7 days
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  isVoice?: boolean;
}
