import { Task, ScheduleItem, GoalStats, Reminder } from "./types";

// Rich Mock Data to make the app look stunning on first load
export const INITIAL_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Complete Advanced Data Structures & Algorithms Assignment",
    deadline: new Date(Date.now() + 20 * 60 * 60 * 1000).toISOString(), // 20 hours from now (Urgent!)
    estimatedDuration: 3,
    priority: "High",
    category: "Study",
    urgency: 9,
    importance: 8,
    difficulty: 9,
    priorityScore: 8.65, // (9*0.4) + (8*0.35) + (9*0.25)
    completed: false,
    postponedCount: 3, // Procrastination trigger!
    subtasks: [
      { id: "sub-1-1", title: "Review Graph Traversals and DFS/BFS patterns", completed: true },
      { id: "sub-1-2", title: "Implement Dijkstra's shortest path function", completed: false },
      { id: "sub-1-3", title: "Verify edge cases and dry-run with test arrays", completed: false }
    ]
  },
  {
    id: "task-2",
    title: "Draft Q3 Engineering Hiring Budget & Growth Plan",
    deadline: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // 2 days from now
    estimatedDuration: 2,
    priority: "High",
    category: "Work",
    urgency: 7,
    importance: 9,
    difficulty: 6,
    priorityScore: 7.45, // (7*0.4) + (9*0.35) + (6*0.25)
    completed: false,
    postponedCount: 1,
    subtasks: [
      { id: "sub-2-1", title: "Compile current software developer salaries", completed: false },
      { id: "sub-2-2", title: "Write executive summary for VP of Eng", completed: false }
    ]
  },
  {
    id: "task-3",
    title: "Schedule Dentist Checkup and Routine Scaling",
    deadline: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(), // 3 days from now
    estimatedDuration: 1,
    priority: "Low",
    category: "Personal",
    urgency: 5,
    importance: 4,
    difficulty: 3,
    priorityScore: 4.15, // (5*0.4) + (4*0.35) + (3*0.25)
    completed: true,
    completedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    postponedCount: 0,
    subtasks: []
  },
  {
    id: "task-4",
    title: "Renew Comprehensive Vehicle Car Insurance",
    deadline: new Date(Date.now() + 96 * 60 * 60 * 1000).toISOString(), // 4 days from now
    estimatedDuration: 1.5,
    priority: "Medium",
    category: "Personal",
    urgency: 6,
    importance: 7,
    difficulty: 4,
    priorityScore: 5.85, // (6*0.4) + (7*0.35) + (4*0.25)
    completed: false,
    postponedCount: 0,
    subtasks: [
      { id: "sub-4-1", title: "Compare policies from 3 providers", completed: false },
      { id: "sub-4-2", title: "Upload driver license & record", completed: false }
    ]
  }
];

export const INITIAL_SCHEDULE: ScheduleItem[] = [
  {
    id: "sch-1",
    timeSlot: "08:00 AM - 09:30 AM",
    activity: "Deep Focus Hour: DSA Graph Optimization Practice 🚀",
    type: "focus_hour"
  },
  {
    id: "sch-2",
    timeSlot: "09:30 AM - 09:45 AM",
    activity: "Mindful Breathing & Coffee Rest Break ☕",
    type: "break"
  },
  {
    id: "sch-3",
    timeSlot: "09:45 AM - 11:45 AM",
    activity: "Work on DSA Assignment (Shortest path implementation)",
    type: "task",
    taskId: "task-1"
  },
  {
    id: "sch-4",
    timeSlot: "11:45 AM - 12:00 PM",
    activity: "Quick stretch & water refill",
    type: "buffer"
  },
  {
    id: "sch-5",
    timeSlot: "12:00 PM - 01:00 PM",
    activity: "Review Q3 Hiring Budgets for Engineering",
    type: "task",
    taskId: "task-2"
  },
  {
    id: "sch-6",
    timeSlot: "01:00 PM - 02:00 PM",
    activity: "Healthy Lunch Break & Walk 🥗",
    type: "break"
  }
];

export const INITIAL_REMINDERS: Reminder[] = [
  {
    id: "rem-1",
    taskId: "task-1",
    taskTitle: "Complete Advanced Data Structures & Algorithms Assignment",
    message: "Critical risk! Your DSA Assignment deadline is in less than 24 hours and you have postponed it 3 times.",
    type: "emergency",
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    isRead: false
  },
  {
    id: "rem-2",
    taskId: "task-2",
    taskTitle: "Draft Q3 Engineering Hiring Budget & Growth Plan",
    message: "Your Q3 Hiring Plan deadline is approaching. Ensure you schedule 2 hours today.",
    type: "high",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    isRead: false
  }
];

export const INITIAL_STATS: GoalStats = {
  dailyFocusHours: 4.5,
  completionRate: 75,
  weeklyConsistency: 85,
  productivityStreak: 6,
  completionHistory: [
    { date: "Mon", completed: 3, focusHours: 4.0 },
    { date: "Tue", completed: 4, focusHours: 5.5 },
    { date: "Wed", completed: 2, focusHours: 3.0 },
    { date: "Thu", completed: 5, focusHours: 6.0 },
    { date: "Fri", completed: 3, focusHours: 4.5 },
    { date: "Sat", completed: 1, focusHours: 2.0 },
    { date: "Sun", completed: 2, focusHours: 3.5 }
  ]
};

// State Helper Functions using LocalStorage
export function loadTasks(): Task[] {
  const data = localStorage.getItem("deadline_tasks");
  if (!data) {
    localStorage.setItem("deadline_tasks", JSON.stringify(INITIAL_TASKS));
    return INITIAL_TASKS;
  }
  return JSON.parse(data);
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem("deadline_tasks", JSON.stringify(tasks));
}

export function loadSchedule(): ScheduleItem[] {
  const data = localStorage.getItem("deadline_schedule");
  if (!data) {
    localStorage.setItem("deadline_schedule", JSON.stringify(INITIAL_SCHEDULE));
    return INITIAL_SCHEDULE;
  }
  return JSON.parse(data);
}

export function saveSchedule(schedule: ScheduleItem[]): void {
  localStorage.setItem("deadline_schedule", JSON.stringify(schedule));
}

export function loadReminders(): Reminder[] {
  const data = localStorage.getItem("deadline_reminders");
  if (!data) {
    localStorage.setItem("deadline_reminders", JSON.stringify(INITIAL_REMINDERS));
    return INITIAL_REMINDERS;
  }
  return JSON.parse(data);
}

export function saveReminders(reminders: Reminder[]): void {
  localStorage.setItem("deadline_reminders", JSON.stringify(reminders));
}

export function loadStats(): GoalStats {
  const data = localStorage.getItem("deadline_stats");
  if (!data) {
    localStorage.setItem("deadline_stats", JSON.stringify(INITIAL_STATS));
    return INITIAL_STATS;
  }
  return JSON.parse(data);
}

export function saveStats(stats: GoalStats): void {
  localStorage.setItem("deadline_stats", JSON.stringify(stats));
}
