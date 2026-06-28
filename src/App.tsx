import { useState, useEffect } from "react";
import { 
  Plus, Sparkles, AlertOctagon, HelpCircle, 
  Calendar, BrainCircuit, RefreshCw, Layers, CheckCircle2,
  Clock, Moon, Sun, ShieldAlert, Zap, BookOpen, Volume2
} from "lucide-react";
import { Task, ScheduleItem, Reminder, GoalStats, ChatMessage } from "./types";
import { MetricCard } from "./components/MetricCard";
import { TaskItem } from "./components/TaskItem";
import { TaskFormModal } from "./components/TaskFormModal";
import { ScheduleTimeline } from "./components/ScheduleTimeline";
import { CoachingChat } from "./components/CoachingChat";
import { ReminderCenter } from "./components/ReminderCenter";
import { DashboardCharts } from "./components/DashboardCharts";
import { ExportReportModal } from "./components/ExportReportModal";
import { GuardianAchievements } from "./components/GuardianAchievements";
import { 
  loadTasks, saveTasks, loadSchedule, saveSchedule, 
  loadReminders, saveReminders, loadStats, saveStats 
} from "./db";

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [stats, setStats] = useState<GoalStats | null>(null);
  
  // Theme state
  const [theme, setTheme] = useState<"dark" | "light" | "amber">(() => {
    return (localStorage.getItem("guardian-theme") as "dark" | "light" | "amber") || "dark";
  });
  
  // Modals & Flags
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [isLoadingPriorities, setIsLoadingPriorities] = useState(false);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isRescueModeActive, setIsRescueModeActive] = useState(false);
  const [isLoadingRescue, setIsLoadingRescue] = useState(false);
  const [rescuePlanText, setRescuePlanText] = useState<string | null>(null);
  const [rescueCoachingTip, setRescueCoachingTip] = useState<string | null>(null);

  // Chat Memory
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Synchronize Theme
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-dark", "theme-light", "theme-amber");
    root.classList.add(`theme-${theme}`);
    localStorage.setItem("guardian-theme", theme);
  }, [theme]);

  // On initial load
  useEffect(() => {
    setTasks(loadTasks());
    setSchedule(loadSchedule());
    setReminders(loadReminders());
    setStats(loadStats());

    // Initialize coaching agent welcome message
    setChatMessages([
      {
        id: "welcome",
        role: "model",
        text: "Greetings! I am your Deadline Guardian AI assistant. I've compiled your task load, calculated your Priority Scores, and generated an optimized schedule.\n\nUse our vocal mode or click any trigger to ask coaching questions, sync schedules, or request micro subtask breakdowns!",
        timestamp: new Date().toISOString()
      }
    ]);

    // Read query parameters if returning from Google Calendar auth redirection
    const params = new URLSearchParams(window.location.search);
    if (params.get("gcal_status") === "success") {
      // Simulate calendar connection notification
      const isMock = params.get("mock") === "true";
      const syncMsg: Reminder = {
        id: `gcal-${Date.now()}`,
        message: isMock 
          ? "Google Calendar sync configured in Offline mode. Calendar events will be synchronized locally!"
          : "Google Calendar API successfully connected! Your daily smart planner is synchronized.",
        type: "low",
        createdAt: new Date().toISOString(),
        isRead: false
      };
      
      const currentReminders = loadReminders();
      const updated = [syncMsg, ...currentReminders];
      setReminders(updated);
      saveReminders(updated);
      
      // Clean query string
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Save changes to db whenever lists change
  useEffect(() => {
    if (tasks.length > 0) saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    if (schedule.length > 0) saveSchedule(schedule);
  }, [schedule]);

  useEffect(() => {
    if (reminders.length > 0) saveReminders(reminders);
  }, [reminders]);

  useEffect(() => {
    if (stats) saveStats(stats);
  }, [stats]);

  // Compute stats on the fly
  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter(t => t.completed).length;
  const pendingTasks = tasks.filter(t => !t.completed);
  
  // Overdue & critical risks calculation
  const urgentTasksCount = pendingTasks.filter(t => {
    const hoursRemaining = (new Date(t.deadline).getTime() - Date.now()) / (1000 * 60 * 60);
    return hoursRemaining > 0 && hoursRemaining < 24;
  }).length;

  // Toggle Task Completion
  const handleToggleComplete = (taskId: string) => {
    const updated = tasks.map(t => {
      if (t.id === taskId) {
        const nextCompleted = !t.completed;
        return {
          ...t,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : undefined
        };
      }
      return t;
    });

    setTasks(updated);

    // Update statistics
    if (stats) {
      const nextCompleted = updated.filter(x => x.completed).length;
      const rate = totalTasksCount > 0 ? Math.round((nextCompleted / totalTasksCount) * 100) : 0;
      setStats({
        ...stats,
        completionRate: rate,
        productivityStreak: nextCompleted > completedTasksCount ? stats.productivityStreak + 1 : stats.productivityStreak
      });
    }

    // Add visual success reminder
    const matched = tasks.find(x => x.id === taskId);
    if (matched && !matched.completed) {
      const successReminder: Reminder = {
        id: `success-${Date.now()}`,
        taskId: matched.id,
        taskTitle: matched.title,
        message: `Goal complete! 🎉 You conquered: "${matched.title}". Keep up the rhythm!`,
        type: "low",
        createdAt: new Date().toISOString(),
        isRead: false
      };
      setReminders([successReminder, ...reminders]);
    }
  };

  // Add Task Function
  const handleAddTask = (fields: Omit<Task, "id" | "completed" | "postponedCount" | "subtasks">) => {
    const newTask: Task = {
      ...fields,
      id: `task-${Date.now()}`,
      completed: false,
      postponedCount: 0,
      subtasks: []
    };

    const updatedTasks = [newTask, ...tasks];
    setTasks(updatedTasks);

    // If new task is extremely urgent (< 24 hours), push an emergency reminder immediately
    const hoursRemaining = (new Date(newTask.deadline).getTime() - Date.now()) / (1000 * 60 * 60);
    if (hoursRemaining > 0 && hoursRemaining < 24) {
      const urgentReminder: Reminder = {
        id: `urg-${Date.now()}`,
        taskId: newTask.id,
        taskTitle: newTask.title,
        message: `EMERGENCY LIMITS! "${newTask.title}" is due in ${Math.round(hoursRemaining)} hours. Focus immediately!`,
        type: "emergency",
        createdAt: new Date().toISOString(),
        isRead: false
      };
      setReminders([urgentReminder, ...reminders]);
    }

    // Recalculate AI sequence automatically
    triggerAIPrioritization(updatedTasks);
  };

  // Postpone Task (Procrastination risk trigger!)
  const handlePostponeTask = (taskId: string) => {
    const updated = tasks.map(t => {
      if (t.id === taskId) {
        const nextCount = t.postponedCount + 1;
        
        // Push procrastination coach alert if postponed >= 3 times
        if (nextCount >= 3) {
          const coachingAlert: Reminder = {
            id: `coach-${Date.now()}`,
            taskId: t.id,
            taskTitle: t.title,
            message: `Procrastination Detected! You have postponed "${t.title}" ${nextCount} times. Bypassing start-friction: breaking this down into smaller 15-minute subtasks!`,
            type: "high",
            createdAt: new Date().toISOString(),
            isRead: false
          };
          
          // Generate micro-steps for them to lower the activation barrier
          triggerSubtaskGeneration(t.id);
          setReminders(prev => [coachingAlert, ...prev]);
        }

        // Shift deadline by 24 hours
        const currentDeadline = new Date(t.deadline);
        const nextDeadline = new Date(currentDeadline.getTime() + 24 * 60 * 60 * 1000).toISOString();

        return {
          ...t,
          postponedCount: nextCount,
          deadline: nextDeadline
        };
      }
      return t;
    });

    setTasks(updated);
  };

  // Toggle subtask checkbox
  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const updated = tasks.map(t => {
      if (t.id === taskId) {
        const updatedSubs = t.subtasks.map(s => {
          if (s.id === subtaskId) {
            return { ...s, completed: !s.completed };
          }
          return s;
        });
        return { ...t, subtasks: updatedSubs };
      }
      return t;
    });
    setTasks(updated);
  };

  // AI Task Prioritization API call
  const triggerAIPrioritization = async (currentTaskList = tasks) => {
    setIsLoadingPriorities(true);
    try {
      const response = await fetch("/api/gemini/prioritize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: currentTaskList,
          productivityHistory: stats
        })
      });
      const data = await response.json();
      
      if (data.prioritizedTasks && data.prioritizedTasks.length > 0) {
        // Map priority score & subtasks back to the task list
        const updated = currentTaskList.map(t => {
          const aiMatch = data.prioritizedTasks.find((x: any) => x.id === t.id);
          if (aiMatch) {
            // Merge subtasks if returned, or keep existing ones
            const nextSubs = aiMatch.subtasks && aiMatch.subtasks.length > 0
              ? aiMatch.subtasks.map((st: string, idx: number) => ({
                  id: `sub-${t.id}-${idx}`,
                  title: st,
                  completed: false
                }))
              : t.subtasks;

            return {
              ...t,
              priorityScore: aiMatch.priorityScore,
              subtasks: nextSubs
            };
          }
          return t;
        });
        setTasks(updated);
      }

      if (data.coachingTip) {
        // Push coach tip to assistant messages
        const coachMsg: ChatMessage = {
          id: `tip-${Date.now()}`,
          role: "model",
          text: `💡 Productivity Coaching Insight:\n\n${data.coachingTip}`,
          timestamp: new Date().toISOString()
        };
        setChatMessages(prev => [...prev, coachMsg]);
      }
    } catch (e) {
      console.error("Failed to prioritize with AI", e);
    } finally {
      setIsLoadingPriorities(false);
    }
  };

  // AI Daily Schedule Optimizer API call
  const triggerAIScheduling = async () => {
    setIsLoadingSchedule(true);
    try {
      const response = await fetch("/api/gemini/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: tasks.filter(t => !t.completed),
          wakeUpTime: "08:00 AM",
          sleepTime: "10:00 PM",
          focusHours: "09:00 AM - 12:00 PM"
        })
      });
      const data = await response.json();
      if (data.schedule && data.schedule.length > 0) {
        setSchedule(data.schedule);
        
        // Add calendar reminder alert
        const schedAlert: Reminder = {
          id: `sched-${Date.now()}`,
          message: "AI Smart Schedule successfully optimized! Sequence balanced for high productivity flow.",
          type: "low",
          createdAt: new Date().toISOString(),
          isRead: false
        };
        setReminders(prev => [schedAlert, ...prev]);
      }
    } catch (e) {
      console.error("Failed to schedule with AI", e);
    } finally {
      setIsLoadingSchedule(false);
    }
  };

  // Generate micro-subtasks for a task (Procrastination rescue mode)
  const triggerSubtaskGeneration = async (taskId: string) => {
    const matchedTask = tasks.find(t => t.id === taskId);
    if (!matchedTask) return;

    setIsLoadingChat(true);
    try {
      const response = await fetch("/api/gemini/prioritize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: [matchedTask],
          productivityHistory: stats
        })
      });
      const data = await response.json();
      const match = data.prioritizedTasks?.find((x: any) => x.id === taskId);
      
      if (match && match.subtasks && match.subtasks.length > 0) {
        const nextSubs = match.subtasks.map((st: string, idx: number) => ({
          id: `sub-${taskId}-${idx}-${Date.now()}`,
          title: st,
          completed: false
        }));

        setTasks(prev => prev.map(t => {
          if (t.id === taskId) {
            return { ...t, subtasks: nextSubs };
          }
          return t;
        }));

        // Chat notification
        setChatMessages(prev => [...prev, {
          id: `sub-coach-${Date.now()}`,
          role: "model",
          text: `🚨 Procrastination Rescue Mode Triggered for: "${matchedTask.title}"!\n\nI broke it down into ${nextSubs.length} small steps: \n${nextSubs.map(s => `• ${s.title}`).join("\n")}\n\nDo not worry about the mountain; just finish the first tiny step. You've got this!`,
          timestamp: new Date().toISOString()
        }]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingChat(false);
    }
  };

  // Google Calendar Integration callback handler
  const handleSyncGoogleCalendar = async () => {
    setIsSyncingCalendar(true);
    try {
      const response = await fetch("/api/calendar/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedule })
      });
      const data = await response.json();
      
      const syncAlert: Reminder = {
        id: `sync-${Date.now()}`,
        message: data.message || "Schedule synchronized with your Google Calendar calendar accounts successfully!",
        type: "low",
        createdAt: new Date().toISOString(),
        isRead: false
      };
      setReminders(prev => [syncAlert, ...prev]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  // Trigger Emergency Rescue Mode SOS Planner
  const handleTriggerEmergencyRescue = async () => {
    if (isRescueModeActive) {
      // Toggle off
      setIsRescueModeActive(false);
      setRescuePlanText(null);
      setRescueCoachingTip(null);
      return;
    }

    setIsLoadingRescue(true);
    setIsRescueModeActive(true);

    const urgentList = pendingTasks.filter(t => {
      const hoursRemaining = (new Date(t.deadline).getTime() - Date.now()) / (1000 * 60 * 60);
      return hoursRemaining > 0 && hoursRemaining < 24;
    });

    const otherList = pendingTasks.filter(t => {
      const hoursRemaining = (new Date(t.deadline).getTime() - Date.now()) / (1000 * 60 * 60);
      return hoursRemaining >= 24;
    });

    try {
      const response = await fetch("/api/gemini/rescue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urgentTasks: urgentList, otherTasks: otherList })
      });
      const data = await response.json();
      
      setRescuePlanText(data.rescuePlan);
      setRescueCoachingTip(data.coachingTip);

      // Create an immediate emergency reminder alert
      const rescueAlert: Reminder = {
        id: `rescue-${Date.now()}`,
        message: "EMERGENCY COGNITIVE OVERRIDE: Crash schedule initialized. All non-urgent activities postponed.",
        type: "emergency",
        createdAt: new Date().toISOString(),
        isRead: false
      };
      setReminders(prev => [rescueAlert, ...prev]);

    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingRescue(false);
    }
  };

  // Chat message send handler
  const handleSendMessage = async (text: string, isVoice = false) => {
    // Add user message
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date().toISOString(),
      isVoice
    };
    setChatMessages(prev => [...prev, userMsg]);

    setIsLoadingChat(true);

    try {
      if (isVoice || text.toLowerCase().includes("add task") || text.toLowerCase().includes("schedule") || text.toLowerCase().includes("urgent")) {
        // Run through vocal/parsing assistant command router
        const response = await fetch("/api/voice/command", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript: text, currentTasks: tasks })
        });
        const data = await response.json();

        // Handle possible structured action
        if (data.action === "add_task" && data.parsedData) {
          const parsed = data.parsedData;
          // Calculate target deadline date from offset
          const daysOffset = parsed.deadlineOffsetDays || 1;
          const computedDate = new Date(Date.now() + daysOffset * 24 * 60 * 60 * 1000).toISOString();

          handleAddTask({
            title: parsed.title,
            deadline: computedDate,
            estimatedDuration: parsed.estimatedDuration || 1,
            priority: parsed.priority || "Medium",
            category: parsed.category || "Personal",
            urgency: parsed.urgency || 5,
            importance: parsed.importance || 5,
            difficulty: parsed.difficulty || 5,
            priorityScore: (parsed.urgency * 0.4) + (parsed.importance * 0.35) + (parsed.difficulty * 0.25)
          });
        }

        // Add model verbal response
        setChatMessages(prev => [...prev, {
          id: `model-${Date.now()}`,
          role: "model",
          text: data.voiceResponse || "Command parsed and configured successfully!",
          timestamp: new Date().toISOString(),
          isVoice
        }]);

      } else {
        // Generic conversation route proxy
        const promptText = `You are the empathetic, human-like productivity assistant named "Deadline Guardian AI".
        The user asks: "${text}"
        Current system pending tasks: ${JSON.stringify(pendingTasks)}
        Keep your coaching answer short (2-3 sentences max), motivational, structured, and empathetic. Do not use markdown format blocks.`;

        const response = await fetch("/api/gemini/prioritize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tasks: [{ title: text, deadline: new Date().toISOString(), urgency: 5, importance: 5, difficulty: 5 }],
            productivityHistory: stats
          })
        });
        const data = await response.json();

        setChatMessages(prev => [...prev, {
          id: `model-${Date.now()}`,
          role: "model",
          text: data.coachingTip || "Maintain focus, split large efforts, and conquer the immediate task ahead of you!",
          timestamp: new Date().toISOString()
        }]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingChat(false);
    }
  };

  // Clear reminders list
  const handleClearReminders = () => {
    setReminders([]);
  };

  const handleMarkReminderRead = (id: string) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, isRead: true } : r));
  };

  // Filter & sort tasks
  const filteredTasks = tasks
    .filter(t => activeCategory === "All" || t.category === activeCategory)
    // Non-completed high score tasks first, then completed tasks at the bottom
    .sort((a, b) => {
      if (a.completed && !b.completed) return 1;
      if (!a.completed && b.completed) return -1;
      return b.priorityScore - a.priorityScore;
    });

  return (
    <div className="min-h-screen bg-theme-bg-primary text-theme-text-primary flex flex-col font-sans selection:bg-indigo-500/30 select-none transition-colors duration-300">
      {/* Dynamic Navigation/Header */}
      <header className="sticky top-0 z-40 bg-theme-bg-primary/80 backdrop-blur-md border-b border-theme-border px-6 py-4 flex flex-wrap items-center justify-between gap-4 transition-colors duration-300">
        <div className="flex items-center gap-3">
          <div className="relative p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Zap className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-indigo-500 rounded-full border-theme-bg-primary" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-theme-text-primary flex items-center gap-2">
              Deadline Guardian <span className="text-xs bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-bold">PRO ACTIVE AI</span>
            </h1>
            <p className="text-xs text-theme-text-muted font-medium">Empathetic AI scheduler & procrastination rescue bot</p>
          </div>
        </div>

        {/* Sync Indicator / Theme selector / SOS controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Dynamic Theme Picker Segment */}
          <div className="flex bg-theme-bg-secondary border border-theme-border p-1 rounded-xl items-center gap-1 transition-colors duration-300">
            <button
              onClick={() => setTheme("dark")}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                theme === "dark" 
                  ? "bg-indigo-600 text-white shadow-md" 
                  : "text-theme-text-muted hover:text-theme-text-primary"
              }`}
              title="Cosmic Slate (Dark)"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setTheme("light")}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                theme === "light" 
                  ? "bg-indigo-600 text-white shadow-md" 
                  : "text-theme-text-muted hover:text-theme-text-primary"
              }`}
              title="Crisp Executive (Light)"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setTheme("amber")}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                theme === "amber" 
                  ? "bg-amber-500 text-black shadow-md" 
                  : "text-theme-text-muted hover:text-theme-text-primary"
              }`}
              title="Cyberpunk Amber (Neon)"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          </div>

          <a
            href="/api/calendar/auth"
            className="text-xs font-semibold px-3 py-2 rounded-xl bg-theme-bg-secondary hover:bg-theme-bg-tertiary border border-theme-border text-theme-text-secondary transition-colors flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            Connect Google Calendar
          </a>

          <button
            onClick={handleTriggerEmergencyRescue}
            className={`text-xs font-black px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 shadow-lg ${
              isRescueModeActive 
                ? "bg-rose-500 text-white shadow-rose-600/25 animate-pulse" 
                : "bg-rose-600/15 border border-rose-500/30 text-rose-400 hover:bg-rose-600/30"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            {isRescueModeActive ? "Rescue Active [Deactivate SOS]" : "Emergency SOS Rescue"}
          </button>
        </div>
      </header>

      {/* Main Content Workspace Layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-6">
        
        {/* EMERGENCY PANIC CRISIS BOX */}
        {isRescueModeActive && (
          <div className="bg-rose-950/25 border-2 border-rose-500/40 rounded-2xl p-6 relative overflow-hidden animate-scale-up shadow-2xl shadow-rose-950/20">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <ShieldAlert className="w-40 h-40 text-rose-500" />
            </div>

            <div className="flex items-center gap-3 border-b border-rose-500/20 pb-4 mb-4">
              <div className="p-2 bg-rose-500/20 rounded-xl text-rose-400">
                <AlertOctagon className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Emergency Deadline Rescue Mode Activated!</h3>
                <p className="text-xs text-rose-300">All non-essential metrics paused. Focused exclusively on immediate 24-hour targets.</p>
              </div>
            </div>

            {isLoadingRescue ? (
              <div className="flex items-center gap-3 py-4">
                <RefreshCw className="w-5 h-5 text-rose-400 animate-spin" />
                <span className="text-sm font-semibold text-rose-300">AI is rebuilding custom safety schedule...</span>
              </div>
            ) : (
              <div className="space-y-4">
                {rescueCoachingTip && (
                  <div className="bg-rose-950/40 border border-rose-500/20 rounded-xl p-4 text-xs font-semibold text-rose-300 italic">
                    “{rescueCoachingTip}”
                  </div>
                )}
                {rescuePlanText && (
                  <div className="bg-slate-950 border border-rose-500/20 rounded-xl p-5">
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-rose-400 block mb-3">
                      Your Customized Crisis Execution Protocol
                    </span>
                    <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {rescuePlanText}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Dynamic Metric Ribbon */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Urgent Alerts"
            value={urgentTasksCount}
            subtitle={urgentTasksCount > 0 ? "Critical deadlines within 24h" : "No immediate overdue risks"}
            icon={AlertOctagon}
            colorClass={urgentTasksCount > 0 ? "bg-rose-500" : "bg-emerald-500"}
          />
          <MetricCard
            title="Guardian Score"
            value={stats ? `${stats.completionRate}%` : "0%"}
            subtitle="Overall weekly completion rate"
            icon={CheckCircle2}
            colorClass="bg-indigo-500"
          />
          <MetricCard
            title="Focus Duration"
            value={stats ? `${stats.dailyFocusHours}h` : "0h"}
            subtitle="Daily structured deep hours"
            icon={Clock}
            colorClass="bg-emerald-500"
          />
          <MetricCard
            title="Productive Streak"
            value={stats ? `${stats.productivityStreak} Days` : "0 Days"}
            subtitle="Consecutive high productivity days"
            icon={Zap}
            colorClass="bg-amber-500"
          />
        </section>

        {/* Core Layout Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column (Span 7) - Task Management */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Task Management Panel */}
            <div className="bg-theme-bg-secondary border border-theme-border rounded-2xl p-6 transition-colors duration-300">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-theme-border pb-5 mb-5">
                <div>
                  <h3 className="text-lg font-semibold text-theme-text-primary tracking-tight flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-emerald-400" />
                    Proactive Task Scheduler
                  </h3>
                  <p className="text-xs text-theme-text-muted mt-0.5">
                    Tasks ranked relative to Urgency, Importance, and Difficulty weights.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => triggerAIPrioritization()}
                    disabled={isLoadingPriorities}
                    className="p-2 rounded-xl bg-theme-bg-tertiary border border-theme-border hover:border-slate-700 text-emerald-400 hover:text-emerald-300 disabled:opacity-50 transition-all"
                    title="Recalculate Priority Ranks"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoadingPriorities ? "animate-spin" : ""}`} />
                  </button>

                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-emerald-600/15 flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Add Guardian Task
                  </button>
                </div>
              </div>

              {/* Filtering Controls */}
              <div className="flex flex-wrap gap-2 mb-5">
                {["All", "Study", "Work", "Personal"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-xl transition-all ${
                      activeCategory === cat 
                        ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400" 
                        : "bg-theme-bg-tertiary border border-theme-border text-theme-text-muted hover:text-theme-text-primary"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Task Cards Container */}
              {filteredTasks.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-theme-border rounded-xl bg-theme-bg-tertiary/40">
                  <CheckCircle2 className="w-8 h-8 text-theme-text-muted mx-auto mb-2" />
                  <p className="text-xs text-theme-text-muted">No matching tasks found for this category.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTasks.map((t) => (
                    <TaskItem
                      key={t.id}
                      task={t}
                      onToggleComplete={handleToggleComplete}
                      onPostpone={handlePostponeTask}
                      onToggleSubtask={handleToggleSubtask}
                      onGenerateSubtasks={triggerSubtaskGeneration}
                      isLoadingAI={isLoadingChat}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Consistency & Analytics Charts Panel */}
            {stats && (
              <DashboardCharts 
                stats={stats} 
                onOpenExportReport={() => setIsExportOpen(true)} 
              />
            )}

            {/* Guardian Achievements Badges Panel */}
            {stats && (
              <GuardianAchievements 
                tasks={tasks} 
                stats={stats} 
              />
            )}

          </div>

          {/* Right Column (Span 5) - Smart scheduling & AI Coach Assistant */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* AI Daily Planner Timeline */}
            <ScheduleTimeline
              schedule={schedule}
              onRegenerate={triggerAIScheduling}
              onSyncGoogleCalendar={handleSyncGoogleCalendar}
              isLoading={isLoadingSchedule}
              isSyncing={isSyncingCalendar}
            />

            {/* Dynamic Reminder Urgency Center */}
            <ReminderCenter
              reminders={reminders}
              onMarkAsRead={handleMarkReminderRead}
              onClearAll={handleClearReminders}
            />

            {/* AI Coaching & Voice Assistant */}
            <CoachingChat
              messages={chatMessages}
              onSendMessage={handleSendMessage}
              isLoading={isLoadingChat}
              currentTasks={tasks}
            />

          </div>

        </section>
      </main>

      {/* Task Creation Modal Popup */}
      <TaskFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onAddTask={handleAddTask}
      />

      {/* Weekly Summary Report Download Modal */}
      {stats && (
        <ExportReportModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          stats={stats}
          tasks={tasks}
          chatMessages={chatMessages}
        />
      )}
    </div>
  );
}
